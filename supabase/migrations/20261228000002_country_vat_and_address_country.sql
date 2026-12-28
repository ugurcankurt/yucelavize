-- 1. Add country & state columns to saved customer addresses
ALTER TABLE public.addresses
  ADD COLUMN IF NOT EXISTS country text NOT NULL DEFAULT 'TR',
  ADD COLUMN IF NOT EXISTS state text;

-- 2. Add customs_tax (DDP import VAT/duty collected upfront) column to orders
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS customs_tax numeric(12, 2) NOT NULL DEFAULT 0;
