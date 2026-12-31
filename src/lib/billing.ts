// Subscription rules shared by the server and the page. PayPal is the source of truth; these only interpret it.

/** True while the linked PayPal account is a test (sandbox) account. Flip when a live account is linked. */
export const PAYPAL_TEST_MODE = true;

export type Subscription = { plan: number; status: string; nextBillingAt: string | null; paidThrough: string | null; cancelledAt: string | null };
export type BillingState = 'none' | 'active' | 'ending' | 'pastDue' | 'ended';
export type PayPalSubscription = { id: string; status: string; custom_id?: string | undefined; status_update_time?: string | undefined; billing_info?: { next_billing_time?: string | undefined } | undefined };

/** active: renewing. ending: renewal cancelled, access kept until the paid period ends. pastDue: charge failed, access paused. */
export function billingState(sub: Subscription | null, now = Date.now()): BillingState {
  if (!sub) return 'none';
  if (sub.status === 'ACTIVE') return 'active';
  if (sub.status === 'SUSPENDED') return 'pastDue';
  if (sub.status === 'CANCELLED' && sub.paidThrough !== null && Date.parse(sub.paidThrough) > now) return 'ending';
  return 'ended';
}
export const hasPaidAccess = (state: BillingState) => state === 'active' || state === 'ending';
/** A new subscription is refused while one is still running, so nobody pays twice for the same period. */
export const canSubscribe = (state: BillingState) => state === 'none' || state === 'ended';
/** The in-app renewal notice shows from three days before the next charge. */
export function renewalNoticeDue(sub: Subscription | null, now = Date.now()): boolean {
  if (!sub || sub.status !== 'ACTIVE' || sub.nextBillingAt === null) return false;
  const left = Date.parse(sub.nextBillingAt) - now;
  return left > 0 && left <= 3 * 86_400_000;
}

const OWNER = /^leadgen:([0-9a-f-]{36}):([0-7])$/;
export const ownerTag = (userId: string, plan: number) => `leadgen:${userId}:${plan}`;
/** Reads the member and plan this app stamped on the subscription; null for anything this app did not create. */
export function parseOwner(tag: string | undefined): { userId: string; plan: number } | null {
  const match = OWNER.exec(tag ?? '');
  return match?.[1] && match[2] ? { userId: match[1], plan: Number(match[2]) } : null;
}

/** What to store for a PayPal subscription. Cancelling keeps the already-paid period; PayPal drops the next charge date. */
export function subscriptionFields(paypal: PayPalSubscription, previousPaidThrough: string | null, now = new Date()) {
  const next = paypal.status === 'ACTIVE' ? paypal.billing_info?.next_billing_time ?? null : null;
  return {
    status: paypal.status,
    next_billing_at: next,
    paid_through: next ?? previousPaidThrough,
    cancelled_at: paypal.status === 'CANCELLED' ? paypal.status_update_time ?? now.toISOString() : null,
  };
}

export type MemberStatus = 'active' | 'vip' | 'suspended';
export type Access = { admin: boolean; status: MemberStatus };
/** Owners and complimentary VIP members get everything free; a suspended member gets nothing, even if paying. */
export const hasFullAccess = (access: Access, paid: boolean) => access.status !== 'suspended' && (access.admin || access.status === 'vip' || paid);
