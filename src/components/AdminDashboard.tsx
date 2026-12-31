import { useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { BellRing, LoaderCircle, Mail, Search, Trash2 } from 'lucide-react';
import { industries, industryNames, isAnnual, monthlyRevenue, planNames, prices, reminderDate, t, usd, type Industry, type Language } from '@/lib/content';
import { x, type XKey } from '@/lib/i18n';
import { adminAct, adminMembers, loadAdmin, type AdminAction } from '@/lib/admin.functions';
import type { AdminData, Member, Ticket } from '@/lib/admin.server';

type Props = { lang: Language; token: string | null; builtIn: { id: number; title: string; ind: Industry | null }[] };
const tabs: XKey[] = ['aOverview', 'aMembers', 'aLeads', 'aPrivacy', 'aTickets', 'aCategories', 'aStats', 'aFinance', 'aAnnounce'];
const memberStates = { active: 'stNormal', vip: 'stVip', suspended: 'stSuspended' } as const;
const money = (amount: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);
const emptyLead = { ind: 'ins' as Industry, source: '', title: '', pain: '', insight: '', opener: '' };

/** The owner's admin area. Every read and change is re-checked on the server. */
export function AdminDashboard({ lang, token, builtIn }: Props) {
  const tx = (key: XKey) => x(key, lang);
  const [tab, setTab] = useState(0);
  const [failed, setFailed] = useState(false);
  const queryClient = useQueryClient();
  const pass = token ?? undefined;
  const load = useServerFn(loadAdmin);
  const act = useServerFn(adminAct);
  const dashboard = useQuery({ queryKey: ['admin', 'data', pass], queryFn: () => load({ data: { token: pass } }) });
  const change = useMutation({
    mutationFn: (action: AdminAction) => act({ data: { token: pass, action } }),
    onSuccess: async result => { setFailed(result.status !== 'ok'); await Promise.all([queryClient.invalidateQueries({ queryKey: ['admin'] }), queryClient.invalidateQueries({ queryKey: ['site'] }), queryClient.invalidateQueries({ queryKey: ['lead-pool'] })]); },
    onError: () => setFailed(true),
  });
  const run = (action: AdminAction) => { if (!change.isPending) change.mutate(action); };
  const date = (value: string | Date) => new Date(value).toLocaleDateString(['zh-TW', 'zh-CN', 'en-US', 'ja-JP', 'ko-KR'][lang], { year: 'numeric', month: 'short', day: 'numeric' });

  if (dashboard.isPending) return <p className="paypal-loading" role="status"><LoaderCircle className="spin" size={15} />{tx('loading')}</p>;
  if (dashboard.isError || dashboard.data.status !== 'ok') return <p className="form-error" role="alert">{tx(dashboard.isError ? 'tryAgain' : 'adminDenied')}</p>;
  const data = dashboard.data.data;
  const count = (plan: number) => data.snapshot.plans.find(row => row.plan === plan)?.n ?? 0;
  const mrr = prices.reduce((sum, price, i) => sum + monthlyRevenue(price, count(i), isAnnual(i)), 0);
  const paid = data.snapshot.plans.reduce((sum, row) => sum + row.n, 0);
  const ticketTotal = data.snapshot.tickets.reduce((sum, row) => sum + row.n, 0);
  const ticketOpen = data.snapshot.tickets.filter(row => row.status === 'open').reduce((sum, row) => sum + row.n, 0);

  return <div data-testid="dashboard">
    <div className="admin-tabs" role="tablist">{tabs.map((key, i) => <button type="button" role="tab" aria-selected={tab === i} className={tab === i ? 'selected' : ''} key={key} onClick={() => setTab(i)}>{i + 1}. {tx(key)}</button>)}</div>
    {failed && <p className="form-error" role="alert">{tx('tryAgain')}</p>}
    <div role="tabpanel" className="admin-panel">
      {tab === 0 && <>
        <div className="finance-stats"><div><span>{tx('totalMembers')}</span><strong>{data.snapshot.members}</strong></div><div><span>{tx('paidSubs')}</span><strong>{paid}</strong></div><div><span>{tx('mrr')}</span><strong>{money(mrr)}</strong></div></div>
        <div className="finance-stats"><div><span>{tx('arr')}</span><strong>{money(mrr * 12)}</strong></div><div><span>{tx('openTickets')}</span><strong>{ticketOpen}</strong></div><div><span>{tx('crawler')}</span><strong className="small-stat">{tx('crawlerState')}</strong></div></div>
      </>}
      {tab === 1 && <MembersTab lang={lang} pass={pass} run={run} date={date} />}
      {tab === 2 && <LeadsTab lang={lang} data={data} builtIn={builtIn} run={run} />}
      {tab === 3 && <RetentionTab key={JSON.stringify(data.retention)} lang={lang} value={data.retention} run={run} />}
      {tab === 4 && (data.tickets.length === 0 ? <p className="admin-empty">{tx('noTickets')}</p> : <ul className="ticket-list">{data.tickets.map(ticket => <TicketRow key={`${ticket.id}${ticket.status}`} lang={lang} ticket={ticket} run={run} date={date} />)}</ul>)}
      {tab === 5 && <CategoriesTab lang={lang} data={data} run={run} />}
      {tab === 6 && <>
        <div className="finance-stats"><div><span>{tx('statsTotal')}</span><strong>{ticketTotal}</strong></div><div><span>{tx('ticketOpen')}</span><strong>{ticketOpen}</strong></div><div><span>{tx('resolveRate')}</span><strong>{ticketTotal ? `${Math.round((ticketTotal - ticketOpen) / ticketTotal * 100)}%` : '—'}</strong></div></div>
        <ul className="bar-list">{[...new Set([...data.categories.map(c => c.name), ...data.snapshot.tickets.map(row => row.category)])].map(name => {
          const rows = data.snapshot.tickets.filter(row => row.category === name);
          const total = rows.reduce((sum, row) => sum + row.n, 0);
          const solved = rows.filter(row => row.status === 'resolved').reduce((sum, row) => sum + row.n, 0);
          return <li key={name}><span>{name}</span><div className="bar" aria-hidden="true"><i className="bar-done" style={{ width: `${ticketTotal ? solved / ticketTotal * 100 : 0}%` }} /><i className="bar-open" style={{ width: `${ticketTotal ? (total - solved) / ticketTotal * 100 : 0}%` }} /></div><b>{total} · {tx('ticketResolved')} {solved}</b></li>;
        })}</ul>
      </>}
      {tab === 7 && <FinanceTab key={data.finance.monthlyCost} lang={lang} data={data} mrr={mrr} count={count} run={run} date={date} />}
      {tab === 8 && <AnnouncementsTab lang={lang} data={data} run={run} />}
    </div>
  </div>;
}

type Run = (action: AdminAction) => void;
type DateFn = (value: string | Date) => string;

function MembersTab({ lang, pass, run, date }: { lang: Language; pass: string | undefined; run: Run; date: DateFn }) {
  const tx = (key: XKey) => x(key, lang);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const list = useServerFn(adminMembers);
  const members = useQuery({ queryKey: ['admin', 'members', pass, search, page], queryFn: () => list({ data: { token: pass, search, page } }), placeholderData: keepPreviousData });
  const found = members.data;
  const result = found && found.status === 'ok' ? found as { members: Member[]; total: number } : null;
  return <>
    <label className="search-field admin-search"><Search size={16} /><input aria-label={tx('searchMember')} placeholder={tx('searchMember')} value={search} maxLength={80} onChange={e => { setSearch(e.target.value); setPage(0); }} /></label>
    <div className="finance-table"><table><thead><tr><th>Email</th><th>{tx('name')}</th><th>{tx('joined')}</th><th>{tx('planTier')}</th><th>{tx('status')}</th></tr></thead><tbody>
      {(result?.members ?? []).map(member => <tr key={member.userId}><td>{member.email}</td><td>{member.name}</td><td>{date(member.joined)}</td><td>{member.plan === null ? tx('noPlan') : `${planNames[member.plan]} · ${member.subStatus}`}</td>
        <td><select className="mini-select" aria-label={`${tx('status')} ${member.email}`} value={member.status} onChange={e => run({ type: 'memberStatus', userId: member.userId, status: e.target.value as keyof typeof memberStates })}>{(Object.keys(memberStates) as (keyof typeof memberStates)[]).map(key => <option key={key} value={key}>{tx(memberStates[key])}</option>)}</select></td></tr>)}
    </tbody></table></div>
    <div className="pager"><button type="button" className="button-outline" disabled={page === 0} onClick={() => setPage(p => p - 1)}>{tx('prev')}</button><span>{result ? `${Math.min(page * 20 + 1, result.total)}–${Math.min((page + 1) * 20, result.total)} / ${result.total}` : ''}</span><button type="button" className="button-outline" disabled={!result || (page + 1) * 20 >= result.total} onClick={() => setPage(p => p + 1)}>{tx('next')}</button></div>
  </>;
}

function LeadsTab({ lang, data, builtIn, run }: { lang: Language; data: AdminData; builtIn: Props['builtIn']; run: Run }) {
  const tx = (key: XKey) => x(key, lang);
  const [lead, setLead] = useState(emptyLead);
  const set = (key: keyof typeof emptyLead) => (e: { target: { value: string } }) => setLead(l => ({ ...l, [key]: e.target.value }));
  const ready = lead.source.trim() && lead.title.trim() && lead.pain.trim() && lead.insight.trim() && lead.opener.trim();
  return <>
    <h4 className="dashboard-heading">{tx('addLead')}</h4>
    <form className="stack-form" onSubmit={e => { e.preventDefault(); if (ready) { run({ type: 'leadAdd', ...lead }); setLead(emptyLead); } }}>
      <select className="dialog-input" aria-label={tx('industryField')} value={lead.ind} onChange={set('ind')}>{industries.map(key => <option key={key} value={key}>{industryNames[key][lang]}</option>)}</select>
      <input className="dialog-input" aria-label={tx('leadTitle')} placeholder={tx('leadTitle')} maxLength={160} value={lead.title} onChange={set('title')} />
      <input className="dialog-input" aria-label={tx('leadSource')} placeholder={tx('leadSource')} maxLength={60} value={lead.source} onChange={set('source')} />
      <textarea className="dialog-input" rows={2} aria-label={tx('leadPain')} placeholder={tx('leadPain')} maxLength={500} value={lead.pain} onChange={set('pain')} />
      <textarea className="dialog-input" rows={2} aria-label={tx('leadInsight')} placeholder={tx('leadInsight')} maxLength={600} value={lead.insight} onChange={set('insight')} />
      <textarea className="dialog-input" rows={3} aria-label={tx('leadOpener')} placeholder={tx('leadOpener')} maxLength={1200} value={lead.opener} onChange={set('opener')} />
      <button className="button-gold" type="submit" disabled={!ready}>{tx('add')}</button>
    </form>
    <h4 className="dashboard-heading">{tx('customLeads')} · {data.leads.length}</h4>
    <ul className="plain-list">{data.leads.map(item => <li key={item.id}><span><b>{item.title}</b><small>{item.source} · {item.pain}</small></span><button type="button" className="icon-button" aria-label={`${tx('delete')} ${item.title}`} onClick={() => run({ type: 'leadDelete', id: item.id })}><Trash2 size={14} /></button></li>)}</ul>
    <h4 className="dashboard-heading">{tx('builtIn')} · {builtIn.length}</h4>
    <ul className="plain-list scroll-list">{builtIn.map(item => <li key={item.id}><span><b>{item.title}</b><small>{item.ind ? industryNames[item.ind][lang] : ''}</small></span></li>)}</ul>
  </>;
}

function RetentionTab({ lang, value, run }: { lang: Language; value: AdminData['retention']; run: Run }) {
  const tx = (key: XKey) => x(key, lang);
  const [form, setForm] = useState(value);
  const days = (key: 'ticketDays' | 'attemptDays') => <><label className="input-label" htmlFor={key}>{tx(key)}</label><input id={key} className="dialog-input" type="number" min={1} max={3650} value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: Math.min(3650, Math.max(1, Math.round(Number(e.target.value) || 1))) }))} /></>;
  return <form className="stack-form" onSubmit={e => { e.preventDefault(); run({ type: 'retention', ...form }); }}>
    <label className="check-row"><input type="checkbox" checked={form.autoCleanup} onChange={e => setForm(f => ({ ...f, autoCleanup: e.target.checked }))} />{tx('autoCleanup')}</label>
    {days('ticketDays')}{days('attemptDays')}
    <p className="admin-note">{tx('retentionNote')}</p><p className="admin-note">{tx('complianceNote')}</p>
    <button className="button-gold" type="submit">{tx('save')}</button>
  </form>;
}

