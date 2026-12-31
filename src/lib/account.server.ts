import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import type { Access, MemberStatus } from './billing';

type Client = SupabaseClient<Database>;
const statuses: MemberStatus[] = ['active', 'vip', 'suspended'];

/** Reads the signed-in member's role and status with their own access. */
export async function memberAccess(db: Client, userId: string): Promise<Access> {
  const [role, flag] = await Promise.all([
    db.rpc('has_role', { _user_id: userId, _role: 'admin' }),
    db.from('member_flags').select('status').eq('user_id', userId).maybeSingle(),
  ]);
  if (role.error) throw new Error(role.error.message);
  if (flag.error) throw new Error(flag.error.message);
  return { admin: role.data === true, status: statuses.find(status => status === flag.data?.status) ?? 'active' };
}

/** Makes an owner address an admin, but only once that email address has been verified. */
export async function syncOwnerRole(userId: string): Promise<void> {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { data } = await supabaseAdmin.auth.admin.getUserById(userId);
  const email = data.user?.email?.toLowerCase();
  if (!email || !data.user?.email_confirmed_at) return;
  const owner = await supabaseAdmin.from('owner_emails').select('email').eq('email', email).maybeSingle();
  if (!owner.data) return;
  const saved = await supabaseAdmin.from('user_roles').upsert({ user_id: userId, role: 'admin' }, { onConflict: 'user_id,role', ignoreDuplicates: true });
  if (saved.error) console.error(saved.error.message);
}
