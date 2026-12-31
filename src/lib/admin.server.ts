import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import type { AdminAction } from './admin.functions';

export type AdminLogin = { status: 'ok'; token: string } | { status: 'wrong' | 'locked' | 'setup' };
export type Ticket = { id: string; category: string; contact: string; subject: string; body: string; status: string; reply: string | null; created_at: string };
export type AdminData = {
  snapshot: { members: number; plans: { plan: number; n: number }[]; tickets: { category: string; status: string; n: number }[]; renewals: { email: string; plan: number; next: string }[] };
  tickets: Ticket[];
  categories: { id: string; name: string; active: boolean }[];
  announcements: { id: string; body: string; published: boolean }[];
  leads: { id: number; ind: string; source: string; title: string; pain: string }[];
  retention: { autoCleanup: boolean; ticketDays: number; attemptDays: number };
  finance: { monthlyCost: number };
};
export type Member = { userId: string; email: string; name: string; joined: string; plan: number | null; subStatus: string | null; status: string };

const sha256 = (value: string) => createHash('sha256').update(value).digest();
const admin = async () => (await import('@/integrations/supabase/client.server')).supabaseAdmin;
const secret = () => { const value = process.env['ADMIN_DASHBOARD_PASSWORD']; return value && value.length >= 12 ? value : null; };
const sign = (expires: number, key: string) => createHmac('sha256', key).update(`admin:${expires}`).digest('hex');

/** A 30-minute pass for the footer-lock entry, signed with the private admin password. */
export const issueToken = (key: string, now = Date.now()) => { const expires = now + 30 * 60_000; return `${expires}.${sign(expires, key)}`; };
export function tokenValid(token: string | undefined, key: string | null, now = Date.now()): boolean {
  if (!token || !key) return false;
  const [expires, mac] = token.split('.');
  const until = Number(expires);
  if (!mac || !Number.isFinite(until) || until < now) return false;
  const expected = sign(until, key);
  return mac.length === expected.length && timingSafeEqual(Buffer.from(mac), Buffer.from(expected));
}

/** Checks the private admin password on the server and only then hands out a dashboard pass. */
export async function openDashboard(password: string, address: string): Promise<AdminLogin> {
  const expected = secret();
  if (!expected) return { status: 'setup' };
  const db = await admin();
  const addressKey = `admin:${address}`;
  // Every try takes an attempt first: 5 per 15 minutes per address, 100 per hour overall.
  for (const [key, limit, window] of [[addressKey, 5, '15 minutes'], ['admin', 100, '1 hour']] as const) {
    const allowed = await db.rpc('take_sign_in_attempt', { _key: key, _limit: limit, _window: window });
    if (allowed.error || allowed.data !== true) return { status: 'locked' };
  }
  if (!timingSafeEqual(sha256(password), sha256(expected))) return { status: 'wrong' };
  await db.from('sign_in_attempts').delete().eq('key', addressKey);
  await db.rpc('return_sign_in_attempt', { _key: 'admin' });
  return { status: 'ok', token: issueToken(expected) };
}

/** True for a valid footer-lock pass, or for a signed-in member who holds the admin role. */
export async function isAdminCaller(token: string | undefined, authorization: string | undefined): Promise<boolean> {
  if (tokenValid(token, secret())) return true;
  const jwt = authorization?.startsWith('Bearer ') ? authorization.slice(7) : '';
  const url = process.env['SUPABASE_URL'];
  const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
  if (jwt.split('.').length !== 3 || !url || !key) return false;
  // The role is read with the caller's own access, never with the admin client.
  const caller = createClient<Database>(url, key, { global: { headers: { Authorization: `Bearer ${jwt}` } }, auth: { persistSession: false, autoRefreshToken: false } });
  const claims = await caller.auth.getClaims(jwt);
  const userId = claims.data?.claims.sub;
  if (!userId) return false;
  return (await caller.rpc('has_role', { _user_id: userId, _role: 'admin' })).data === true;
}

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();
const setting = <T extends object>(rows: { key: string; value: unknown }[], key: string, fallback: T): T => ({ ...fallback, ...(rows.find(row => row.key === key)?.value as Partial<T> | undefined) });

