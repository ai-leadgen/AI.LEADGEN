import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { writeVideoScript } from './video-script.server';

// Signed-in members only: every call spends AI usage.
export const generateVideoScript = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ topic: z.string().trim().min(1).max(100), lang: z.number().int().min(0).max(4) }).parse(data))
  .handler(async ({ data }) => writeVideoScript(data.topic, data.lang));
