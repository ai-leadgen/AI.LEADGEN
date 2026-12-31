import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { isAnnual, planNames, prices } from './content';
import { billingState, canSubscribe, ownerTag, parseOwner, subscriptionFields, type PayPalSubscription, type Subscription } from './billing';

const GATEWAY_URL = 'https://connector-gateway.lovable.dev/paypal';
const clientId = () => String(import.meta.env['VITE_LOVABLE_CONNECTOR_PAYPAL_CLIENT_ID'] ?? '');
const admin = async () => (await import('@/integrations/supabase/client.server')).supabaseAdmin;

/** Calls PayPal through the connector gateway. Returns the raw text so webhook checks can read it too. */
export async function paypal(path: string, init: { method?: string; body?: string; requestId?: string } = {}): Promise<unknown> {
  const lovableKey = process.env['LOVABLE_API_KEY'];
  const connectionKey = process.env['PAYPAL_API_KEY'];
  if (!lovableKey || !connectionKey) throw new Error('PayPal is not connected');
  const res = await fetch(`${GATEWAY_URL}${path}`, {
    method: init.method ?? 'GET',
    headers: { Authorization: `Bearer ${lovableKey}`, 'X-Connection-Api-Key': connectionKey, 'Content-Type': 'application/json', Accept: 'application/json', ...(init.requestId ? { 'PayPal-Request-Id': init.requestId } : {}) },
    ...(init.body === undefined ? {} : { body: init.body }),
  });
  const text = await res.text();
  if (!res.ok) { console.error(`PayPal request failed [${res.status}] ${path}: ${text}`); throw new Error(`PayPal request failed [${res.status}]: ${text}`); }
  return text ? JSON.parse(text) : {};
}
const idOf = (value: unknown) => { const id = (value as { id?: unknown }).id; if (typeof id !== 'string') throw new Error('PayPal returned no id'); return id; };

/** PayPal product and plan ids are created once per PayPal account and price, then reused. */
async function catalogId(key: string, create: (requestId: string) => Promise<string>): Promise<string> {
  const db = await admin();
  const client = clientId();
  if (!client) throw new Error('PayPal is not connected');
  const read = async () => (await db.from('paypal_catalog').select('paypal_id').eq('client_id', client).eq('key', key).maybeSingle()).data?.paypal_id;
  const known = await read();
  if (known) return known;
  // The same request id makes PayPal return the same object if two checkouts race.
  const created = await create(`leadgen-${key}-${client.slice(0, 16)}`);
  await db.from('paypal_catalog').upsert({ client_id: client, key, paypal_id: created }, { onConflict: 'client_id,key', ignoreDuplicates: true });
  return await read() ?? created;
}
export async function ensurePlan(plan: number): Promise<string> {
  const price = prices[plan];
  if (price === undefined) throw new Error('Unknown plan');
  const product = await catalogId('product', async requestId => idOf(await paypal('/v1/catalogs/products', { method: 'POST', requestId, body: JSON.stringify({ name: 'AI LeadGen', type: 'SERVICE', category: 'SOFTWARE' }) })));
  return catalogId(`plan:${plan}:${price.toFixed(2)}`, async requestId => idOf(await paypal('/v1/billing/plans', {
    method: 'POST', requestId,
    body: JSON.stringify({
      product_id: product, name: `AI LeadGen ${planNames[plan]} (${isAnnual(plan) ? 'annual' : 'monthly'})`, status: 'ACTIVE',
      billing_cycles: [{ frequency: { interval_unit: isAnnual(plan) ? 'YEAR' : 'MONTH', interval_count: 1 }, tenure_type: 'REGULAR', sequence: 1, total_cycles: 0, pricing_scheme: { fixed_price: { value: price.toFixed(2), currency_code: 'USD' } } }],
      payment_preferences: { auto_bill_outstanding: true, payment_failure_threshold: 2 },
    }),
  })));
}

type Client = SupabaseClient<Database>;
/** The member's most recent subscription, read with whatever access the given client has. */
export async function currentSubscription(db: Client, userId: string): Promise<Subscription | null> {
  const { data, error } = await db.from('subscriptions').select('plan,status,next_billing_at,paid_through,cancelled_at,paypal_subscription_id').eq('user_id', userId).order('created_at', { ascending: false }).limit(1).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? { plan: data.plan, status: data.status, nextBillingAt: data.next_billing_at, paidThrough: data.paid_through, cancelledAt: data.cancelled_at } : null;
}

const fetchSubscription = async (id: string) => await paypal(`/v1/billing/subscriptions/${encodeURIComponent(id)}`) as PayPalSubscription;

