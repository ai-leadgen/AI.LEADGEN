import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { industries, type Language } from './content';
import type { LeadSecret, LeadTeaser } from './leads';
import { memberAccess } from './account.server';
import { memberLeads, teaserLeads } from './lead-pool.server';
import { billingState, hasFullAccess, hasPaidAccess } from './billing';
import { currentSubscription } from './paypal.server';

const input = (data: unknown) => z.object({ lang: z.number().int().min(0).max(4) }).parse(data) as { lang: Language };

// Public: titles, pain points and teasers only. Scripts never leave the server here.
export const getLeadPool = createServerFn({ method: 'GET' }).inputValidator(input).handler(async ({ data }) => {
  // Teaser columns only, read by the server: the table itself is closed to direct reads.
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const added = await supabaseAdmin.from('custom_leads').select('id,ind,source,title,pain,hint').order('id', { ascending: false }).limit(200);
  if (added.error) console.error(added.error.message);
  const custom: LeadTeaser[] = (added.data ?? []).map(row => ({ id: row.id, ind: industries.find(key => key === row.ind) ?? 'fin', score: 95, source: row.source, minutes: 2, title: row.title, pain: row.pain, hint: row.hint }));
  return [...custom, ...teaserLeads(data.lang)];
});

// Signed-in (email-verified) members only. Owners, VIP members and running paid subscriptions open the whole pool.
export const getMemberLeads = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).inputValidator(input)
  .handler(async ({ data, context }): Promise<LeadSecret[]> => {
    const access = await memberAccess(context.supabase, context.userId);
    if (access.status === 'suspended') return [];
    const paid = hasPaidAccess(billingState(await currentSubscription(context.supabase, context.userId)));
    const added = await context.supabase.from('custom_lead_scripts').select('lead_id,insight,opener').limit(200);
    return [...(added.data ?? []).map(row => ({ id: row.lead_id, insight: row.insight, opener: row.opener })), ...memberLeads(data.lang, hasFullAccess(access, paid))];
  });

// Explicit preview simulation: sample scripts only, never a real session or paid entitlement.
export const getPreviewMemberLeads = createServerFn({ method: 'GET' }).inputValidator(input).handler(async ({ data }) => memberLeads(data.lang));
