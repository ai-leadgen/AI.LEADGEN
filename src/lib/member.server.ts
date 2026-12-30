export type SignUpStart = { code?: string; error?: 'exists' | 'limit' | 'failed' };

/**
 * Creates the unconfirmed account and returns its 6-digit email code.
 * SIMULATED DELIVERY: the project has no email sender domain yet, so the code is handed back
 * for an on-screen banner instead of being emailed. Once verification emails carry the code,
 * stop returning it here.
 */
export async function startMemberSignUp(email: string, password: string, address: string): Promise<SignUpStart> {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const allowed = await supabaseAdmin.rpc('take_sign_in_attempt', { _key: `sign-up:${address}`, _limit: 100, _window: '1 hour' });
  if (allowed.error || allowed.data !== true) return { error: 'limit' };
  const { data, error } = await supabaseAdmin.auth.admin.generateLink({ type: 'signup', email, password });
  if (error) {
    if (/registered|exists/i.test(error.message)) return { error: 'exists' };
    console.error('[member-sign-up]', error.message);
    return { error: 'failed' };
  }
  const code = data.properties?.email_otp;
  return code ? { code } : { error: 'failed' };
}
