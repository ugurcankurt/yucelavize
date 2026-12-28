-- 1. Link reviews optionally to an order so guest delivered orders can be verified & deduplicated
ALTER TABLE public.reviews
  ADD COLUMN IF NOT EXISTS order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS reviews_order_id_idx
  ON public.reviews (order_id)
  WHERE order_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS reviews_product_id_order_id_unique
  ON public.reviews (product_id, order_id)
  WHERE order_id IS NOT NULL;

-- 2. Verify whether a delivered order + email is eligible to review a specific product
CREATE OR REPLACE FUNCTION public.verify_order_review_eligibility(
  p_order_id uuid,
  p_email text,
  p_product_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_order record;
  v_clean_email text := lower(trim(coalesce(p_email, '')));
  v_has_item boolean := false;
  v_already_reviewed boolean := false;
  v_short_id text;
BEGIN
  IF p_order_id IS NULL OR p_product_id IS NULL OR v_clean_email = '' THEN
    RETURN jsonb_build_object('eligible', false, 'alreadyReviewed', false, 'reason', 'invalid_params');
  END IF;

  SELECT o.id, o.user_id, o.customer_name, o.status
  INTO v_order
  FROM public.orders o
  WHERE o.id = p_order_id
    AND lower(trim(coalesce(o.customer_email, ''))) = v_clean_email
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('eligible', false, 'alreadyReviewed', false, 'reason', 'order_not_found');
  END IF;

  IF v_order.status <> 'delivered' THEN
    RETURN jsonb_build_object('eligible', false, 'alreadyReviewed', false, 'reason', 'not_delivered');
  END IF;

  SELECT EXISTS(
    SELECT 1
    FROM public.order_items oi
    WHERE oi.order_id = v_order.id
      AND oi.product_id = p_product_id
  )
  INTO v_has_item;

  IF NOT v_has_item THEN
    RETURN jsonb_build_object('eligible', false, 'alreadyReviewed', false, 'reason', 'product_not_in_order');
  END IF;

  SELECT EXISTS(
    SELECT 1
    FROM public.reviews r
    WHERE r.product_id = p_product_id
      AND (
        r.order_id = v_order.id
        OR (v_order.user_id IS NOT NULL AND r.user_id = v_order.user_id)
      )
  )
  INTO v_already_reviewed;

  v_short_id := upper(split_part(v_order.id::text, '-', 1));

  RETURN jsonb_build_object(
    'eligible', NOT v_already_reviewed,
    'alreadyReviewed', v_already_reviewed,
    'shortOrderId', v_short_id,
    'customerName', coalesce(nullif(trim(v_order.customer_name), ''), 'Müşteri')
  );
END;
$function$;

-- 3. Submit a verified review for a delivered order (works for both guest and registered buyers)
CREATE OR REPLACE FUNCTION public.submit_verified_order_review(
  p_order_id uuid,
  p_email text,
  p_product_id uuid,
  p_rating integer,
  p_comment text,
  p_images text[] DEFAULT '{}'::text[]
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_order record;
  v_clean_email text := lower(trim(coalesce(p_email, '')));
  v_clean_comment text := trim(coalesce(p_comment, ''));
  v_has_item boolean := false;
  v_already_reviewed boolean := false;
BEGIN
  IF p_order_id IS NULL OR p_product_id IS NULL OR v_clean_email = '' THEN
    RETURN jsonb_build_object('error', 'Geçersiz doğrulama bağlantısı.');
  END IF;

  IF p_rating IS NULL OR p_rating < 1 OR p_rating > 5 THEN
    RETURN jsonb_build_object('error', 'Lütfen 1 ile 5 arasında bir puan seçin.');
  END IF;

  IF length(v_clean_comment) < 3 THEN
    RETURN jsonb_build_object('error', 'Lütfen en az 3 karakterlik bir yorum yazın.');
  END IF;

  SELECT o.id, o.user_id, o.customer_name, o.status
  INTO v_order
  FROM public.orders o
  WHERE o.id = p_order_id
    AND lower(trim(coalesce(o.customer_email, ''))) = v_clean_email
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('error', 'Sipariş doğrulanamadı.');
  END IF;

  IF v_order.status <> 'delivered' THEN
    RETURN jsonb_build_object('error', 'Yalnızca teslim edilen siparişler için yorum yapılabilir.');
  END IF;

  SELECT EXISTS(
    SELECT 1
    FROM public.order_items oi
    WHERE oi.order_id = v_order.id
      AND oi.product_id = p_product_id
  )
  INTO v_has_item;

  IF NOT v_has_item THEN
    RETURN jsonb_build_object('error', 'Bu ürün ilgili siparişte bulunamadı.');
  END IF;

  SELECT EXISTS(
    SELECT 1
    FROM public.reviews r
    WHERE r.product_id = p_product_id
      AND (
        r.order_id = v_order.id
        OR (v_order.user_id IS NOT NULL AND r.user_id = v_order.user_id)
      )
  )
  INTO v_already_reviewed;

  IF v_already_reviewed THEN
    RETURN jsonb_build_object('error', 'Bu ürün için zaten yorum yaptınız.');
  END IF;

  INSERT INTO public.reviews (
    product_id,
    user_id,
    order_id,
    user_name,
    rating,
    comment,
    status,
    images
  ) VALUES (
    p_product_id,
    v_order.user_id,
    v_order.id,
    coalesce(nullif(trim(v_order.customer_name), ''), 'Müşteri'),
    p_rating,
    v_clean_comment,
    'approved',
    coalesce(p_images, '{}'::text[])
  );

  RETURN jsonb_build_object('success', true);
EXCEPTION
  WHEN unique_violation THEN
    RETURN jsonb_build_object('error', 'Bu ürün için zaten yorum yaptınız.');
END;
$function$;

-- 4. Update track_guest_order to also include orderId and product slugs for direct review links
CREATE OR REPLACE FUNCTION public.track_guest_order(p_order_prefix text, p_email text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_order record;
  v_items jsonb;
  v_clean_prefix text := lower(regexp_replace(coalesce(p_order_prefix, ''), '^#', ''));
  v_clean_email text := lower(trim(coalesce(p_email, '')));
BEGIN
  IF length(v_clean_prefix) < 6 OR v_clean_email = '' THEN
    RETURN NULL;
  END IF;

  SELECT
    o.id,
    o.status,
    o.created_at,
    o.total_amount,
    o.discount_total,
    o.coupon_code,
    o.shipping_company,
    o.tracking_number,
    o.tracking_url
  INTO v_order
  FROM public.orders o
  WHERE lower(o.customer_email) = v_clean_email
    AND (lower(o.id::text) = v_clean_prefix OR lower(o.id::text) LIKE v_clean_prefix || '%')
  ORDER BY o.created_at DESC
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  SELECT coalesce(
    jsonb_agg(
      jsonb_build_object(
        'productId', oi.product_id,
        'productSlug', p.slug,
        'categorySlug', coalesce(c.slug, 'kategorisiz'),
        'quantity', oi.quantity,
        'unitPrice', oi.unit_price,
        'variation', oi.variation,
        'name', coalesce(p.name, 'Ürün'),
        'image', coalesce(
          CASE WHEN oi.variation IS NOT NULL THEN p.features->'variationMapping'->>oi.variation END,
          CASE WHEN oi.variation IS NOT NULL THEN p.features->'colorMapping'->>oi.variation END,
          p.images[1]
        )
      )
    ),
    '[]'::jsonb
  )
  INTO v_items
  FROM public.order_items oi
  LEFT JOIN public.products p ON p.id = oi.product_id
  LEFT JOIN public.categories c ON c.id = p.category_id
  WHERE oi.order_id = v_order.id;

  RETURN jsonb_build_object(
    'orderId', v_order.id,
    'shortId', upper(split_part(v_order.id::text, '-', 1)),
    'status', v_order.status,
    'createdAt', v_order.created_at,
    'totalAmount', v_order.total_amount,
    'discountTotal', coalesce(v_order.discount_total, 0),
    'couponCode', v_order.coupon_code,
    'shippingCompany', v_order.shipping_company,
    'trackingNumber', v_order.tracking_number,
    'trackingUrl', v_order.tracking_url,
    'items', v_items
  );
END;
$function$;

GRANT EXECUTE ON FUNCTION public.verify_order_review_eligibility(uuid, text, uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_verified_order_review(uuid, text, uuid, integer, text, text[]) TO anon, authenticated;
