import { keepPreviousData, queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, AudioLines, BadgeCheck, BellRing, BriefcaseBusiness, Check, ChevronDown, CircleCheck, Clapperboard, Copy, Download, Flame, Globe2, KeyRound, Lightbulb, LoaderCircle, LockKeyhole, MailCheck, MapPin, MessageCircle, Play, Search, ShieldCheck, Sparkles, Target, TrendingUp, Users, Zap } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { featureText, leadCardLimit, industries, industryNames, industryRoles, isAnnual, languages, monthlyRevenue, originalPrices, planFeatures, planNames, prices, reminderDate, t, usd, type CopyKey, type Industry, type Language } from '@/lib/content';
import { keywordLeads, videoScript, type LeadView, type ScriptPart } from '@/lib/leads';
import { getLeadPool, getMemberLeads, getPreviewMemberLeads } from '@/lib/leads.functions';
import { openAdminDashboard } from '@/lib/admin.functions';
import type { AdminDashboard } from '@/lib/admin.server';
import { generateVideoScript } from '@/lib/video-script.functions';
import { isPreviewHost } from '@/lib/preview-host';
import { billingState, canSubscribe, hasPaidAccess, PAYPAL_TEST_MODE, renewalNoticeDue, type BillingState } from '@/lib/billing';
import { cancelMySubscription, confirmPlanSubscription, getMySubscription, startPlanSubscription } from '@/lib/billing.functions';
import { PayPalSubscribeButton } from '@/components/PayPalSubscribeButton';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable';
import logoAsset from '@/assets/leadgen-logo.png.asset.json';

const poolOptions = (lang: Language) => queryOptions({ queryKey: ['lead-pool', lang], queryFn: () => getLeadPool({ data: { lang } }), staleTime: Infinity });