function TicketRow({ lang, ticket, run, date }: { lang: Language; ticket: Ticket; run: Run; date: DateFn }) {
  const tx = (key: XKey) => x(key, lang);
  const [reply, setReply] = useState(ticket.reply ?? '');
  const open = ticket.status === 'open';
  return <li>
    <div className="ticket-head"><span className={open ? 'sub-status is-pastDue' : 'sub-status'}>{tx(open ? 'ticketOpen' : 'ticketResolved')}</span><b>{ticket.subject}</b><small>{ticket.category} · {date(ticket.created_at)} · {ticket.contact}</small></div>
    <p>{ticket.body}</p>
    <textarea className="dialog-input" rows={2} aria-label={`${tx('reply')} ${ticket.subject}`} placeholder={tx('reply')} maxLength={4000} value={reply} onChange={e => setReply(e.target.value)} />
    <div className="ticket-actions">
      <button type="button" className="button-gold" disabled={!reply.trim()} onClick={() => run({ type: 'ticketReply', id: ticket.id, reply: reply.trim() })}>{tx('saveReply')}</button>
      {ticket.contact.includes('@') && <a className="button-outline" href={`mailto:${encodeURIComponent(ticket.contact)}?subject=${encodeURIComponent(`Re: ${ticket.subject}`)}&body=${encodeURIComponent(reply)}`}><Mail size={14} />{tx('emailReply')}</a>}
      {!open && <button type="button" className="button-outline" onClick={() => run({ type: 'ticketStatus', id: ticket.id, status: 'open' })}>{tx('reopen')}</button>}
    </div>
    <small className="admin-note">{tx('replyNote')}</small>
  </li>;
}

