import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { writeVideoScript, type LiveScript } from './video-script.server';
import { memberAccess } from './account.server';

// Signed-in members only: every call spends AI usage.
export const generateVideoScript = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ topic: z.string().trim().min(1).max(100), lang: z.number().int().min(0).max(4) }).parse(data))
  .handler(async ({ data, context }): Promise<LiveScript> => (await memberAccess(context.supabase, context.userId)).status === 'suspended' ? { parts: [], error: 'failed' } : writeVideoScript(data.topic, data.lang));
