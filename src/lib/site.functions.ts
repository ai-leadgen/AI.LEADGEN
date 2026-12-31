import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { notifyOwner } from '@lovable.dev/email-js';

// Public: published announcements for the top ticker and the active contact categories.
export const getSiteData = createServerFn({ method: 'GET' }).handler(async () => {
  const { supabasePublic } = await import('@/integrations/supabase/client.server');
  const [news, cats] = await Promise.all([
    supabasePublic.from('announcements').select('id,body').eq('published', true).order('updated_at', { ascending: false }).limit(10),
    supabasePublic.from('ticket_categories').select('name').eq('active', true).order('sort').order('name').limit(50),
  ]);
  if (news.error) console.error(news.error.message);
  if (cats.error) console.error(cats.error.message);
  return { announcements: news.data ?? [], categories: (cats.data ?? []).map(row => row.name) };
});

const ticket = z.object({
  category: z.string().trim().min(1).max(60),
  contact: z.string().trim().min(3).max(120),
  subject: z.string().trim().min(2).max(150),
  body: z.string().trim().min(5).max(4000),
  trap: z.string().max(200).optional(),
});

// Public: stores one contact message for the admin dashboard, then emails the project's owner.
export const submitContact = createServerFn({ method: 'POST' }).inputValidator(data => ticket.parse(data)).handler(async ({ data }) => {
  const { supabaseAdmin, supabasePublic } = await import('@/integrations/supabase/client.server');
  const known = await supabasePublic.from('ticket_categories').select('name').eq('active', true).eq('name', data.category).maybeSingle();
  if (!known.data) return { ok: false };
  const id = crypto.randomUUID();
  const { error } = await supabaseAdmin.from('contact_tickets').insert({ id, category: data.category, contact: data.contact, subject: data.subject, body: data.body });
  if (error) { console.error(error.message); return { ok: false }; }
  if (data.trap) return { ok: true }; // a bot or a check: stored, not emailed
  const result = await notifyOwner(
    { subject: 'New contact message on AI LeadGen', text: `Category: ${data.category}\nContact: ${data.contact}\nSubject: ${data.subject}\n\n${data.body}`, ...(z.string().email().safeParse(data.contact).success ? { replyTo: data.contact } : {}) },
    { apiKey: process.env['LOVABLE_API_KEY'], idempotencyKey: `contact-${id}` },
  );
  console.log('owner notification', JSON.stringify(result));
  return { ok: true };
});