function CategoriesTab({ lang, data, run }: { lang: Language; data: AdminData; run: Run }) {
  const tx = (key: XKey) => x(key, lang);
  const [name, setName] = useState('');
  return <>
    <form className="inline-form" onSubmit={e => { e.preventDefault(); if (name.trim()) { run({ type: 'categoryAdd', name: name.trim() }); setName(''); } }}><input className="dialog-input" aria-label={tx('catName')} placeholder={tx('catName')} maxLength={60} value={name} onChange={e => setName(e.target.value)} /><button className="button-gold" type="submit">{tx('add')}</button></form>
    <ul className="plain-list">{data.categories.map(category => <li key={category.id}><span><b>{category.name}</b><small>{tx(category.active ? 'enabled' : 'disabledState')}</small></span>
      <button type="button" className="button-outline" onClick={() => run({ type: 'categorySet', id: category.id, name: category.name, active: !category.active })}>{tx(category.active ? 'stSuspended' : 'enabled')}</button>
      <button type="button" className="icon-button" aria-label={`${tx('delete')} ${category.name}`} onClick={() => run({ type: 'categoryDelete', id: category.id })}><Trash2 size={14} /></button></li>)}</ul>
  </>;
}

function FinanceTab({ lang, data, mrr, count, run, date }: { lang: Language; data: AdminData; mrr: number; count: (plan: number) => number; run: Run; date: DateFn }) {
  const tx = (key: XKey) => x(key, lang);
  const [cost, setCost] = useState(String(data.finance.monthlyCost));
  const margin = mrr > 0 ? (mrr - data.finance.monthlyCost) / mrr * 100 : null;
  return <>
    <div className="finance-stats"><div><span>{tx('mrr')}</span><strong>{money(mrr)}</strong></div><div><span>{tx('arr')}</span><strong>{money(mrr * 12)}</strong></div><div><span>{tx('margin')}</span><strong>{margin === null ? tx('marginNone') : `${margin.toFixed(1)}%`}</strong></div></div>
    <div className="margin-track" role="img" aria-label={`${tx('margin')} · ${tx('marginTarget')}`}><i style={{ width: `${Math.min(100, Math.max(0, margin ?? 0))}%` }} className={margin !== null && margin >= 70 ? 'is-good' : ''} /><em>{tx('marginTarget')}</em></div>
    <form className="inline-form" onSubmit={e => { e.preventDefault(); run({ type: 'finance', monthlyCost: Math.max(0, Number(cost) || 0) }); }}><label className="input-label" htmlFor="cost">{tx('monthlyCost')}</label><input id="cost" className="dialog-input" type="number" min={0} step="0.01" value={cost} onChange={e => setCost(e.target.value)} /><button className="button-outline" type="submit">{tx('save')}</button></form>
    <h4 className="dashboard-heading">{tx('revenueByPlan')}</h4>
    <div className="finance-table"><table><thead><tr><th>{tx('planTier')}</th><th>USD</th><th>{tx('subscribersN')}</th><th>{tx('mrr')}</th></tr></thead><tbody>{prices.map((price, i) => <tr key={i}><td>{planNames[i]} <small>{t(isAnnual(i) ? 'annual' : 'monthly', lang)}</small></td><td>{usd(price)}</td><td>{count(i)}</td><td>{money(monthlyRevenue(price, count(i), isAnnual(i)))}</td></tr>)}</tbody></table></div>
    <h4 className="dashboard-heading">{tx('renewLog')}</h4>
    {data.snapshot.renewals.length === 0 ? <p className="admin-empty">{tx('renewNone')}</p> : <ul className="reminder-list">{data.snapshot.renewals.map(row => <li key={`${row.email}${row.next}`}><div><strong>{row.email}</strong><small>{planNames[row.plan]} · {usd(prices[row.plan] ?? 0)}</small></div><div className="dates"><span>{t('nextCharge', lang)} {date(row.next)}</span><span><BellRing size={12} />{t('remindOn', lang)} {date(reminderDate(new Date(row.next)))}</span></div></li>)}</ul>}
    <p className="admin-note">{tx('inAppOnly')}</p>
  </>;
}

