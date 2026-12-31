import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { LoaderCircle, Send } from 'lucide-react';
import type { Language } from '@/lib/content';
import { x } from '@/lib/i18n';
import { submitContact } from '@/lib/site.functions';

type Props = { lang: Language; categories: string[]; notify: (text: string, ok: boolean) => void; onDone: () => void };

export function ContactForm({ lang, categories, notify, onDone }: Props) {
  const [form, setForm] = useState({ category: categories[0] ?? '', contact: '', subject: '', body: '', trap: '' });
  const send = useServerFn(submitContact);
  const submit = useMutation({
    mutationFn: () => send({ data: form }),
    onSuccess: result => { notify(x(result.ok ? 'sentOk' : 'sendFail', lang), result.ok); if (result.ok) onDone(); },
    onError: () => notify(x('sendFail', lang), false),
  });
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm(f => ({ ...f, [key]: e.target.value }));
  const ready = form.category && form.contact.trim().length >= 3 && form.subject.trim().length >= 2 && form.body.trim().length >= 5;
  return <form className="stack-form" data-testid="contact-form" onSubmit={e => { e.preventDefault(); if (!ready) return notify(x('fillAll', lang), false); if (!submit.isPending) submit.mutate(); }}>
    <label className="input-label" htmlFor="c-category">{x('category', lang)}</label>
    <select id="c-category" className="dialog-input" value={form.category} onChange={set('category')}>{categories.map(name => <option key={name}>{name}</option>)}</select>
    <label className="input-label" htmlFor="c-contact">{x('contactAccount', lang)}</label>
    <input id="c-contact" className="dialog-input" maxLength={120} value={form.contact} onChange={set('contact')} />
    <label className="input-label" htmlFor="c-subject">{x('subject', lang)}</label>
    <input id="c-subject" className="dialog-input" maxLength={150} value={form.subject} onChange={set('subject')} />
    <label className="input-label" htmlFor="c-body">{x('message', lang)}</label>
    <textarea id="c-body" className="dialog-input" rows={5} maxLength={4000} value={form.body} onChange={set('body')} />
    <input className="trap-field" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={form.trap} onChange={set('trap')} />
    <button className="button-gold dialog-submit" type="submit" disabled={submit.isPending}>{submit.isPending ? <LoaderCircle className="spin" size={15} /> : <Send size={15} />}{x('send', lang)}</button>
  </form>;
}