export const Route = createFileRoute('/')({
  validateSearch: (s: Record<string, unknown>): { q?: string; role?: string; ind?: string } => ({
    ...(typeof s['q'] === 'string' ? { q: s['q'] } : {}),
    ...(typeof s['role'] === 'string' ? { role: s['role'] } : {}),
    ...(typeof s['ind'] === 'string' ? { ind: s['ind'] } : {}),
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(poolOptions(0)),
  head: () => ({ meta: [{ title: 'AI LeadGen · AI 獲客神隊友' }, { name: 'description', content: 'Discover high-intent buyers, value-first icebreakers, and short-video scripts. Your smarter AI sales teammate.' }, { property: 'og:title', content: 'AI LeadGen · Your AI sales teammate' }, { property: 'og:description', content: 'Less prospecting. More closing. Explore your next sales opportunity.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  errorComponent: () => <p className="route-message">Something went wrong loading this page. Please refresh.</p>,
  notFoundComponent: () => <p className="route-message">Page not found.</p>,
  component: Index,
});

type Modal = 'member' | 'video' | 'admin' | 'dashboard' | 'checkout' | 'terms' | 'privacy' | 'refund' | 'install' | null;
type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
const roleKeys: CopyKey[] = ['insurance', 'sales', 'business', 'financial'];
const roleIcons = [ShieldCheck, TrendingUp, BriefcaseBusiness, BadgeCheck];
const locales = ['zh-TW', 'zh-CN', 'en-US', 'ja-JP', 'ko-KR'];
const agoLabels = ['分鐘前', '分钟前', 'min ago', '分前', '분 전'];
const currency = (amount: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);
const SCRIPT_COPY_ID = -1;
const statusKeys: Record<Exclude<BillingState, 'none'>, CopyKey> = { active: 'stActive', ending: 'stEnding', pastDue: 'stPastDue', ended: 'stEnded' };
const GoogleLogo = () => <svg aria-hidden="true" width="18" height="18" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" /><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" /><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" /><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" /></svg>;

function Index() {
  const [lang, setLang] = useState<Language>(0);
  const [hydrated, setHydrated] = useState(false);
  const [preview, setPreview] = useState(false);
  const [modal, setModal] = useState<Modal>(null);
  const [plan, setPlan] = useState(0);
  const [copied, setCopied] = useState<number | null>(null);
  const [toast, setToast] = useState<{ text: string; ok: boolean } | null>(null);
  const [topic, setTopic] = useState('');
  const [generated, setGenerated] = useState<{ topic: string; seed: number } | null>(null);
  const [aiScript, setAiScript] = useState<ScriptPart[] | null>(null);
  const [templateLoading, setTemplateLoading] = useState(false);
  const [member, setMember] = useState<{ id: string; email: string } | null>(null);
  const [authForm, setAuthForm] = useState({ email: '', password: '' });
  const [authBusy, setAuthBusy] = useState(false);
  const [pending, setPending] = useState<{ email: string; code: string } | null>(null);
  const [previewMember, setPreviewMember] = useState<string | null>(null);
  const [otp, setOtp] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [adminError, setAdminError] = useState<'wrong' | 'locked' | 'setup' | null>(null);
  const [dash, setDash] = useState<AdminDashboard | null>(null);
  const [canceled, setCanceled] = useState<number[]>([]);
  const [cancelAsk, setCancelAsk] = useState(false);
  const [installEvent, setInstallEvent] = useState<InstallEvent | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const scriptTimer = useRef<number | undefined>(undefined);
  const seed = useRef(0);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const queryClient = useQueryClient();
  const tr = (key: CopyKey) => t(key, lang);

  // Everyone gets the teaser pool; the server adds full insights and scripts only for signed-in members.
  const initialPool = Route.useLoaderData();
  const pool = useQuery({ ...poolOptions(lang), ...(lang === 0 ? { initialData: initialPool } : {}), placeholderData: keepPreviousData });
  const fetchMemberLeads = useServerFn(getMemberLeads);
  const fetchPreviewLeads = useServerFn(getPreviewMemberLeads);
  const access = member !== null || previewMember !== null;
  // The member's PayPal subscription, as last confirmed with PayPal by the server.
  const fetchSubscription = useServerFn(getMySubscription);
  const subQuery = useQuery({ queryKey: ['subscription', member?.id], queryFn: () => fetchSubscription(), enabled: member !== null });
  const sub = member ? subQuery.data ?? null : null;
  const billing = billingState(sub);
  const paid = hasPaidAccess(billing);
  const secrets = useQuery({ queryKey: ['member-leads', lang, member?.id ?? previewMember, paid], queryFn: () => member ? fetchMemberLeads({ data: { lang } }) : fetchPreviewLeads({ data: { lang } }), enabled: access, staleTime: Infinity });

  const role = Number(search.role ?? -1);
  const ind = industries.find(key => key === search.ind);
  const q = (search.q ?? '').trim();
  const unlocked = new Map((access ? secrets.data ?? [] : []).map(lead => [lead.id, lead]));
  const matched: LeadView[] = (pool.data ?? [])
    .filter(lead => lead.ind !== null && (role < 0 || industryRoles[lead.ind].includes(role)) && (!ind || lead.ind === ind) && `${lead.title} ${lead.pain} ${industryNames[lead.ind][lang]}`.toLowerCase().includes(q.toLowerCase()))
    .map(lead => ({ ...lead, insight: unlocked.get(lead.id)?.insight ?? null, opener: unlocked.get(lead.id)?.opener ?? null }));
  const all = [...keywordLeads(q, lang), ...matched];
  const visible = all.slice(0, leadCardLimit(access));
  const script = aiScript ?? (generated ? videoScript(generated.topic, lang, generated.seed) : []);
  // Live AI writing runs on the server for signed-in members only.
  const writeScript = useServerFn(generateVideoScript);
  const liveScript = useMutation({
    mutationFn: (value: string) => writeScript({ data: { topic: value, lang } }),
    onSuccess: result => { if (result.error) notify(tr(result.error === 'credits' ? 'aiCredits' : 'aiFail'), false); else setAiScript(result.parts); },
    onError: () => notify(tr('aiFail'), false),
  });
  const openAdmin = useServerFn(openAdminDashboard);
  const adminLogin = useMutation({
    mutationFn: (password: string) => openAdmin({ data: { password } }),
    onSuccess: result => {
      if (result.status !== 'ok') return setAdminError(result.status);
      setDash(result.dashboard); setAdminPass(''); setAdminError(null); setModal('dashboard');
    },
    onError: () => setAdminError('locked'),
  });
  const startSub = useServerFn(startPlanSubscription);
  const confirmSub = useServerFn(confirmPlanSubscription);
  const cancelSub = useServerFn(cancelMySubscription);
  const refreshBilling = () => queryClient.invalidateQueries({ queryKey: ['subscription'] });
  const cancelling = useMutation({
    mutationFn: () => cancelSub(),
    onSuccess: async result => { setCancelAsk(false); await refreshBilling(); notify(tr(result.status === 'ok' ? 'cancelDone' : 'tryLater'), result.status === 'ok'); },
    onError: () => notify(tr('tryLater'), false),
  });
  // PayPal's button asks the server for a subscription to approve; nothing is charged before approval.
  async function createPayPalSubscription() {
    const result = await startSub({ data: { plan } });
    if (result.status === 'ok') return result.id;
    if (result.status === 'exists') await refreshBilling();
    throw new Error(result.status);
  }
  async function subscriptionApproved(id: string) {
    const result = await confirmSub({ data: { id } }).catch(() => ({ status: 'error' as const }));
    await refreshBilling();
    if (result.status === 'error') return notify(tr('payFail'), false);
    notify(tr(result.status === 'ok' ? 'paySuccess' : 'payWaiting'), true); setModal('member');
  }
  const generating = templateLoading || liveScript.isPending;

  useEffect(() => {
    setHydrated(true);
    setPreview(isPreviewHost(window.location.hostname));
    const { data: auth } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== 'INITIAL_SESSION' && event !== 'SIGNED_IN' && event !== 'SIGNED_OUT') return;
      setMember(session?.user.email && session.user.email_confirmed_at ? { id: session.user.id, email: session.user.email } : null);
    });
    const listener = (e: Event) => { e.preventDefault(); setInstallEvent(e as InstallEvent); };
    window.addEventListener('beforeinstallprompt', listener);
    return () => { auth.subscription.unsubscribe(); window.removeEventListener('beforeinstallprompt', listener); window.clearTimeout(toastTimer.current); window.clearTimeout(scriptTimer.current); };
  }, []);
  useEffect(() => { document.documentElement.lang = ['zh-Hant', 'zh-Hans', 'en', 'ja', 'ko'][lang] ?? 'en'; }, [lang]);

  // Filters live in the URL; resetScroll:false keeps the page where the visitor is.
  const setSearch = (patch: { q?: string; role?: string; ind?: string }) => navigate({ to: '.', search: prev => ({ ...prev, ...patch }), replace: true, resetScroll: false });
  function notify(text: string, ok: boolean) {
    setToast({ text, ok });
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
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
  const formReady = () => authForm.email.trim().length > 3 && authForm.password.length >= 6;
  async function signIn() {
    if (!formReady()) return notify(tr('authFail'), false);
    setAuthBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: authForm.email.trim(), password: authForm.password });
    setAuthBusy(false);
    if (error) return notify(tr('authFail'), false);
    setAuthForm({ email: '', password: '' }); setModal(null);
  }
  async function register() {
    if (!formReady()) return notify(tr('authFail'), false);
    setAuthBusy(true);
    const { error } = await supabase.auth.signUp({ email: authForm.email.trim(), password: authForm.password, options: { emailRedirectTo: window.location.origin } });
    setAuthBusy(false);
    if (error) return notify(tr('authFail'), false);
    notify(tr('emailSent'), true);
  }
  function previewCode() {
    if (!preview) return;
    const code = String(100000 + crypto.getRandomValues(new Uint32Array(1))[0]! % 900000);
    setPending({ email: authForm.email.trim() || 'preview@example.com', code }); setOtp('');
  }
  function verifyCode() {
    if (!pending || otp !== pending.code) return notify(tr('codeWrong'), false);
    // This verifies only a simulated preview session. It never confirms an email or enables live AI.
    setPreviewMember(pending.email);
    setPending(null); setOtp(''); setAuthForm({ email: '', password: '' }); setModal(null);
    notify(tr('verified'), true);
  }
  async function googleSignIn() {
    const result = await lovable.auth.signInWithOAuth('google', { redirect_uri: window.location.origin });
    if (result.error) return notify(tr('authFail'), false);
    if (!result.redirected) setModal(null);
  }
  async function signOut() {
    await queryClient.cancelQueries({ queryKey: ['member-leads'] });
    queryClient.removeQueries({ queryKey: ['member-leads'] });
    queryClient.removeQueries({ queryKey: ['subscription'] });
    await supabase.auth.signOut();
    setPreviewMember(null);
    setAiScript(null);
  }
  function confirmPlan() { notify(tr('needMember'), false); setModal('member'); }
  function closeModal() {
    if (modal === 'dashboard') { setDash(null); setCanceled([]); }
    setModal(null); setAdminError(null); setAdminPass(''); setCancelAsk(false);
  }
  const packText = (lead: LeadView) => `${lead.title}\n\n【${tr('pain')}】\n${lead.pain}\n\n【${tr('insight')}】\n${lead.insight ?? ''}\n\n【${tr('opener')}】\n${lead.opener ?? ''}`;
  const scriptText = () => script.map(part => `【${tr(part.key)}】\n${tr('shot')}：${part.shot}\n${part.line}`).join('\n\n');
  const formatDate = (date: Date) => date.toLocaleDateString(locales[lang], { month: 'short', day: 'numeric' });
  const longDate = (value: string | Date) => new Date(value).toLocaleDateString(locales[lang], { year: 'numeric', month: 'short', day: 'numeric' });
  const period = (i: number) => tr(isAnnual(i) ? 'year' : 'month');
  const modalTitle = modal === 'member' ? tr('login') : modal === 'video' ? tr('studio') : modal === 'admin' ? tr('admin') : modal === 'dashboard' ? `👑 ${tr('dashboard')}` : modal === 'checkout' ? tr('checkout') : modal === 'install' ? tr('install') : modal ? tr(modal) : '';
  const modalNote = modal === 'member' ? tr('memberSub') : modal === 'dashboard' ? tr('demoNotice') : modal === 'checkout' ? tr('checkoutSub') : modal === 'video' ? tr(member ? 'liveAi' : 'template') : modal === 'terms' || modal === 'privacy' || modal === 'refund' ? tr('legalDraft') : '';
  const mrr = dash ? prices.reduce((sum, price, i) => sum + monthlyRevenue(price, dash.subscribers[i] ?? 0, isAnnual(i)), 0) : 0;

  const leadCard = (lead: LeadView) => {
    const open = access && lead.insight !== null && lead.opener !== null;
    return <article className={open ? 'lead-card' : 'lead-card locked'} key={lead.id} data-testid={`lead-${lead.id}`}>
      <div className="card-inner">
        <div className="lead-top">
          <span className="intent-badge"><Flame size={13} fill="currentColor" />{tr('intent')} <b>{lead.score}<span>/100</span></b></span>
          <span className="category-badge category-kw">{lead.tag ?? (lead.ind ? industryNames[lead.ind][lang] : '')}</span>
        </div>
        <h3>{lead.title}</h3>
        <div className="source-meta"><MapPin size={11} /><span className="source-tag">{tr('source')}：{lead.source}</span><span className="meta-dot">·</span><span>{lead.minutes} {agoLabels[lang]}</span><span className="source-demo">{tr('sample')}</span></div>
        <div className="pain-box"><span className="box-label"><Target size={13} />{tr('pain')}</span><p>{lead.pain}</p></div>
        {open ? <>
          <div className="insight-box"><span className="box-label"><Lightbulb size={14} />{tr('insight')}</span><p>{lead.insight}</p></div>
          <div className="opener-box"><span className="box-label"><MessageCircle size={13} />{tr('opener')}</span><p>“{lead.opener}”</p></div>
          <div className="card-actions">
            <button type="button" className="pack-button" onClick={() => copyText(packText(lead), lead.id + 0.5)}>{tr('pack')}</button>
            <button type="button" className={copied === lead.id ? 'copy-button is-copied' : 'copy-button'} onClick={() => copyText(lead.opener ?? '', lead.id)}>{copied === lead.id ? <Check size={13} /> : <Copy size={13} />} {tr(copied === lead.id ? 'copied' : 'clone')}</button>
          </div>
        </> : <div className="gated">
          <div aria-hidden="true" inert>
            <div className="insight-box"><span className="box-label"><Lightbulb size={14} />{tr('insight')}</span><p>{lead.hint}<span className="blur-text">{tr('filler')}</span></p></div>
            <div className="opener-box"><span className="box-label"><MessageCircle size={13} />{tr('opener')}</span><p className="blur-text">“{tr('filler')}{tr('filler')}”</p></div>
          </div>
          <div className="gate-overlay">
            <span className="lock-icon"><LockKeyhole size={19} /></span>
            <p>{tr(access ? 'unlock' : 'guestLock')}</p>
            {access
              ? <a className="unlock-button" href="#pricing">{tr('unlockCta')}<ArrowRight size={14} /></a>
              : <button type="button" className="unlock-button" disabled={!hydrated} onClick={() => setModal('member')}>{tr('guestCta')}<ArrowRight size={14} /></button>}
          </div>
        </div>}
      </div>
    </article>;
  };

  const priceBlock = (i: number) => <div className="plan-price">
    <small>{tr('original')} <del>{usd(originalPrices[i] ?? 0)}</del></small>
    <span className="early-tag">{tr('early')}</span><strong>{usd(prices[i] ?? 0)}</strong><span>USD {period(i)}</span>
  </div>;
  const planCard = (i: number) => <article className={`price-card ${i === 6 ? 'popular' : ''}`} key={i} data-testid={`plan-${i}`}>
    {i === 6 && <div className="popular-ribbon"><Sparkles size={13} />{tr('popular')}</div>}
    <span className="plan-level">PLAN {i + 1} / {tr(isAnnual(i) ? 'annual' : 'monthly')}</span>
    <h4>{planNames[i]}</h4>
    <p className="plan-desc">{tr('recommended')}</p>
    {priceBlock(i)}
    <button type="button" className={i === 6 ? 'button-gold' : 'button-outline'} onClick={() => { setPlan(i); setModal('checkout'); }}>{tr('choose')}<ArrowRight size={14} /></button>
    <div className="plan-features">{planFeatures(i, lang).map(feature => <span key={feature}><Check size={14} />{feature}</span>)}</div>
  </article>;

  return <div className="app-shell">
    <header className="site-header"><div className="header-inner">
      <a className="brand" href="#top" aria-label="AI LeadGen · AI 獲客神隊友"><img className="header-logo" src={logoAsset.url} alt="AI 獲客神隊友 logo" width={153} height={153} fetchPriority="high" /><span className="brand-text"><strong className="brand-name">AI LeadGen</strong><strong className="brand-name">{lang === 1 ? 'AI 获客神队友' : 'AI 獲客神隊友'}</strong></span></a>
      <nav className="desktop-nav" aria-label={tr('radar')}><a href="#buyers">{tr('radar')}</a><button type="button" onClick={() => setModal('video')}>{tr('video')}</button><a href="#pricing">{tr('pricing')}</a></nav>
      <div className="header-actions">
        <DropdownMenu><DropdownMenuTrigger className="language-button" aria-label="Language"><Globe2 size={16} /><span>{languages[lang]}</span><ChevronDown size={12} /></DropdownMenuTrigger><DropdownMenuContent align="end">{languages.map((label, i) => <DropdownMenuItem key={label} onClick={() => { setLang(i as Language); setCopied(null); }}>{label}{lang === i && <Check size={14} />}</DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>
        <button type="button" className="install-button" aria-label={tr('install')} onClick={install}><Download size={15} /><span>{tr('install')}</span></button>
        <button type="button" className="login-button" aria-label={tr(access ? 'account' : 'login')} disabled={!hydrated} onClick={() => setModal('member')}>{access ? <CircleCheck size={15} /> : <Users size={15} />}<span>{tr(access ? 'account' : 'login')}</span></button>
      </div>
    </div></header>
    {sub && sub.nextBillingAt && renewalNoticeDue(sub) && <div className="renew-bar" role="status" data-testid="renew-bar"><BellRing size={15} /><span>{tr('renewSoon').replace('{p}', planNames[sub.plan] ?? '').replace('{d}', longDate(sub.nextBillingAt)).replace('{a}', usd(prices[sub.plan] ?? 0))}</span><button type="button" onClick={() => setModal('member')}>{tr('manage')}</button></div>}
    <main id="top">
      <section className="hero"><div className="hero-grid" /><div className="hero-content"><div className="hero-eyebrow"><span className="status-dot" /><span>{tr('eyebrow')}</span><ArrowUpRight size={13} /></div><h1>{tr('headline1')}<br />{tr('headline2')}<span className="gold-line">{tr('headline3')}</span></h1><p className="hero-intro">{tr('intro')}</p><div className="hero-ctas"><a className="button-gold" href="#buyers"><Zap size={17} fill="currentColor" />{tr('cta')}<ArrowRight size={17} /></a><a className="button-outline" href="#pricing">{tr('cta2')}<ArrowUpRight size={16} /></a></div><div className="hero-benefits">{(['noCard', 'five', 'market'] as CopyKey[]).map(key => <span key={key}><CircleCheck size={13} />{tr(key)}</span>)}</div></div>
        <div className="floating-signal signal-left"><Target size={19} /><span>{tr('intent')}<strong>94<span>/100</span><TrendingUp size={16} /></strong><small>{tr('intent')}</small></span></div><div className="floating-signal signal-right"><ShieldCheck size={21} /><span>{tr('five')}<small>{tr('market')}</small></span><span className="signal-check"><Check size={13} /></span></div>
      </section>
      <div className="live-wrap"><div className="live-bar"><div className="live-status"><span className="status-dot" />{tr('live')}<span className="live-label">{tr('sample')}</span></div><span className="live-stat">{tr('todayCount')} <b>1,420</b> {lang < 2 ? tr('buyers') : ''}</span><AudioLines size={19} /></div></div>
      <div className="trust-row" role="group" aria-label={tr('trusted')}><span className="trust-label">{tr('trusted')}</span>{roleKeys.map((key, i) => { const Icon = roleIcons[i] ?? ShieldCheck; return <button type="button" key={key} className={role === i ? 'selected' : ''} aria-pressed={role === i} disabled={!hydrated} onClick={() => setSearch({ role: role === i ? '-1' : String(i) })}><Icon />{tr(key)}</button>; })}</div>

      <section className="buyers-section section-container" id="buyers">
        <div className="section-heading"><div><div className="section-kicker"><span /> {tr('radar')}</div><h2>{tr('daily')}<span className="count-badge" data-testid="lead-count">{all.length}</span></h2><p>{tr('dailySub')}</p></div><div className="update-pill"><span className="status-dot" />{tr('updated')}<span>·</span>{tr('sample')}</div></div>
        <div className="filter-row">
          <div className="filter-tabs"><button type="button" className={ind ? '' : 'selected'} onClick={() => setSearch({ ind: '' })}><Globe2 size={14} /> {tr('all')}</button>{industries.map(key => <button type="button" className={ind === key ? 'selected' : ''} key={key} onClick={() => setSearch({ ind: key })}>{industryNames[key as Industry][lang]}</button>)}</div>
          <label className="search-field"><Search size={16} /><input aria-label={tr('search')} placeholder={tr('search')} value={search.q ?? ''} maxLength={40} onChange={e => setSearch({ q: e.target.value })} /></label>
        </div>
        {q && <div className="keyword-banner" role="status"><Sparkles size={15} />{tr('found').replace('{q}', q)}<small>{tr('sample')}</small></div>}
        <div className="lead-grid">{visible.map(leadCard)}</div>
        {!access && all.length > visible.length && <button type="button" className="more-leads" disabled={!hydrated} onClick={() => setModal('member')}><LockKeyhole size={15} />{tr('moreLeads').replace('{n}', String(all.length - visible.length))}<ArrowRight size={15} /></button>}
        <div className="grid-footnote"><span>{tr('view')} {visible.length} / {all.length} {tr('count')}</span><span><ShieldCheck size={13} />{tr('sample')} · {tr('five')}</span></div>
      </section>

      <section className="video-banner section-container" id="video"><div className="video-illustration"><div className="video-frame"><span className="video-timer">00:30</span><Play size={26} fill="currentColor" /><div className="video-lines"><i /><i /><i /></div></div><span className="video-spark"><Sparkles size={18} /></span></div><div className="video-copy"><div className="section-kicker">{tr('studio')}</div><h2>{tr('videoTitle')}</h2><p>{tr('videoSub')}</p></div><button type="button" className="button-outline" onClick={() => setModal('video')}>{tr('generator')}<ArrowRight size={16} /></button></section>

      <section className="pricing-section section-container" id="pricing">
        <div className="pricing-heading"><div className="section-kicker">{tr('eyebrow')}</div><h2>{tr('priceTitle')}</h2><p>{tr('priceSub')}</p></div>
        <div className="plan-group"><h3 className="plan-group-title">{tr('monthly')}</h3><div className="pricing-grid cols-3">{[0, 1, 2, 3, 4, 5].map(planCard)}</div></div>
        <div className="plan-group"><h3 className="plan-group-title">{tr('annual')}<span>{featureText.discount[lang]}</span></h3><div className="pricing-grid cols-2">{[6, 7].map(planCard)}</div></div>
        <div className="billing-legal"><ShieldCheck size={18} /><div><p>{tr('billing')}</p>{PAYPAL_TEST_MODE && <small>{tr('testNotice')}</small>}</div></div>
      </section>
    </main>
    <footer className="site-footer"><div className="footer-top section-container"><div className="brand"><span className="brand-text"><strong className="brand-name">AI LeadGen</strong><small>{tr('footer')}</small></span></div><div className="footer-links">{(['terms', 'privacy', 'refund'] as const).map(key => <button type="button" key={key} onClick={() => setModal(key)}>{tr(key)}</button>)}</div></div><div className="footer-bottom section-container"><span>© 2026 AI LeadGen（JUI-KUANG CHU）</span><span><span className="status-dot" />{tr('sample')} · USD<button type="button" className="admin-lock" aria-label="Admin" disabled={!hydrated} onClick={() => setModal('admin')}><LockKeyhole size={11} /></button></span></div></footer>

    <Dialog open={modal !== null} onOpenChange={open => { if (!open) closeModal(); }}>
      <DialogContent closeLabel={tr('close')} onInteractOutside={e => { if (modal === 'checkout') e.preventDefault(); }} className={`app-dialog ${modal === 'dashboard' ? 'dashboard-dialog' : ''}`}>
        <DialogTitle className="dialog-title">{modalTitle}</DialogTitle>
        <DialogDescription>{modalNote}</DialogDescription>
        {modal === 'member' && (access
          ? <div className="member-card"><span className="lock-icon"><MailCheck size={21} /></span><strong>{member?.email ?? previewMember}</strong><span className="verified-badge"><CircleCheck size={13} />{tr(member ? 'verifiedMember' : 'previewMember')}</span>
            {member && <div className="sub-panel" data-testid="subscription">
              <h4 className="dashboard-heading">{tr('mySub')}</h4>
              {subQuery.isPending ? <LoaderCircle className="spin" size={16} /> : !sub || billing === 'none' ? <p>{tr('noSub')}</p> : <>
                <strong>{planNames[sub.plan]} · {usd(prices[sub.plan] ?? 0)} USD {period(sub.plan)}</strong>
                <span className={`sub-status is-${billing}`}>{tr(statusKeys[billing])}</span>
                {billing === 'active' && sub.nextBillingAt && <div className="dates"><span>{tr('nextCharge')} {longDate(sub.nextBillingAt)}</span><span><BellRing size={12} />{tr('remindOn')} {longDate(reminderDate(new Date(sub.nextBillingAt)))}</span></div>}
                {billing === 'ending' && sub.paidThrough && <p>{tr('accessUntil').replace('{d}', longDate(sub.paidThrough))}</p>}
                {billing === 'pastDue' && <p>{tr('pastDueHelp')}</p>}
                {(billing === 'active' || billing === 'pastDue') && (cancelAsk
                  ? <button type="button" className="button-danger" disabled={cancelling.isPending} onClick={() => cancelling.mutate()}>{cancelling.isPending && <LoaderCircle className="spin" size={14} />}{tr('confirmCancel')}</button>
                  : <button type="button" className="button-outline" onClick={() => setCancelAsk(true)}>{tr('cancelShort')}</button>)}
              </>}
              {PAYPAL_TEST_MODE && <small>{tr('testNotice')}</small>}
            </div>}
            <button type="button" className="button-outline" onClick={signOut}>{tr('signOut')}</button></div>
          : pending
            ? <form className="member-box" onSubmit={e => { e.preventDefault(); verifyCode(); }}>
              <div className="code-banner" role="status" data-testid="code-banner"><MailCheck size={18} /><span>{tr('codeBanner')} <b>{pending.code}</b></span></div>
              <label className="input-label" htmlFor="otp">{tr('codeLabel')}</label>
              <input id="otp" className="dialog-input otp-input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="••••••" value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, ''))} />
              <div><button className="button-gold" type="submit" disabled={authBusy}>{tr('verify')}</button><button className="button-outline" type="button" disabled={authBusy} onClick={previewCode}>{tr('resend')}</button></div>
            </form>
            : <form className="member-box" onSubmit={e => { e.preventDefault(); void signIn(); }}>
              <input className="dialog-input" type="email" aria-label={tr('email')} placeholder={tr('email')} autoComplete="email" value={authForm.email} onChange={e => setAuthForm(form => ({ ...form, email: e.target.value }))} />
              <input className="dialog-input" type="password" aria-label={tr('password')} placeholder={tr('password')} autoComplete="current-password" value={authForm.password} onChange={e => setAuthForm(form => ({ ...form, password: e.target.value }))} />
              <div><button className="button-gold" type="submit" disabled={authBusy}>{tr('signIn')}</button><button className="button-outline" type="button" disabled={authBusy} onClick={() => void register()}>{authBusy && <LoaderCircle className="spin" size={14} />}{tr('signUp')}</button></div>
              {preview && <button type="button" className="preview-verify-button" onClick={previewCode}>{tr('previewVerify')}</button>}
              <span className="auth-divider">{tr('or')}</span>
              <button type="button" className="google-button" onClick={() => void googleSignIn()}><GoogleLogo />{tr('google')}</button>
            </form>)}
        {modal === 'admin' && <form onSubmit={e => { e.preventDefault(); if (adminPass) adminLogin.mutate(adminPass); }}>
          <div className="demo-lock"><KeyRound size={27} /></div>
          <label className="input-label" htmlFor="admin-pass">{tr('adminPass')}</label>
          <input id="admin-pass" className="dialog-input" type="password" autoComplete="off" value={adminPass} onChange={e => { setAdminPass(e.target.value); setAdminError(null); }} />
          {adminError && <p className="form-error" role="alert">{tr(adminError === 'wrong' ? 'adminWrong' : adminError === 'setup' ? 'adminSetup' : 'adminLocked')}</p>}
          <button className="button-gold dialog-submit" type="submit" disabled={adminLogin.isPending}>{adminLogin.isPending && <LoaderCircle className="spin" size={15} />}{tr('adminEnter')}<ArrowRight size={16} /></button>
        </form>}
        {modal === 'checkout' && <div className="checkout" data-testid="checkout">
          <div className="checkout-plan"><span className="plan-level">PLAN {plan + 1} / {tr(isAnnual(plan) ? 'annual' : 'monthly')}</span><h3>{planNames[plan]}</h3>{priceBlock(plan)}</div>
          <h4 className="dashboard-heading">{tr('includes')}</h4>
          <div className="plan-features checkout-features">{planFeatures(plan, lang).map(feature => <span key={feature}><Check size={14} />{feature}</span>)}</div>
          <h4 className="dashboard-heading">{tr('rules')}</h4>
          <p className="checkout-rules">{tr('billing')}</p>
          {!member
            ? <button type="button" className="button-gold dialog-submit" onClick={confirmPlan}>{tr('confirmPay')} · {usd(prices[plan] ?? 0)} USD {period(plan)}</button>
            : subQuery.isPending ? <p className="paypal-loading" role="status"><LoaderCircle className="spin" size={15} />{tr('payLoading')}</p>
              : canSubscribe(billing)
                ? <><p className="checkout-total">{tr('confirmPay')} · <b>{usd(prices[plan] ?? 0)} USD {period(plan)}</b></p><PayPalSubscribeButton key={plan} create={createPayPalSubscription} onApproved={subscriptionApproved} onStopped={() => notify(tr('payFail'), false)} loadingLabel={tr('payLoading')} /></>
                : <div className="sub-note" role="status"><p>{tr('alreadySub')}</p><button type="button" className="button-outline" onClick={() => setModal('member')}>{tr('manage')}</button></div>}
          {PAYPAL_TEST_MODE && <p className="dialog-bottom"><ShieldCheck size={13} />{tr('testNotice')}</p>}
        </div>}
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
            ? <p className="member-row"><CircleCheck size={14} />{member.email}<button type="button" onClick={signOut}>{tr('signOut')}</button></p>
            : <div className="member-box"><strong><Sparkles size={14} />{tr('memberTitle')}</strong><small>{tr('memberHint')}</small><button type="button" className="button-outline" onClick={() => setModal('member')}>{tr('login')}<ArrowRight size={14} /></button></div>}
        </div>}
        {modal === 'dashboard' && dash && <div data-testid="dashboard">
          <div className="finance-stats"><div><span>MRR · USD</span><strong>{currency(mrr)}</strong></div><div><span>ARR · USD</span><strong>{currency(mrr * 12)}</strong></div><div><span>{tr('active')}</span><strong>{dash.subscribers.reduce((a, b) => a + b, 0)}</strong></div></div>
          <h3 className="dashboard-heading">{tr('revenue')}</h3>
          <div className="finance-table"><table><thead><tr><th>{tr('pricing')}</th><th>USD</th><th>{tr('subscribers')}</th><th>MRR · USD</th><th>ARR · USD</th></tr></thead><tbody>{prices.map((price, i) => { const monthly = monthlyRevenue(price, dash.subscribers[i] ?? 0, isAnnual(i)); return <tr key={i}><td>{planNames[i]} <small>{tr(isAnnual(i) ? 'annual' : 'monthly')}</small></td><td>{usd(price)}</td><td>{dash.subscribers[i]}</td><td>{currency(monthly)}</td><td>{currency(monthly * 12)}</td></tr>; })}</tbody></table></div>
          <h3 className="dashboard-heading">{tr('reminders')}</h3>
          <ul className="reminder-list">{dash.members.map((person, i) => { const charge = new Date(Date.now() + person.days * 86_400_000); const off = canceled.includes(i); return <li key={person.name}>
            <div><strong>{person.name}</strong><small>{planNames[person.plan]} · {tr(isAnnual(person.plan) ? 'annual' : 'monthly')} · {usd(prices[person.plan] ?? 0)}</small></div>
            <div className="dates"><span>{tr('nextCharge')} {formatDate(charge)}</span><span><BellRing size={12} />{tr('remindOn')} {formatDate(reminderDate(charge))}</span></div>
            <button type="button" disabled={off} onClick={() => setCanceled(list => [...list, i])}>{tr(off ? 'canceledShort' : 'cancelShort')}</button>
          </li>; })}</ul>
          {canceled.length > 0 && <p className="success-message" role="status">{tr('canceled')}</p>}
          <div className="cron-row"><span><Zap size={16} />{tr('cron')}</span><span>{tr('notLive')}</span></div>
        </div>}
        {modal === 'install' && <p className="legal-text">{tr('installHelp')}</p>}
        {modal === 'terms' && <p className="legal-text">{tr('termsBody')}</p>}
        {modal === 'privacy' && <p className="legal-text">{tr('privacyBody')}</p>}
        {modal === 'refund' && <div className="legal-text"><p>{tr('billing')}</p>{PAYPAL_TEST_MODE && <p>{tr('testNotice')}</p>}</div>}
      </DialogContent>
    </Dialog>
    {toast && <div className={toast.ok ? 'toast' : 'toast is-error'} role="status">{toast.ok && <CircleCheck size={17} />}{toast.text}</div>}
  </div>;
}
