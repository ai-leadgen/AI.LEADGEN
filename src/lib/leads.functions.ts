import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import type { Language } from './content';
import { memberLeads, teaserLeads } from './lead-pool.server';
import { billingState, hasPaidAccess } from './billing';
import { currentSubscription } from './paypal.server';

const input = (data: unknown) => z.object({ lang: z.number().int().min(0).max(4) }).parse(data) as { lang: Language };

// Public: titles, pain points and teasers only. Scripts never leave the server here.
export const getLeadPool = createServerFn({ method: 'GET' }).inputValidator(input).handler(async ({ data }) => teaserLeads(data.lang));

// Signed-in (email-verified) members only. A running paid subscription opens the whole pool.
export const getMemberLeads = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).inputValidator(input)
  .handler(async ({ data, context }) => memberLeads(data.lang, hasPaidAccess(billingState(await currentSubscription(context.supabase, context.userId)))));

// Explicit preview simulation: sample scripts only, never a real session or paid entitlement.
export const getPreviewMemberLeads = createServerFn({ method: 'GET' }).inputValidator(input).handler(async ({ data }) => memberLeads(data.lang));