/** Stores PayPal's current state for a subscription this app created. Returns its owner, or null when it is not ours or not yet paid. */
export async function saveSubscription(sub: PayPalSubscription): Promise<{ userId: string } | null> {
  const owner = parseOwner(sub.custom_id);
  if (!owner || sub.status === 'APPROVAL_PENDING' || sub.status === 'APPROVED') return null;
  const db = await admin();
  const previous = await db.from('subscriptions').select('paid_through').eq('paypal_subscription_id', sub.id).maybeSingle();
  if (previous.error) throw new Error(previous.error.message);
  const saved = await db.from('subscriptions').upsert({ user_id: owner.userId, plan: owner.plan, paypal_subscription_id: sub.id, updated_at: new Date().toISOString(), ...subscriptionFields(sub, previous.data?.paid_through ?? null) }, { onConflict: 'paypal_subscription_id' });
  if (saved.error) throw new Error(saved.error.message);
  return { userId: owner.userId };
}
/** Re-reads one subscription from PayPal and stores it. Used by webhooks, which may arrive in any order. */
export async function refreshSubscription(id: string) { return saveSubscription(await fetchSubscription(id)); }

export type StartResult = { status: 'ok'; id: string } | { status: 'exists' | 'error' };
/** Creates a PayPal subscription awaiting the member's approval. Nothing is charged until they approve in PayPal. */
export async function startSubscription(db: Client, userId: string, plan: number): Promise<StartResult> {
  try {
    if (!canSubscribe(billingState(await currentSubscription(db, userId)))) return { status: 'exists' };
    const created = await paypal('/v1/billing/subscriptions', {
      method: 'POST', requestId: crypto.randomUUID(),
      body: JSON.stringify({ plan_id: await ensurePlan(plan), custom_id: ownerTag(userId, plan), application_context: { brand_name: 'AI LeadGen', shipping_preference: 'NO_SHIPPING', user_action: 'SUBSCRIBE_NOW' } }),
    });
    return { status: 'ok', id: idOf(created) };
  } catch (error) { console.error(error); return { status: 'error' }; }
}

export type ConfirmResult = { status: 'ok' | 'pending' | 'error' };
/** After PayPal approval: confirms with PayPal that this subscription belongs to the member, then stores it. */
export async function confirmSubscription(userId: string, id: string): Promise<ConfirmResult> {
  try {
    const sub = await fetchSubscription(id);
    if (parseOwner(sub.custom_id)?.userId !== userId) return { status: 'error' };
    return { status: await saveSubscription(sub) ? 'ok' : 'pending' };
  } catch (error) { console.error(error); return { status: 'error' }; }
}

/** Stops future charges. The paid period is recorded first so access continues until it ends. */
export async function cancelSubscription(db: Client, userId: string): Promise<{ status: 'ok' | 'none' | 'error' }> {
  try {
    const row = await db.from('subscriptions').select('paypal_subscription_id,status').eq('user_id', userId).order('created_at', { ascending: false }).limit(1).maybeSingle();
    if (row.error) throw new Error(row.error.message);
    if (!row.data || (row.data.status !== 'ACTIVE' && row.data.status !== 'SUSPENDED')) return { status: 'none' };
    const id = row.data.paypal_subscription_id;
    const before = await fetchSubscription(id);
    if (parseOwner(before.custom_id)?.userId !== userId) return { status: 'error' };
    await saveSubscription(before);
    if (before.status === 'ACTIVE' || before.status === 'SUSPENDED') await paypal(`/v1/billing/subscriptions/${encodeURIComponent(id)}/cancel`, { method: 'POST', body: JSON.stringify({ reason: 'Cancelled by member in AI LeadGen' }) });
    await refreshSubscription(id);
    return { status: 'ok' };
  } catch (error) { console.error(error); return { status: 'error' }; }
}

/** Asks PayPal whether a webhook delivery is genuine. The raw event text is passed through untouched. */
export async function verifyWebhook(headers: Headers, rawEvent: string): Promise<boolean> {
  const webhookId = process.env['PAYPAL_WEBHOOK_ID'];
  const names = ['paypal-auth-algo', 'paypal-cert-url', 'paypal-transmission-id', 'paypal-transmission-sig', 'paypal-transmission-time'] as const;
  const values = names.map(name => headers.get(name));
  if (!webhookId || values.some(value => !value)) return false;
  const [auth_algo, cert_url, transmission_id, transmission_sig, transmission_time] = values;
  const fields = JSON.stringify({ auth_algo, cert_url, transmission_id, transmission_sig, transmission_time, webhook_id: webhookId });
  try {
    const result = await paypal('/v1/notifications/verify-webhook-signature', { method: 'POST', body: `${fields.slice(0, -1)},"webhook_event":${rawEvent}}` });
    return (result as { verification_status?: unknown }).verification_status === 'SUCCESS';
  } catch { return false; }
}
