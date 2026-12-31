CREATE TABLE public.subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  plan smallint NOT NULL,
  paypal_subscription_id text NOT NULL UNIQUE,
  status text NOT NULL,
  next_billing_at timestamptz,
  paid_through timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX subscriptions_user_created_idx ON public.subscriptions (user_id, created_at DESC);
GRANT SELECT ON public.subscriptions TO authenticated;
GRANT ALL ON public.subscriptions TO service_role;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members read their own subscriptions" ON public.subscriptions FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

CREATE TABLE public.paypal_catalog (
  client_id text NOT NULL,
  key text NOT NULL,
  paypal_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (client_id, key)
);
GRANT ALL ON public.paypal_catalog TO service_role;
ALTER TABLE public.paypal_catalog ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.paypal_events (
  id text PRIMARY KEY,
  event_type text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.paypal_events TO service_role;
ALTER TABLE public.paypal_events ENABLE ROW LEVEL SECURITY;