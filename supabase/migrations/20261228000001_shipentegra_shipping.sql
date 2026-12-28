-- Add international shipping and ShipEntegra tracking columns to orders
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS shipping_country text NOT NULL DEFAULT 'TR',
  ADD COLUMN IF NOT EXISTS shipping_cost numeric(12, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS shipping_service text,
  ADD COLUMN IF NOT EXISTS shipping_metadata jsonb,
  ADD COLUMN IF NOT EXISTS shipentegra_order_id bigint,
  ADD COLUMN IF NOT EXISTS shipentegra_label_url text,
  ADD COLUMN IF NOT EXISTS shipentegra_invoice_url text;

CREATE INDEX IF NOT EXISTS orders_shipentegra_order_id_idx
  ON public.orders (shipentegra_order_id)
  WHERE shipentegra_order_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS orders_shipping_country_idx
  ON public.orders (shipping_country)
  WHERE shipping_country <> 'TR';

-- Update track_guest_order RPC to include international shipping info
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
    o.tracking_url,
    o.shipping_country,
    o.shipping_cost,
    o.shipentegra_order_id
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
    'shippingCountry', coalesce(v_order.shipping_country, 'TR'),
    'shippingCost', coalesce(v_order.shipping_cost, 0),
    'shipentegraOrderId', v_order.shipentegra_order_id,
    'items', v_items
  );
END;
$function$;
