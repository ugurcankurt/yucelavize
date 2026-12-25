ALTER TABLE public.custom_orders
ADD COLUMN IF NOT EXISTS required_deposit_amount NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (required_deposit_amount >= 0);
