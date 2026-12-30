/** Selects preview-only demo UI, never grants authorization or a real member session. */
export function isPreviewHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (host === 'localhost' || host === '127.0.0.1') return true;
  const suffix = ['.lovable.app', '.gpt-eng.com', '.gptengineer.run'].find(end => host.endsWith(end));
  if (suffix) {
    const label = host.slice(0, -suffix.length);
    if (!label.includes('.') && /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/.test(label)) return true;
    if (!label.includes('.') && /^project--[0-9a-f-]{36}-dev$/.test(label)) return true;
    if (/^live--[0-9a-f-]{36}(?:-thr[_-][a-z0-9]+)?\.[a-z0-9-]+$/.test(label)) return true;
  }
  return host.endsWith('.lovableproject.com') || host.endsWith('.lovableproject-dev.com');
}
