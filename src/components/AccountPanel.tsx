import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { LoaderCircle } from 'lucide-react';
import { industries, industryNames, type Language } from '@/lib/content';
import { x } from '@/lib/i18n';
import { saveMyProfile, type Profile } from '@/lib/account.functions';
import { supabase } from '@/integrations/supabase/client';

type Props = { lang: Language; profile: Profile; notify: (text: string, ok: boolean) => void; onSaved: () => void };

/** My Account: the member's own profile and password. */
export function AccountPanel({ lang, profile, notify, onSaved }: Props) {
  const [form, setForm] = useState(profile);
  const [pass, setPass] = useState({ current: '', next: '', again: '' });
  const save = useServerFn(saveMyProfile);
  const saving = useMutation({
    mutationFn: () => save({ data: form }),
    onSuccess: result => { notify(x(result.ok ? 'saved' : 'tryAgain', lang), result.ok); if (result.ok) onSaved(); },
    onError: () => notify(x('tryAgain', lang), false),
  });
  const changing = useMutation({
    mutationFn: async () => (await supabase.auth.updateUser({ password: pass.next, current_password: pass.current })).error === null,
    onSuccess: ok => { notify(x(ok ? 'passChanged' : 'passFail', lang), ok); if (ok) setPass({ current: '', next: '', again: '' }); },
    onError: () => notify(x('passFail', lang), false),
  });
  const set = (key: keyof Profile) => (e: { target: { value: string } }) => setForm(f => ({ ...f, [key]: e.target.value }));
  function changePassword() {
    if (pass.next.length < 8) return notify(x('weakPass', lang), false);
    if (pass.next !== pass.again) return notify(x('passMismatch', lang), false);
    changing.mutate();
  }
  return <div className="account-panel" data-testid="account-panel">
    <form className="stack-form" onSubmit={e => { e.preventDefault(); if (!saving.isPending) saving.mutate(); }}>
      <h4 className="dashboard-heading">{x('profile', lang)}</h4>
      <label className="input-label" htmlFor="p-name">{x('name', lang)}</label>
      <input id="p-name" className="dialog-input" maxLength={80} autoComplete="name" value={form.name} onChange={set('name')} />
      <label className="input-label" htmlFor="p-phone">{x('phone', lang)}</label>
      <input id="p-phone" className="dialog-input" type="tel" maxLength={40} autoComplete="tel" value={form.phone} onChange={set('phone')} />
      <label className="input-label" htmlFor="p-msg">{x('messaging', lang)}</label>
      <input id="p-msg" className="dialog-input" maxLength={80} value={form.messagingId} onChange={set('messagingId')} />
      <label className="input-label" htmlFor="p-ind">{x('industryField', lang)}</label>
      <select id="p-ind" className="dialog-input" value={form.industry} onChange={set('industry')}><option value="">{x('chooseIndustry', lang)}</option>{industries.map(key => <option key={key} value={key}>{industryNames[key][lang]}</option>)}</select>
      <button className="button-gold" type="submit" disabled={saving.isPending}>{saving.isPending && <LoaderCircle className="spin" size={14} />}{x('save', lang)}</button>
    </form>
    <form className="stack-form" onSubmit={e => { e.preventDefault(); if (!changing.isPending) changePassword(); }}>
      <h4 className="dashboard-heading">{x('changePass', lang)}</h4>
      <input className="dialog-input" type="password" autoComplete="current-password" aria-label={x('currentPass', lang)} placeholder={x('currentPass', lang)} value={pass.current} onChange={e => setPass(p => ({ ...p, current: e.target.value }))} />
      <input className="dialog-input" type="password" autoComplete="new-password" aria-label={x('newPass', lang)} placeholder={x('newPass', lang)} value={pass.next} onChange={e => setPass(p => ({ ...p, next: e.target.value }))} />
      <input className="dialog-input" type="password" autoComplete="new-password" aria-label={x('confirmPass', lang)} placeholder={x('confirmPass', lang)} value={pass.again} onChange={e => setPass(p => ({ ...p, again: e.target.value }))} />
      <button className="button-outline" type="submit" disabled={changing.isPending}>{changing.isPending && <LoaderCircle className="spin" size={14} />}{x('changePass', lang)}</button>
    </form>
  </div>;
}
