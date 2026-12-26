-- Add structured variation column to order_items
ALTER TABLE public.order_items
ADD COLUMN IF NOT EXISTS variation text;

-- Update guest order tracking RPC to include variation & variation-mapped image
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
  WHERE oi.order_id = v_order.id;

  RETURN jsonb_build_object(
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
