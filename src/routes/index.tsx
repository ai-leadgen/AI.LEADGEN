import { useMutation } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, AudioLines, BadgeCheck, BellRing, BriefcaseBusiness, Check, ChevronDown, CircleCheck, Clapperboard, Copy, Download, Flame, Globe2, Lightbulb, LoaderCircle, LockKeyhole, LogOut, MessageCircle, Play, Search, ShieldCheck, Sparkles, Target, TrendingUp, Users, Zap } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { canViewLead, featureText, isDemoCode, languages, monthlyRevenue, planFeatures, planNames, prices, reminderDate, sampleMembers, sampleSubscribers, t, type CopyKey, type Language } from '@/lib/content';
import { keywordLeads, leads, leadView, videoScript, type LeadView, type ScriptPart } from '@/lib/leads';
import { generateVideoScript } from '@/lib/video-script.functions';
import { supabase } from '@/integrations/supabase/client';
import logoAsset from '@/assets/leadgen-logo.png.asset.json';

export const Route = createFileRoute('/')({
  validateSearch: (s: Record<string, unknown>): { q?: string; category?: string } => ({
    ...(typeof s['q'] === 'string' ? { q: s['q'] } : {}),
    ...(typeof s['category'] === 'string' ? { category: s['category'] } : {}),
  }),
  head: () => ({ meta: [{ title: 'AI LeadGen Pro · AI 獲客神隊友' }, { name: 'description', content: 'Discover high-intent buyers, value-first icebreakers, and short-video scripts. Your smarter AI sales teammate.' }, { property: 'og:title', content: 'AI LeadGen Pro · Your AI sales teammate' }, { property: 'og:description', content: 'Less prospecting. More closing. Explore your next sales opportunity.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  component: Index,
});

type Modal = 'login' | 'video' | 'dashboard' | 'terms' | 'privacy' | 'refund' | 'install' | null;
type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
const categories: CopyKey[] = ['finance', 'hustle', 'owners'];
const locales = ['zh-TW', 'zh-CN', 'en-US', 'ja-JP', 'ko-KR'];
const agoLabels = ['分鐘前', '分钟前', 'min ago', '分前', '분 전'];
const currency = (amount: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);
const SCRIPT_COPY_ID = -1;
const VIP_KEY = 'leadgen-vip-demo';

function Index() {
  const [lang, setLang] = useState<Language>(0);
  const [hydrated, setHydrated] = useState(false);
  const [vip, setVip] = useState(false);
  const [modal, setModal] = useState<Modal>(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState<number | null>(null);
  const [toast, setToast] = useState<{ text: string; ok: boolean } | null>(null);
  const [topic, setTopic] = useState('');
  const [generated, setGenerated] = useState<{ topic: string; seed: number } | null>(null);
  const [aiScript, setAiScript] = useState<ScriptPart[] | null>(null);
  const [templateLoading, setTemplateLoading] = useState(false);
  const [member, setMember] = useState<string | null>(null);
  const [authForm, setAuthForm] = useState({ email: '', password: '' });
  const [authBusy, setAuthBusy] = useState(false);
  const [canceled, setCanceled] = useState<number[]>([]);
  const [installEvent, setInstallEvent] = useState<InstallEvent | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const scriptTimer = useRef<number | undefined>(undefined);
  const seed = useRef(0);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const tr = (key: CopyKey) => t(key, lang);

  const category = Number(search.category ?? -1);
  const q = (search.q ?? '').trim();
  const matched = leads.map(lead => leadView(lead, lang)).filter(lead => (category === -1 || lead.category === category) && `${lead.title} ${lead.insight}`.toLowerCase().includes(q.toLowerCase()));
  const visible = [...keywordLeads(q, lang), ...matched];
  const script = aiScript ?? (generated ? videoScript(generated.topic, lang, generated.seed) : []);
  // Live AI writing runs on the server for signed-in members only.
  const writeScript = useServerFn(generateVideoScript);
  const liveScript = useMutation({
    mutationFn: (value: string) => writeScript({ data: { topic: value, lang } }),
    onSuccess: result => { if (result.error) notify(tr(result.error === 'credits' ? 'aiCredits' : 'aiFail'), false); else setAiScript(result.parts); },
    onError: () => notify(tr('aiFail'), false),
  });
  const generating = templateLoading || liveScript.isPending;
  const mrr = prices.reduce((sum, price, i) => sum + monthlyRevenue(price, sampleSubscribers[i] ?? 0, i >= 4), 0);

  useEffect(() => {
    setHydrated(true);
    setVip(sessionStorage.getItem(VIP_KEY) === '1');
    void supabase.auth.getUser().then(({ data }) => setMember(data.user?.email ?? null));
    const listener = (e: Event) => { e.preventDefault(); setInstallEvent(e as InstallEvent); };
    window.addEventListener('beforeinstallprompt', listener);
    return () => { window.removeEventListener('beforeinstallprompt', listener); window.clearTimeout(toastTimer.current); window.clearTimeout(scriptTimer.current); };
  }, []);
  useEffect(() => { document.documentElement.lang = ['zh-Hant', 'zh-Hans', 'en', 'ja', 'ko'][lang] ?? 'en'; }, [lang]);

  // Filters live in the URL; resetScroll:false keeps the page where the visitor is.
  const setSearch = (patch: { q?: string; category?: string }) => navigate({ to: '.', search: prev => ({ ...prev, ...patch }), replace: true, resetScroll: false });
  function notify(text: string, ok: boolean) {
    setToast({ text, ok });
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2400);
  }
  async function copyText(text: string, id: number) {
    try { await navigator.clipboard.writeText(text); setCopied(id); notify(tr('copiedOk'), true); }
    catch { notify(tr('copyFail'), false); }
  }
  async function install() {
    if (!installEvent) return setModal('install');
    await installEvent.prompt(); await installEvent.userChoice; setInstallEvent(null);
  }
  function generate() {
    const value = topic.trim();
    if (!value || generating) return;
    if (member) return liveScript.mutate(value);
    setAiScript(null);
    seed.current += seed.current === 0 ? 1 + Math.floor(Math.random() * 6) : 1;
    const next = { topic: value, seed: seed.current };
    setTemplateLoading(true);
    scriptTimer.current = window.setTimeout(() => { setGenerated(next); setTemplateLoading(false); }, 900);
  }
  function unlockVip(on: boolean) {
    setVip(on);
    if (on) sessionStorage.setItem(VIP_KEY, '1'); else sessionStorage.removeItem(VIP_KEY);
  }
  async function authenticate(mode: 'signIn' | 'signUp') {
    if (!authForm.email.trim() || authForm.password.length < 6) return notify(tr('authFail'), false);
    setAuthBusy(true);
    const credentials = { email: authForm.email.trim(), password: authForm.password };
    const { data, error: failure } = mode === 'signIn'
      ? await supabase.auth.signInWithPassword(credentials)
      : await supabase.auth.signUp({ ...credentials, options: { emailRedirectTo: window.location.origin } });
    setAuthBusy(false);
    if (failure) return notify(tr('authFail'), false);
    if (!data.session) return notify(tr('checkEmail'), true);
    setMember(data.user?.email ?? null);
    setAuthForm({ email: '', password: '' });
  }
  async function signOut() { await supabase.auth.signOut(); setMember(null); setAiScript(null); }
  const packText = (lead: LeadView) => `${lead.title}\n\n【${tr('insight')}】\n${lead.insight}\n\n【${tr('opener')}】\n${lead.opener}`;
  const scriptText = () => script.map(part => `【${tr(part.key)}】\n${tr('shot')}：${part.shot}\n${part.line}`).join('\n\n');
  const formatDate = (date: Date) => date.toLocaleDateString(locales[lang], { month: 'short', day: 'numeric' });
  const modalTitle = modal === 'login' ? tr('demoAccess') : modal === 'video' ? tr('studio') : modal === 'dashboard' ? `👑 ${tr('dashboard')}` : modal === 'install' ? tr('install') : modal ? tr(modal) : '';
  const modalNote = modal === 'login' ? tr('demoDesc') : modal === 'dashboard' ? tr('demoNotice') : modal === 'video' ? tr(member ? 'liveAi' : 'template') : modal === 'terms' || modal === 'privacy' || modal === 'refund' ? tr('legalDraft') : '';

  const leadCard = (lead: LeadView) => {
    const locked = !canViewLead(lead.rank, vip);
    return <article className={`lead-card ${locked ? 'locked' : ''}`} key={lead.id} data-testid={`lead-${lead.id}`}>
      <div className={locked ? 'card-inner blurred' : 'card-inner'} aria-hidden={locked ? true : undefined} inert={locked ? true : undefined}>
        <div className="lead-top">
          <span className="intent-badge"><Flame size={13} fill="currentColor" />{tr('intent')} <b>{lead.score}<span>/100</span></b></span>
          <span className={`category-badge ${lead.tag ? 'category-kw' : `category-${lead.category}`}`}>{lead.tag ?? tr(categories[lead.category] ?? 'finance')}</span>
        </div>
        <h3>{lead.title}</h3>
        <div className="source-meta"><span className={`source-icon source-${lead.source}`}>{lead.source.slice(0, 1).toLowerCase()}</span><span>{lead.source}</span><span className="meta-dot">·</span><span>{lead.minutes} {agoLabels[lang]}</span><span className="source-demo">{tr('sample')}</span></div>
        <div className="insight-box"><span className="box-label"><Lightbulb size={14} />{tr('insight')}</span><p>{lead.insight}</p></div>
        <div className="opener-box"><span className="box-label"><MessageCircle size={13} />{tr('opener')}</span><p>“{lead.opener}”</p></div>
        <div className="card-actions">
          <button type="button" className="pack-button" onClick={() => copyText(packText(lead), lead.id + 0.5)}>{tr('pack')}</button>
          <button type="button" className={copied === lead.id ? 'copy-button is-copied' : 'copy-button'} onClick={() => copyText(lead.opener, lead.id)}>{copied === lead.id ? <Check size={13} /> : <Copy size={13} />} {tr(copied === lead.id ? 'copied' : 'clone')}</button>
        </div>
      </div>
      {locked && <div className="lock-overlay"><span className="lock-icon"><LockKeyhole size={21} /></span><h3>{tr('unlock')}</h3><p>{tr('lockSub')}</p><button type="button" className="unlock-button" onClick={() => setModal('login')}>{tr('unlockCta')}<ArrowRight size={14} /></button><span className="lock-card-number">VIP · {String(lead.rank + 1).padStart(2, '0')}</span></div>}
    </article>;
  };

  const planCard = (i: number) => <article className={`price-card ${i === 5 ? 'popular' : ''}`} key={i} data-testid={`plan-${i}`}>
    {i === 5 && <div className="popular-ribbon"><Sparkles size={13} />{tr('popular')}</div>}
    <span className="plan-level">0{i % 4 + 1} / {tr(i >= 4 ? 'annual' : 'monthly')}</span>
    <h4>{planNames[i]}</h4>
    <p className="plan-desc">{tr('recommended')}</p>
    <div className="plan-price"><small>USD</small><strong>${prices[i]?.toFixed(1)}</strong><span>{tr(i >= 4 ? 'year' : 'month')}</span></div>
    <button type="button" className={i === 5 ? 'button-gold' : 'button-outline'} onClick={() => setModal(vip ? 'dashboard' : 'login')}>{tr('choose')}<ArrowRight size={14} /></button>
    <div className="plan-features">{planFeatures(i, lang).map(feature => <span key={feature}><Check size={14} />{feature}</span>)}</div>
  </article>;

  return <div className={vip ? 'app-shell vip-on' : 'app-shell'}>
    <header className="site-header"><div className="header-inner">
      <a className="brand" href="#top" aria-label="AI LeadGen Pro"><img className="header-logo" src={logoAsset.url} alt="AI 獲客神隊友 logo" width={90} height={90} fetchPriority="high" /><span className="brand-text"><strong className="brand-name">{tr('brand')}</strong><small>AI LeadGen Pro</small></span></a>
      <nav className="desktop-nav" aria-label={tr('radar')}><a href="#buyers">{tr('radar')}</a><button type="button" onClick={() => setModal(vip ? 'video' : 'login')}>{tr('video')}<span className="mini-vip">VIP</span></button><a href="#pricing">{tr('pricing')}</a></nav>
      <div className="header-actions">
        <DropdownMenu><DropdownMenuTrigger className="language-button" aria-label="Language"><Globe2 size={16} /><span>{languages[lang]}</span><ChevronDown size={12} /></DropdownMenuTrigger><DropdownMenuContent align="end">{languages.map((label, i) => <DropdownMenuItem key={label} onClick={() => { setLang(i as Language); setCopied(null); }}>{label}{lang === i && <Check size={14} />}</DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>
        <button type="button" className="install-button" aria-label={tr('install')} onClick={install}><Download size={15} /><span>{tr('install')}</span></button>
        {vip
          ? <button type="button" className="vip-dash-button" onClick={() => setModal('dashboard')}>👑 {tr('dashboard')}</button>
          : <button type="button" className="login-button" aria-label={tr('login')} disabled={!hydrated} onClick={() => setModal('login')}><Users size={15} /><span>{tr('login')}</span></button>}
      </div>
    </div></header>
    <main id="top">
      <section className="hero"><div className="hero-grid" /><div className="hero-content"><div className="hero-eyebrow"><span className="status-dot" /><span>{tr('eyebrow')}</span><ArrowUpRight size={13} /></div><h1>{tr('headline1')}<br />{tr('headline2')}<span className="gold-line">{tr('headline3')}</span></h1><p className="hero-intro">{tr('intro')}</p><div className="hero-ctas"><a className="button-gold" href="#buyers"><Zap size={17} fill="currentColor" />{tr('cta')}<ArrowRight size={17} /></a><a className="button-outline" href="#pricing">{tr('cta2')}<ArrowUpRight size={16} /></a></div><div className="hero-benefits">{(['noCard', 'five', 'market'] as CopyKey[]).map(key => <span key={key}><CircleCheck size={13} />{tr(key)}</span>)}</div></div>
        <div className="floating-signal signal-left"><Target size={19} /><span>{tr('intent')}<strong>94<span>/100</span><TrendingUp size={16} /></strong><small>{tr('intent')}</small></span></div><div className="floating-signal signal-right"><ShieldCheck size={21} /><span>{tr('five')}<small>{tr('market')}</small></span><span className="signal-check"><Check size={13} /></span></div>
      </section>
      <div className="live-wrap"><div className="live-bar"><div className="live-status"><span className="status-dot" />{tr('live')}<span className="live-label">{tr('sample')}</span></div><span className="live-stat">{tr('todayCount')} <b>1,420</b> {lang < 2 ? tr('buyers') : ''}</span><AudioLines size={19} /></div></div>
      <div className="trust-row"><span className="trust-label">{tr('trusted')}</span><span><ShieldCheck />{tr('insurance')}</span><span><TrendingUp />{tr('sales')}</span><span><BriefcaseBusiness />{tr('business')}</span><span><BadgeCheck />{tr('financial')}</span></div>

      <section className="buyers-section section-container" id="buyers">
        <div className="section-heading"><div><div className="section-kicker"><span /> {tr('radar')}</div><h2>{tr('daily')}<span className="count-badge">{visible.length}</span></h2><p>{tr('dailySub')}</p></div><div className="update-pill"><span className="status-dot" />{tr('updated')}<span>·</span>{tr('sample')}</div></div>
        <div className="filter-row">
          <div className="filter-tabs">{(['all', ...categories] as CopyKey[]).map((key, i) => <button type="button" className={category === i - 1 ? 'selected' : ''} key={key} onClick={() => setSearch({ category: String(i - 1) })}>{i === 0 ? <Globe2 size={14} /> : i === 1 ? <TrendingUp size={14} /> : i === 2 ? <Zap size={14} /> : <BriefcaseBusiness size={14} />} {tr(key)}</button>)}</div>
          <label className="search-field"><Search size={16} /><input aria-label={tr('search')} placeholder={tr('search')} value={search.q ?? ''} maxLength={40} onChange={e => setSearch({ q: e.target.value })} /></label>
        </div>
        {q && <div className="keyword-banner" role="status"><Sparkles size={15} />{tr('found').replace('{q}', q)}<small>{tr('sample')}</small></div>}
        <div className="lead-grid">{visible.map(leadCard)}</div>
        <div className="grid-footnote"><span>{tr('view')} {visible.length} {tr('count')}</span><span><ShieldCheck size={13} />{tr('sample')} · {tr('five')}</span></div>
      </section>

      <section className="video-banner section-container" id="video"><div className="video-illustration"><div className="video-frame"><span className="video-timer">00:30</span><Play size={26} fill="currentColor" /><div className="video-lines"><i /><i /><i /></div></div><span className="video-spark"><Sparkles size={18} /></span></div><div className="video-copy"><div className="section-kicker">{tr('studio')} <span className="mini-vip">VIP</span></div><h2>{tr('videoTitle')}</h2><p>{tr('videoSub')}</p></div><button type="button" className="button-outline" onClick={() => setModal(vip ? 'video' : 'login')}>{tr('generator')}<ArrowRight size={16} /></button></section>

      <section className="pricing-section section-container" id="pricing">
        <div className="pricing-heading"><div className="section-kicker">{tr('eyebrow')}</div><h2>{tr('priceTitle')}</h2><p>{tr('priceSub')}</p></div>
        <div className="plan-group"><h3 className="plan-group-title">{tr('monthly')}</h3><div className="pricing-grid">{[0, 1, 2, 3].map(planCard)}</div></div>
        <div className="plan-group"><h3 className="plan-group-title">{tr('annual')}<span>{featureText.discount[lang]}</span></h3><div className="pricing-grid">{[4, 5, 6, 7].map(planCard)}</div></div>
        <div className="billing-legal"><ShieldCheck size={18} /><div><p>{tr('billing')}</p><small>{tr('demoNotice')}</small></div></div>
      </section>
    </main>
    <footer className="site-footer"><div className="footer-top section-container"><div className="brand"><span className="brand-text"><strong className="brand-name">{tr('brand')}</strong><small>{tr('footer')}</small></span></div><div className="footer-links">{(['terms', 'privacy', 'refund'] as const).map(key => <button type="button" key={key} onClick={() => setModal(key)}>{tr(key)}</button>)}</div></div><div className="footer-bottom section-container"><span>© {new Date().getFullYear()} AI LeadGen Pro. All rights reserved.</span><span><span className="status-dot" />{tr('sample')} · USD</span></div></footer>

    <Dialog open={modal !== null} onOpenChange={open => { if (!open) { setModal(null); setError(false); } }}>
      <DialogContent closeLabel={tr('close')} className={`app-dialog ${modal === 'dashboard' ? 'dashboard-dialog' : ''}`}>
        <DialogTitle className="dialog-title">{modalTitle}</DialogTitle>
        <DialogDescription>{modalNote}</DialogDescription>
        {modal === 'login' && <form onSubmit={e => { e.preventDefault(); if (isDemoCode(code)) { unlockVip(true); setError(false); setModal('dashboard'); } else setError(true); }}>
          <div className="demo-lock"><LockKeyhole size={29} /></div>
          <label className="input-label" htmlFor="vip-code">{tr('code')}</label>
          <input id="vip-code" className="dialog-input" placeholder="VIP888" value={code} onChange={e => { setCode(e.target.value); setError(false); }} autoComplete="off" />
          {error && <p className="form-error" role="alert">{tr('wrong')}</p>}
          <button className="button-gold dialog-submit" type="submit">{tr('enter')}<ArrowRight size={16} /></button>
          <p className="dialog-bottom"><ShieldCheck size={13} />{tr('sample')} · {tr('noCard')}</p>
        </form>}
        {modal === 'video' && <div>
          <label className="input-label" htmlFor="industry">{tr('industry')}</label>
          <form onSubmit={e => { e.preventDefault(); generate(); }}>
            <input className="dialog-input" id="industry" placeholder={tr('industryHint')} value={topic} onChange={e => setTopic(e.target.value)} maxLength={100} required />
            <button className="button-gold dialog-submit" type="submit" disabled={generating}>{generating ? <LoaderCircle className="spin" size={16} /> : <Sparkles size={16} />}{tr(generating ? 'generating' : 'generate')}</button>
          </form>
          {generating && <div className="script-loading" role="status" aria-label={tr('generating')}><i /><i /><i /></div>}
          {!generating && script.length > 0 && <div className="script-output" data-testid="script-output">
            {script.map(part => <div key={part.key}><strong>{tr(part.key)}</strong><p>{part.line}</p><span className="shot-note"><Clapperboard size={13} /><b>{tr('shot')}：</b>{part.shot}</span></div>)}
            <button type="button" className="button-gold" onClick={() => copyText(scriptText(), SCRIPT_COPY_ID)}>{copied === SCRIPT_COPY_ID ? <Check size={15} /> : <Copy size={15} />}{tr('copyScript')}</button>
          </div>}
          {member
            ? <p className="member-row"><CircleCheck size={14} />{member}<button type="button" onClick={signOut}>{tr('signOut')}</button></p>
            : <form className="member-box" onSubmit={e => { e.preventDefault(); void authenticate('signIn'); }}>
              <strong><Sparkles size={14} />{tr('memberTitle')}</strong>
              <small>{tr('memberHint')}</small>
              <input className="dialog-input" type="email" aria-label={tr('email')} placeholder={tr('email')} autoComplete="email" value={authForm.email} onChange={e => setAuthForm(form => ({ ...form, email: e.target.value }))} />
              <input className="dialog-input" type="password" aria-label={tr('password')} placeholder={tr('password')} autoComplete="current-password" value={authForm.password} onChange={e => setAuthForm(form => ({ ...form, password: e.target.value }))} />
              <div><button className="button-gold" type="submit" disabled={authBusy}>{tr('signIn')}</button><button className="button-outline" type="button" disabled={authBusy} onClick={() => void authenticate('signUp')}>{tr('signUp')}</button></div>
            </form>}
        </div>}
        {modal === 'dashboard' && <div>
          <div className="finance-stats"><div><span>MRR · USD</span><strong>{currency(mrr)}</strong></div><div><span>ARR · USD</span><strong>{currency(mrr * 12)}</strong></div><div><span>{tr('active')}</span><strong>{sampleSubscribers.reduce((a, b) => a + b, 0)}</strong></div></div>
          <h3 className="dashboard-heading">{tr('revenue')}</h3>
          <div className="finance-table"><table><thead><tr><th>{tr('pricing')}</th><th>USD</th><th>{tr('subscribers')}</th><th>MRR · USD</th><th>ARR · USD</th></tr></thead><tbody>{prices.map((price, i) => { const monthly = monthlyRevenue(price, sampleSubscribers[i] ?? 0, i >= 4); return <tr key={i}><td>{planNames[i]} <small>{tr(i >= 4 ? 'annual' : 'monthly')}</small></td><td>${price.toFixed(1)}</td><td>{sampleSubscribers[i]}</td><td>{currency(monthly)}</td><td>{currency(monthly * 12)}</td></tr>; })}</tbody></table></div>
          <h3 className="dashboard-heading">{tr('reminders')}</h3>
          <ul className="reminder-list">{sampleMembers.map((member, i) => { const charge = new Date(Date.now() + member.days * 86_400_000); const off = canceled.includes(i); return <li key={member.name}>
            <div><strong>{member.name}</strong><small>{planNames[member.plan]} · {tr(member.plan >= 4 ? 'annual' : 'monthly')} · ${prices[member.plan]?.toFixed(1)}</small></div>
            <div className="dates"><span>{tr('nextCharge')} {formatDate(charge)}</span><span><BellRing size={12} />{tr('remindOn')} {formatDate(reminderDate(charge))}</span></div>
            <button type="button" disabled={off} onClick={() => setCanceled(list => [...list, i])}>{tr(off ? 'canceledShort' : 'cancelShort')}</button>
          </li>; })}</ul>
          {canceled.length > 0 && <p className="success-message" role="status">{tr('canceled')}</p>}
          <div className="cron-row"><span><Zap size={16} />{tr('cron')}</span><span>{tr('notLive')}</span></div>
          <button type="button" className="exit-button" onClick={() => { unlockVip(false); setModal(null); setCode(''); setGenerated(null); setAiScript(null); setCanceled([]); }}><LogOut size={15} />{tr('logout')}</button>
        </div>}
        {modal === 'install' && <p className="legal-text">{tr('installHelp')}</p>}
        {modal === 'terms' && <p className="legal-text">{tr('termsBody')}</p>}
        {modal === 'privacy' && <p className="legal-text">{tr('privacyBody')}</p>}
        {modal === 'refund' && <div className="legal-text"><p>{tr('billing')}</p><p>{tr('demoNotice')}</p></div>}
      </DialogContent>
    </Dialog>
    {toast && <div className={toast.ok ? 'toast' : 'toast is-error'} role="status">{toast.ok && <CircleCheck size={17} />}{toast.text}</div>}
  </div>;
}
