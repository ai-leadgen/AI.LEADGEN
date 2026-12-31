import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { cancelSubscription, confirmSubscription, currentSubscription, startSubscription } from './paypal.server';

// Every billing call requires a signed-in member; PayPal credentials never reach the browser.
export const getMySubscription = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth])
  .handler(async ({ context }) => currentSubscription(context.supabase, context.userId));

export const startPlanSubscription = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(data => z.object({ plan: z.number().int().min(0).max(7) }).parse(data))
  .handler(async ({ data, context }) => startSubscription(context.supabase, context.userId, data.plan));

export const confirmPlanSubscription = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(data => z.object({ id: z.string().regex(/^I-[A-Z0-9]{6,40}$/) }).parse(data))
  .handler(async ({ data, context }) => confirmSubscription(context.userId, data.id));

export const cancelMySubscription = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .handler(async ({ context }) => cancelSubscription(context.supabase, context.userId));
