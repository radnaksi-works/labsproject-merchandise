CREATE TABLE IF NOT EXISTS public.wisperia_orders (
  order_code TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  instagram TEXT NOT NULL DEFAULT '',
  fulfillment TEXT NOT NULL CHECK (fulfillment IN ('pickup', 'buyer-courier')),
  pickup_note TEXT NOT NULL DEFAULT '',
  items JSONB NOT NULL,
  total_idr INTEGER NOT NULL CHECK (total_idr >= 0),
  payment_method TEXT NOT NULL DEFAULT 'Midtrans',
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('paid', 'pending', 'failed')),
  fulfillment_status TEXT NOT NULL DEFAULT 'pending' CHECK (fulfillment_status IN ('pending', 'picked_up'))
);

ALTER TABLE public.wisperia_orders ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.wisperia_orders FROM anon, authenticated;

CREATE TABLE IF NOT EXISTS public.wisperia_storefront_config (
  id TEXT PRIMARY KEY,
  config JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.wisperia_storefront_config ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.wisperia_storefront_config FROM anon, authenticated;

INSERT INTO storage.buckets (id, name, public)
VALUES ('wisperia-media', 'wisperia-media', true)
ON CONFLICT (id) DO NOTHING;
