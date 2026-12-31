import { describe, expect, it } from 'vitest';
import { billingState, canSubscribe, hasPaidAccess, ownerTag, parseOwner, renewalNoticeDue, subscriptionFields, type Subscription } from '../lib/billing';
import { memberLeads } from '../lib/lead-pool.server';

const now = Date.parse('2027-01-10T00:00:00Z');
const base: Subscription = { plan: 1, status: 'ACTIVE', nextBillingAt: '2027-02-01T00:00:00Z', paidThrough: '2027-02-01T00:00:00Z', cancelledAt: null };

describe('subscription rules', () => {
  it('gives a renewing subscriber paid access', () => expect(hasPaidAccess(billingState(base, now))).toBe(true));
  it('keeps paid access after cancelling until the paid period ends, then removes it', () => {
    const cancelled = { ...base, status: 'CANCELLED', nextBillingAt: null };
    expect(billingState(cancelled, now)).toBe('ending');
    expect(hasPaidAccess(billingState(cancelled, Date.parse('2027-02-02T00:00:00Z')))).toBe(false);
  });
  it('pauses paid access when a renewal charge fails', () => expect(hasPaidAccess(billingState({ ...base, status: 'SUSPENDED' }, now))).toBe(false));
  it('gives non-subscribers no paid access', () => expect(hasPaidAccess(billingState(null, now))).toBe(false));
  it('refuses a second subscription while one is running, cancelled-but-paid or past due', () => {
    expect(canSubscribe(billingState(base, now))).toBe(false);
    expect(canSubscribe(billingState({ ...base, status: 'CANCELLED' }, now))).toBe(false);
    expect(canSubscribe(billingState({ ...base, status: 'SUSPENDED' }, now))).toBe(false);
    expect(canSubscribe(billingState(null, now))).toBe(true);
    expect(canSubscribe(billingState({ ...base, status: 'EXPIRED' }, now))).toBe(true);
  });
  it('shows the renewal notice only in the three days before a charge', () => {
    expect(renewalNoticeDue({ ...base, nextBillingAt: '2027-01-12T23:00:00Z' }, now)).toBe(true);
    expect(renewalNoticeDue({ ...base, nextBillingAt: '2027-01-14T00:00:00Z' }, now)).toBe(false);
    expect(renewalNoticeDue({ ...base, status: 'CANCELLED', nextBillingAt: '2027-01-11T00:00:00Z' }, now)).toBe(false);
  });
  it('remembers the paid-through date when PayPal reports a cancellation', () => {
    const fields = subscriptionFields({ id: 'I-TEST', status: 'CANCELLED', status_update_time: '2027-01-10T00:00:00Z' }, '2027-02-01T00:00:00Z');
    expect(fields).toEqual({ status: 'CANCELLED', next_billing_at: null, paid_through: '2027-02-01T00:00:00Z', cancelled_at: '2027-01-10T00:00:00Z' });
  });
  it('moves the paid-through date forward on each renewal', () => {
    const fields = subscriptionFields({ id: 'I-TEST', status: 'ACTIVE', billing_info: { next_billing_time: '2027-03-01T00:00:00Z' } }, '2027-02-01T00:00:00Z');
    expect(fields.paid_through).toBe('2027-03-01T00:00:00Z');
    expect(fields.cancelled_at).toBeNull();
  });
  it('only accepts subscriptions this app created for a member', () => {
    const user = '7f9baf95-0c78-42ae-8188-d8a87a22dea0';
    expect(parseOwner(ownerTag(user, 7))).toEqual({ userId: user, plan: 7 });
    expect(parseOwner('other-app:123')).toBeNull();
    expect(parseOwner(undefined)).toBeNull();
    expect(parseOwner(`leadgen:${user}:8`)).toBeNull();
  });
  it('opens the whole 62-buyer pool to paying members and 25 to free members', () => {
    expect(memberLeads(0, true)).toHaveLength(62);
    expect(memberLeads(0)).toHaveLength(25);
  });
});