export async function loadDashboard(): Promise<AdminData> {
  const db = await admin();
  const settings = (await db.from('app_settings').select('key,value')).data ?? [];
  const retention = setting(settings, 'retention', { autoCleanup: false, ticketDays: 365, attemptDays: 30 });
  if (retention.autoCleanup) {
    // Auto-cleanup runs whenever the dashboard opens: closed tickets and old sign-in attempt counters past their retention.
    await db.from('contact_tickets').delete().eq('status', 'resolved').lt('created_at', daysAgo(retention.ticketDays));
    await db.from('sign_in_attempts').delete().lt('window_start', daysAgo(retention.attemptDays));
  }
  const [snapshot, tickets, categories, announcements, leads] = await Promise.all([
    db.rpc('admin_snapshot'),
    db.from('contact_tickets').select('id,category,contact,subject,body,status,reply,created_at').order('created_at', { ascending: false }).limit(100),
    db.from('ticket_categories').select('id,name,active').order('sort').order('name'),
    db.from('announcements').select('id,body,published').order('updated_at', { ascending: false }).limit(100),
    db.from('custom_leads').select('id,ind,source,title,pain').order('id', { ascending: false }).limit(200),
  ]);
  if (snapshot.error) throw new Error(snapshot.error.message);
  return {
    snapshot: snapshot.data as AdminData['snapshot'],
    tickets: tickets.data ?? [], categories: categories.data ?? [], announcements: announcements.data ?? [], leads: leads.data ?? [],
    retention, finance: setting(settings, 'finance', { monthlyCost: 0 }),
  };
}

export async function listMembers(search: string, page: number): Promise<{ members: Member[]; total: number }> {
  const db = await admin();
  const { data, error } = await db.rpc('admin_members', { _search: search, _limit: 20, _offset: page * 20 });
  if (error) throw new Error(error.message);
  return { total: Number(data[0]?.total ?? 0), members: data.map(row => ({ userId: row.user_id, email: row.email, name: row.name, joined: row.joined, plan: row.plan, subStatus: row.sub_status, status: row.status })) };
}

/** Applies one admin change. The caller has already been verified as an admin. */
export async function runAction(action: AdminAction): Promise<boolean> {
  const db = await admin();
  const now = new Date().toISOString();
  const done = async (result: PromiseLike<{ error: { message: string } | null }>) => { const { error } = await result; if (error) console.error(error.message); return !error; };
  switch (action.type) {
    case 'memberStatus': return done(db.from('member_flags').upsert({ user_id: action.userId, status: action.status, updated_at: now }, { onConflict: 'user_id' }));
    case 'leadAdd': {
      const lead = await db.from('custom_leads').insert({ ind: action.ind, source: action.source, title: action.title, pain: action.pain, hint: `${action.insight.slice(0, 14)}…` }).select('id').single();
      if (lead.error) { console.error(lead.error.message); return false; }
      return done(db.from('custom_lead_scripts').insert({ lead_id: lead.data.id, insight: action.insight, opener: action.opener }));
    }
    case 'leadDelete': return done(db.from('custom_leads').delete().eq('id', action.id));
    case 'retention': return done(db.from('app_settings').upsert({ key: 'retention', value: { autoCleanup: action.autoCleanup, ticketDays: action.ticketDays, attemptDays: action.attemptDays }, updated_at: now }, { onConflict: 'key' }));
    case 'finance': return done(db.from('app_settings').upsert({ key: 'finance', value: { monthlyCost: action.monthlyCost }, updated_at: now }, { onConflict: 'key' }));
    case 'ticketReply': return done(db.from('contact_tickets').update({ reply: action.reply, status: 'resolved', replied_at: now }).eq('id', action.id));
    case 'ticketStatus': return done(db.from('contact_tickets').update({ status: action.status }).eq('id', action.id));
    case 'categoryAdd': return done(db.from('ticket_categories').insert({ name: action.name, sort: 100 }));
    case 'categorySet': return done(db.from('ticket_categories').update({ name: action.name, active: action.active }).eq('id', action.id));
    case 'categoryDelete': return done(db.from('ticket_categories').delete().eq('id', action.id));
    case 'announcementSave': return action.id
      ? done(db.from('announcements').update({ body: action.body, published: action.published, updated_at: now }).eq('id', action.id))
      : done(db.from('announcements').insert({ body: action.body, published: action.published }));
    case 'announcementDelete': return done(db.from('announcements').delete().eq('id', action.id));
  }
}
