import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { industries } from './content';
import { memberAccess, syncOwnerRole } from './account.server';

export type Profile = { name: string; phone: string; messagingId: string; industry: string };

// The signed-in member's role, status and profile. A first visit creates the profile from the sign-up name.
export const getMyAccount = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await syncOwnerRole(context.userId);
    const access = await memberAccess(context.supabase, context.userId);
    const columns = 'name,phone,messaging_id,industry';
    let row = (await context.supabase.from('profiles').select(columns).eq('user_id', context.userId).maybeSingle()).data;
    if (!row) {
      const meta = context.claims['user_metadata'] as { name?: unknown; full_name?: unknown } | undefined;
      const name = [meta?.name, meta?.full_name].find(value => typeof value === 'string') as string | undefined;
      row = (await context.supabase.from('profiles').upsert({ user_id: context.userId, name: (name ?? '').slice(0, 80) }, { onConflict: 'user_id' }).select(columns).maybeSingle()).data;
    }
    const profile: Profile = { name: row?.name ?? '', phone: row?.phone ?? '', messagingId: row?.messaging_id ?? '', industry: row?.industry ?? '' };
    return { ...access, profile };
  });

export const saveMyProfile = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(data => z.object({ name: z.string().trim().max(80), phone: z.string().trim().max(40), messagingId: z.string().trim().max(80), industry: z.enum(['', ...industries]) }).parse(data))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from('profiles').upsert({ user_id: context.userId, name: data.name, phone: data.phone, messaging_id: data.messagingId, industry: data.industry, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
    if (error) console.error(error.message);
    return { ok: !error };
  });
