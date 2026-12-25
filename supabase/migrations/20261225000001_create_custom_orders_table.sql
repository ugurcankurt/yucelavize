CREATE TABLE IF NOT EXISTS public.custom_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_code TEXT NOT NULL UNIQUE,
  source TEXT NOT NULL DEFAULT 'whatsapp' CHECK (source IN ('whatsapp', 'email', 'showroom', 'phone')),
  customer_first_name TEXT NOT NULL,
  customer_last_name TEXT NOT NULL,
  customer_email TEXT,
  customer_phone TEXT NOT NULL,
  delivery_address TEXT NOT NULL,
  billing_info TEXT,
  product_title TEXT NOT NULL,
  product_specs TEXT,
  dimensions TEXT,
  color_finish TEXT,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  lead_time TEXT NOT NULL,
  estimated_delivery_date DATE,
  total_amount NUMERIC(12, 2) NOT NULL CHECK (total_amount >= 0),
  deposit_amount NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (deposit_amount >= 0),
  remaining_amount NUMERIC(12, 2) GENERATED ALWAYS AS (GREATEST(total_amount - deposit_amount, 0)) STORED,
  payment_method TEXT NOT NULL DEFAULT 'Havale / EFT',
  status TEXT NOT NULL DEFAULT 'in_production' CHECK (status IN ('draft', 'deposit_pending', 'in_production', 'ready', 'shipped', 'delivered', 'cancelled')),
  notes TEXT,
  email_sent_at TIMESTAMPTZ,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_custom_orders_created_at ON public.custom_orders (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_custom_orders_status ON public.custom_orders (status);
CREATE INDEX IF NOT EXISTS idx_custom_orders_customer_phone ON public.custom_orders (customer_phone);

ALTER TABLE public.custom_orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can manage custom_orders" ON public.custom_orders;
CREATE POLICY "Admins can manage custom_orders"
  ON public.custom_orders
  FOR ALL
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));
