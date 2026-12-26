-- Ad click attribution sessions for WhatsApp / offline custom order tracking
CREATE TABLE IF NOT EXISTS public.ad_click_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ref_code TEXT NOT NULL UNIQUE,
  gclid TEXT,
  gbraid TEXT,
  wbraid TEXT,
  fbclid TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  landing_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_ad_click_sessions_created_at
  ON public.ad_click_sessions (created_at DESC);

ALTER TABLE public.ad_click_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can insert validated ad click sessions" ON public.ad_click_sessions;
CREATE POLICY "Public can insert validated ad click sessions"
  ON public.ad_click_sessions
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    ref_code ~ '^YA-[A-Z0-9]{4,8}$'
    AND (
      gclid IS NOT NULL
      OR gbraid IS NOT NULL
      OR wbraid IS NOT NULL
      OR fbclid IS NOT NULL
      OR utm_source IS NOT NULL
    )
    AND coalesce(length(gclid), 0) <= 256
    AND coalesce(length(gbraid), 0) <= 256
    AND coalesce(length(wbraid), 0) <= 256
    AND coalesce(length(fbclid), 0) <= 256
    AND coalesce(length(landing_url), 0) <= 1024
  );

DROP POLICY IF EXISTS "Admins can manage ad click sessions" ON public.ad_click_sessions;
CREATE POLICY "Admins can manage ad click sessions"
  ON public.ad_click_sessions
  FOR ALL
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

-- Attribution columns on custom_orders (WhatsApp / Showroom / Phone / Email sales)
ALTER TABLE public.custom_orders
  ADD COLUMN IF NOT EXISTS ad_ref_code TEXT,
  ADD COLUMN IF NOT EXISTS gclid TEXT,
  ADD COLUMN IF NOT EXISTS gbraid TEXT,
  ADD COLUMN IF NOT EXISTS wbraid TEXT,
  ADD COLUMN IF NOT EXISTS utm_source TEXT,
  ADD COLUMN IF NOT EXISTS utm_campaign TEXT,
  ADD COLUMN IF NOT EXISTS google_ads_exported_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_custom_orders_gclid
  ON public.custom_orders (gclid)
  WHERE gclid IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_custom_orders_ad_ref_code
  ON public.custom_orders (ad_ref_code)
  WHERE ad_ref_code IS NOT NULL;

-- Attribution columns on online orders (for future refund/retraction reconciliation)
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS gclid TEXT,
  ADD COLUMN IF NOT EXISTS gbraid TEXT,
  ADD COLUMN IF NOT EXISTS wbraid TEXT;

CREATE INDEX IF NOT EXISTS idx_orders_gclid
  ON public.orders (gclid)
  WHERE gclid IS NOT NULL;
