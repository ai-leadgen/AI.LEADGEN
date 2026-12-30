import { createHash, timingSafeEqual } from 'node:crypto';

// Sample figures only: no real subscribers or billing exist yet. Order follows the 8 plans.
const sampleSubscribers = [48, 76, 31, 12, 9, 6, 67, 18];
const sampleMembers = [{ name: 'Lin · Demo', plan: 6, days: 3 }, { name: 'Chen · Demo', plan: 1, days: 5 }, { name: 'Sato · Demo', plan: 4, days: 9 }, { name: 'Kim · Demo', plan: 0, days: 14 }, { name: 'Wang · Demo', plan: 7, days: 21 }];

export type AdminDashboard = { subscribers: number[]; members: { name: string; plan: number; days: number }[] };
export type AdminResult = { status: 'ok'; dashboard: AdminDashboard } | { status: 'wrong' | 'locked' | 'setup' };

const sha256 = (value: string) => createHash('sha256').update(value).digest();

/** Checks the private admin password on the server and only then releases the dashboard figures. */
export async function openDashboard(password: string, address: string): Promise<AdminResult> {
  const expected = process.env['ADMIN_DASHBOARD_PASSWORD'];
  if (!expected || expected.length < 12) return { status: 'setup' };
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const addressKey = `admin:${address}`;
  // Every try takes an attempt first: 5 per 15 minutes per address, 100 per hour overall.
  for (const [key, limit, window] of [[addressKey, 5, '15 minutes'], ['admin', 100, '1 hour']] as const) {
    const allowed = await supabaseAdmin.rpc('take_sign_in_attempt', { _key: key, _limit: limit, _window: window });
    if (allowed.error || allowed.data !== true) return { status: 'locked' };
  }
  if (!timingSafeEqual(sha256(password), sha256(expected))) return { status: 'wrong' };
  await supabaseAdmin.from('sign_in_attempts').delete().eq('key', addressKey);
  await supabaseAdmin.rpc('return_sign_in_attempt', { _key: 'admin' });
  return { status: 'ok', dashboard: { subscribers: sampleSubscribers, members: sampleMembers } };
}