function AnnouncementsTab({ lang, data, run }: { lang: Language; data: AdminData; run: Run }) {
  const tx = (key: XKey) => x(key, lang);
  const [draft, setDraft] = useState({ id: undefined as string | undefined, body: '' });
  return <>
    <form className="stack-form" onSubmit={e => { e.preventDefault(); if (!draft.body.trim()) return; run({ type: 'announcementSave', ...(draft.id ? { id: draft.id } : {}), body: draft.body.trim(), published: data.announcements.find(a => a.id === draft.id)?.published ?? true }); setDraft({ id: undefined, body: '' }); }}>
      <textarea className="dialog-input" rows={2} aria-label={tx('annBody')} placeholder={tx('annBody')} maxLength={300} value={draft.body} onChange={e => setDraft(d => ({ ...d, body: e.target.value }))} />
      <button className="button-gold" type="submit">{tx(draft.id ? 'save' : 'publish')}</button>
    </form>
    {data.announcements.length === 0 ? <p className="admin-empty">{tx('noAnn')}</p> : <ul className="plain-list">{data.announcements.map(item => <li key={item.id}><span><b>{item.body}</b><small>{tx(item.published ? 'publishedState' : 'draft')}</small></span>
      <button type="button" className="button-outline" onClick={() => setDraft({ id: item.id, body: item.body })}>{tx('edit')}</button>
      <button type="button" className="button-outline" onClick={() => run({ type: 'announcementSave', id: item.id, body: item.body, published: !item.published })}>{tx(item.published ? 'unpublish' : 'publish')}</button>
      <button type="button" className="icon-button" aria-label={`${tx('delete')} ${item.body}`} onClick={() => run({ type: 'announcementDelete', id: item.id })}><Trash2 size={14} /></button></li>)}</ul>}
  </>;
}
