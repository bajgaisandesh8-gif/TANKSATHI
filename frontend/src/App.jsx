import { useEffect, useMemo, useState } from 'react';
import { HashRouter, Link, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Activity, CalendarDays, CheckCircle2, ChevronRight, Droplets, LogOut, MapPin, Menu, ShieldCheck, UserRound, Wallet, Wrench, X } from 'lucide-react';
import { isSupabaseConfigured, supabase, supabaseConfigError } from './lib/supabase.js';

const BRAND = 'TankSathi';

function CookieNotice() {
  const [visible, setVisible] = useState(false);
  useEffect(() => { setVisible(localStorage.getItem('tanksathi-storage-notice') !== 'dismissed'); }, []);
  if (!visible) return null;
  return <aside role="dialog" aria-label="Essential storage notice" className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-4 shadow-2xl sm:flex sm:items-center sm:justify-between sm:gap-5">
    <div><p className="font-semibold text-slate-900">Essential storage notice</p><p className="mt-1 text-sm text-slate-600">TankSathi uses browser storage to keep your sign-in session working. No advertising or analytics trackers are enabled in this build.</p><a className="mt-1 inline-block text-xs font-semibold text-teal-700 underline" href={import.meta.env.BASE_URL + "privacy.html"}>Privacy policy</a></div>
    <button type="button" onClick={() => { localStorage.setItem('tanksathi-storage-notice','dismissed'); setVisible(false); }} className="mt-3 min-h-10 shrink-0 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white sm:mt-0">Got it</button>
  </aside>;
}
const money = (value) => value == null ? 'Quotation' : new Intl.NumberFormat('en-NP', { style: 'currency', currency: 'NPR', maximumFractionDigits: 0 }).format(Number(value));
const dateText = (value) => value ? new Date(value).toLocaleDateString('en-NP', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';

function App() {
  return <HashRouter><AppShell /></HashRouter>;
}

function AppShell() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const refreshProfile = async (user) => {
    if (!user || !supabase) { setProfile(null); return; }
    const { data } = await supabase.from('profiles').select('id,full_name,email,role,account_status,provider_verification_status').eq('id', user.id).maybeSingle();
    setProfile(data || null);
  };

  useEffect(() => {
    let alive = true;
    if (!supabase) { setLoading(false); return; }
    supabase.auth.getSession().then(async ({ data }) => {
      if (!alive) return;
      setSession(data.session);
      await refreshProfile(data.session?.user);
      if (alive) setLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      queueMicrotask(() => refreshProfile(next?.user));
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, []);

  useEffect(() => setMobileOpen(false), [location.pathname]);

  const signOut = async () => { if (supabase) await supabase.auth.signOut(); setSession(null); setProfile(null); };

  if (loading) return <div className="min-h-screen grid place-items-center text-slate-600"><div className="text-center"><Droplets className="mx-auto mb-3 text-teal-600" size={34}/><p>Loading TankSathi…</p></div></div>;

  const role = profile?.role;
  const nav = [
    ['Home', '/'], ['Services', '/services'],
    ...(role === 'customer' ? [['My bookings', '/bookings']] : []),
    ...(role === 'provider' ? [['Provider workspace', '/provider']] : []),
    ...(role === 'admin' ? [['Admin', '/admin']] : []),
  ];

  return <div className="min-h-screen bg-slate-50 text-slate-900">\n    <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:font-bold focus:text-teal-800 focus:shadow-lg">Skip to main content</a>
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl tracking-tight text-slate-900"><span className="grid h-9 w-9 place-items-center rounded-xl bg-teal-700 text-white"><Droplets size={21}/></span>Tank<span className="text-teal-700">Sathi</span></Link>
        <nav className="hidden items-center gap-6 md:flex">{nav.map(([label, href]) => <Link key={href} to={href} className="text-sm font-medium text-slate-600 hover:text-teal-700">{label}</Link>)}</nav>
        <div className="hidden items-center gap-3 md:flex">{session ? <><span className="text-sm text-slate-500">{profile?.full_name || session.user.email}</span><button onClick={signOut} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold hover:bg-slate-50"><LogOut size={15}/> Sign out</button></> : <><Link to="/login" className="text-sm font-semibold text-slate-700">Log in</Link><Link to="/register" className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800">Get started</Link></>}</div>
        <button type="button" aria-label="Toggle navigation" aria-expanded={mobileOpen} aria-controls="mobile-navigation" className="md:hidden" onClick={() => setMobileOpen(v => !v)}>{mobileOpen ? <X/> : <Menu/>}</button>
      </div>
      {mobileOpen && <div id="mobile-navigation" className="border-t border-slate-100 px-4 py-3 md:hidden"><div className="flex flex-col gap-3">{nav.map(([label, href]) => <Link key={href} to={href} className="py-1 text-sm font-medium">{label}</Link>)}{session ? <button onClick={signOut} className="text-left text-sm">Sign out</button> : <Link to="/login">Log in</Link>}</div></div>}
    </header>
    {!isSupabaseConfigured && <div className="mx-auto mt-4 max-w-7xl px-4"><div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"><strong>Setup required:</strong> {supabaseConfigError}. Public pages work, but account and booking features need the VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY build variables in GitHub Actions.</div></div>}
    <main id="main-content" tabIndex="-1" className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Routes>
        <Route path="/" element={<HomePage/>}/>
        <Route path="/about" element={<AboutPage/>}/>
        <Route path="/services" element={<ServicesPage/>}/>
        <Route path="/service/:slug" element={<ServicePage/>}/>
        <Route path="/login" element={session ? <Navigate to={role === 'provider' ? '/provider' : role === 'admin' ? '/admin' : '/bookings'} replace/> : <AuthPage mode="login"/>}/>
        <Route path="/register" element={session ? <Navigate to="/" replace/> : <AuthPage mode="register"/>}/>
        <Route path="/book/:serviceId" element={<Protected session={session}><BookingPage/></Protected>}/>
        <Route path="/bookings" element={<Protected session={session}><BookingsPage/></Protected>}/>
        <Route path="/payment/demo" element={<Protected session={session}><DemoPaymentPage/></Protected>}/>
        <Route path="/provider" element={<Protected session={session} profile={profile} role="provider"><ProviderPage profile={profile}/></Protected>}/>
        <Route path="/admin" element={<Protected session={session} profile={profile} role="admin"><AdminPage/></Protected>}/>
        <Route path="*" element={<NotFound/>}/>
      </Routes>
    </main>
    <footer className="border-t border-slate-200 bg-white"><div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6"><span>© {new Date().getFullYear()} TankSathi · Biratnagar, Nepal</span><span>Reliable home maintenance, made simpler.</span><nav className="flex gap-4"><a className="hover:text-teal-700" href={import.meta.env.BASE_URL + "privacy.html"}>Privacy</a><a className="hover:text-teal-700" href={import.meta.env.BASE_URL + "terms.html"}>Terms</a></nav></div></footer>
    <CookieNotice />
  </div>;
}

function Protected({ session, profile, role, children }) {
  if (!session) return <Navigate to="/login" replace/>;
  if (!profile) return <Loading/>;
  if (profile.account_status !== 'active') return <Empty title="Account unavailable" detail="Your account is not active. Contact TankSathi support."/>;
  if (role && profile.role !== role) return <Navigate to={profile.role === 'admin' ? '/admin' : profile.role === 'provider' ? '/provider' : '/bookings'} replace/>;
  return children;
}

function HomePage() {
  return <div className="space-y-16">
    <section className="relative isolate overflow-hidden rounded-[2rem] bg-[#071b2b] px-6 py-16 text-white shadow-2xl shadow-slate-900/10 sm:px-12 sm:py-24 lg:px-16">
      <div className="absolute -right-24 -top-28 -z-10 h-96 w-96 rounded-full bg-teal-400/20 blur-3xl"/>
      <div className="absolute -bottom-40 right-1/3 -z-10 h-80 w-80 rounded-full bg-cyan-500/10 blur-3xl"/>
      <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_.85fr]">
        <div className="max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-teal-200/20 bg-teal-200/10 px-4 py-2 text-xs font-bold uppercase tracking-[.18em] text-teal-200"><ShieldCheck size={15}/> Local maintenance, made dependable</div>
          <h1 className="text-4xl font-bold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">A cleaner tank.<span className="block text-teal-300">A healthier home.</span></h1>
          <p className="mt-7 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">Book water tank cleaning and septic maintenance from one simple place. Find available local providers, request a visit and follow your booking status.</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link to="/services" className="inline-flex items-center gap-2 rounded-xl bg-teal-300 px-6 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-teal-950/20 transition hover:-translate-y-0.5 hover:bg-teal-200">Explore services <ChevronRight size={18}/></Link>
            <Link to="/about" className="rounded-xl border border-white/20 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/10">How TankSathi works</Link>
          </div>
          <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-300"><span className="inline-flex items-center gap-2"><CheckCircle2 size={16} className="text-teal-300"/> Provider approval process</span><span className="inline-flex items-center gap-2"><MapPin size={16} className="text-teal-300"/> Biratnagar-first service</span></div>
        </div>
        <div className="relative mx-auto w-full max-w-md">
          <div className="rounded-[2rem] border border-white/10 bg-white/[.06] p-5 shadow-2xl backdrop-blur">
            <div className="flex items-center justify-between border-b border-white/10 pb-5"><div><p className="text-xs font-semibold uppercase tracking-[.16em] text-teal-200">TankSathi</p><p className="mt-1 text-lg font-bold">Maintenance, simplified</p></div><span className="grid h-12 w-12 place-items-center rounded-2xl bg-teal-300 text-slate-950"><Droplets size={25}/></span></div>
            <div className="space-y-3 py-5">
              <div className="flex items-center gap-4 rounded-2xl bg-white p-4 text-slate-900"><span className="grid h-12 w-12 place-items-center rounded-xl bg-cyan-50 text-cyan-700"><Droplets size={23}/></span><div className="min-w-0 flex-1"><p className="font-bold">Water tank cleaning</p><p className="mt-1 text-xs text-slate-500">Find a provider for your home or business</p></div><ChevronRight size={18} className="text-slate-400"/></div>
              <div className="flex items-center gap-4 rounded-2xl bg-white p-4 text-slate-900"><span className="grid h-12 w-12 place-items-center rounded-xl bg-amber-50 text-amber-700"><Wrench size={23}/></span><div className="min-w-0 flex-1"><p className="font-bold">Septic tank maintenance</p><p className="mt-1 text-xs text-slate-500">Request service and coordinate a visit</p></div><ChevronRight size={18} className="text-slate-400"/></div>
            </div>
            <div className="rounded-2xl border border-teal-200/20 bg-teal-200/10 p-4"><div className="flex items-center gap-2 text-sm font-bold text-teal-100"><Activity size={16}/> Booking journey</div><div className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px] font-semibold text-slate-300"><span className="rounded-lg bg-white/10 px-2 py-3">Choose</span><span className="rounded-lg bg-white/10 px-2 py-3">Request</span><span className="rounded-lg bg-white/10 px-2 py-3">Track</span></div></div>
          </div>
          <div className="absolute -bottom-5 -left-5 -z-10 h-28 w-28 rounded-full border border-teal-300/20"/>
        </div>
      </div>
    </section>
    <section>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-extrabold uppercase tracking-[.18em] text-teal-700">What you can book</p><h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Essential services. One platform.</h2></div><Link to="/services" className="inline-flex items-center gap-1 text-sm font-bold text-teal-800 hover:text-teal-600">Browse all services <ChevronRight size={17}/></Link></div>
      <div className="grid gap-5 md:grid-cols-2">
        <article className="group rounded-3xl border border-slate-200 bg-white p-7 transition duration-200 hover:-translate-y-1 hover:border-teal-200 hover:shadow-xl hover:shadow-slate-900/5"><span className="grid h-14 w-14 place-items-center rounded-2xl bg-cyan-50 text-cyan-800"><Droplets size={27}/></span><h3 className="mt-6 text-xl font-bold">Water tank cleaning</h3><p className="mt-3 max-w-lg text-sm leading-7 text-slate-600">Arrange cleaning for household and commercial water tanks with providers listed on TankSathi.</p><Link to="/services" className="mt-6 inline-flex items-center gap-2 text-sm font-extrabold text-teal-800">Find a service <ChevronRight size={17} className="transition group-hover:translate-x-1"/></Link></article>
        <article className="group rounded-3xl border border-slate-200 bg-white p-7 transition duration-200 hover:-translate-y-1 hover:border-teal-200 hover:shadow-xl hover:shadow-slate-900/5"><span className="grid h-14 w-14 place-items-center rounded-2xl bg-amber-50 text-amber-800"><Wrench size={27}/></span><h3 className="mt-6 text-xl font-bold">Septic tank maintenance</h3><p className="mt-3 max-w-lg text-sm leading-7 text-slate-600">Request maintenance from available local providers and keep the booking details in one place.</p><Link to="/services" className="mt-6 inline-flex items-center gap-2 text-sm font-extrabold text-teal-800">Find a service <ChevronRight size={17} className="transition group-hover:translate-x-1"/></Link></article>
      </div>
    </section>
    <section className="rounded-3xl bg-slate-100 px-6 py-10 sm:px-10"><div className="max-w-2xl"><p className="text-xs font-extrabold uppercase tracking-[.18em] text-teal-800">Simple by design</p><h2 className="mt-2 text-3xl font-bold tracking-tight">From request to completion.</h2><p className="mt-3 leading-7 text-slate-600">A clear process helps customers and providers stay aligned at every stage.</p></div><div className="mt-8 grid gap-4 md:grid-cols-3">{[['01','Choose','Select the service and review available provider listings.'],['02','Request','Add your location, preferred date and time slot.'],['03','Follow up','Track status updates from your booking dashboard.']].map(([n,title,description])=><article key={n} className="rounded-2xl border border-slate-200 bg-white p-6"><span className="font-mono text-xs font-bold tracking-widest text-teal-700">{n}</span><h3 className="mt-3 text-lg font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{description}</p></article>)}</div></section>
    <section className="flex flex-col items-start justify-between gap-5 rounded-3xl bg-teal-800 px-7 py-9 text-white sm:flex-row sm:items-center sm:px-10"><div><h2 className="text-2xl font-bold">Ready to arrange your next service?</h2><p className="mt-2 text-sm text-teal-100">Browse currently listed services and choose what you need.</p></div><Link to="/services" className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-teal-900 transition hover:bg-teal-50">Browse services <ChevronRight size={17}/></Link></section>
  </div>;
}
function AboutPage(){return <section className="mx-auto max-w-3xl rounded-2xl bg-white p-8 shadow-sm"><h1 className="text-3xl font-bold">About TankSathi</h1><p className="mt-4 leading-7 text-slate-600">TankSathi connects households and businesses in Biratnagar with service providers for water tank cleaning and septic tank maintenance. Customers can request appointments and track progress while providers manage their assigned work.</p><p className="mt-3 text-sm text-slate-500">Provider accounts require administrator approval before services can be listed.</p></section>}

function AuthPage({mode}) {
  const [name,setName]=useState(''); const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [role,setRole]=useState('customer'); const [busy,setBusy]=useState(false); const [error,setError]=useState(''); const [notice,setNotice]=useState('');
  const navigate=useNavigate();
  const submit=async(e)=>{e.preventDefault();setError('');setNotice('');if(!supabase){setError('Supabase is not configured.');return;}setBusy(true);try{if(mode==='register'){const {data,error:err}=await supabase.auth.signUp({email,password,options:{data:{full_name:name,requested_role:role}}});if(err)throw err;if(data.session)navigate('/');else setNotice('Account created. Check your email to confirm the account, then log in.');}else{const {error:err}=await supabase.auth.signInWithPassword({email,password});if(err)throw err;navigate('/');}}catch(err){setError(err.message||'Authentication failed.');}finally{setBusy(false);}};
  return <section className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm"><h1 className="text-2xl font-bold">{mode==='login'?'Welcome back':'Create your account'}</h1><p className="mt-2 text-sm text-slate-500">{mode==='login'?'Log in to manage your TankSathi bookings.':'Register as a customer or apply as a service provider.'}</p><form onSubmit={submit} className="mt-6 space-y-4">{mode==='register'&&<Field label="Full name"><input required value={name} onChange={e=>setName(e.target.value)} className="field" autoComplete="name"/></Field>}<Field label="Email"><input required type="email" value={email} onChange={e=>setEmail(e.target.value)} className="field" autoComplete="email"/></Field><Field label="Password"><input required minLength={8} type="password" value={password} onChange={e=>setPassword(e.target.value)} className="field" autoComplete={mode==='login'?'current-password':'new-password'}/></Field>{mode==='register'&&<Field label="Account type"><select className="field" value={role} onChange={e=>setRole(e.target.value)}><option value="customer">Customer</option><option value="provider">Service provider (approval required)</option></select></Field>}{error&&<p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}{notice&&<p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}<button disabled={busy} className="w-full rounded-xl bg-teal-700 px-4 py-3 font-bold text-white disabled:opacity-50">{busy?'Please wait…':mode==='login'?'Log in':'Create account'}</button></form><p className="mt-5 text-center text-sm text-slate-500">{mode==='login'?"New to TankSathi? ":"Already registered? "}<Link className="font-semibold text-teal-700" to={mode==='login'?'/register':'/login'}>{mode==='login'?'Create an account':'Log in'}</Link></p></section>;
}
function Field({label,children}){return <label className="block text-sm font-semibold text-slate-700">{label}<div className="mt-1.5">{children}</div></label>}
function ServicesPage(){const [items,setItems]=useState([]);const [busy,setBusy]=useState(true);const [error,setError]=useState('');useEffect(()=>{let active=true;(async()=>{if(!supabase){setBusy(false);return;}const {data,error}=await supabase.from('services').select('id,name,slug,description').eq('is_active',true).order('name');if(active){setItems(data||[]);setError(error?.message||'');setBusy(false);}})();return()=>{active=false;};},[]);return <><PageHeading title="Available services" subtitle="Choose the maintenance service you need."/><Notice text={error}/>{busy?<Loading/>:items.length===0?<Empty title="No services available" detail="Service categories will appear here once configured."/>:<div className="grid gap-5 md:grid-cols-2">{items.map(s=><article key={s.id} className="rounded-2xl border border-slate-200 bg-white p-6"><div className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-teal-50 text-teal-700"><Droplets/></div><h2 className="text-xl font-bold">{s.name}</h2><p className="mt-2 min-h-16 text-sm leading-6 text-slate-600">{s.description}</p><Link to={'/service/'+s.slug} className="mt-5 inline-flex items-center font-bold text-teal-700">View service <ChevronRight size={17}/></Link></article>)}</div>}</>}
function ServicePage(){const {slug}=useParams();const [service,setService]=useState(null);const [providers,setProviders]=useState([]);const [busy,setBusy]=useState(true);useEffect(()=>{let active=true;(async()=>{if(!supabase){setBusy(false);return;}const {data}=await supabase.from('services').select('*').eq('slug',slug).eq('is_active',true).maybeSingle();if(!active)return;setService(data);if(data){const {data:offers}=await supabase.from('provider_services').select('id,title,price,pricing_type,description,service_area,provider_id').eq('service_id',data.id).eq('is_active',true).eq('is_available',true);const {data:profiles}=await supabase.from('public_providers').select('id,full_name,business_name,avatar_url').in('id',(offers||[]).map(x=>x.provider_id));const map=new Map((profiles||[]).map(p=>[p.id,p]));setProviders((offers||[]).filter(o=>map.has(o.provider_id)).map(o=>({...o,provider:map.get(o.provider_id)})));}setBusy(false);})();return()=>{active=false;};},[slug]);if(busy)return <Loading/>;if(!service)return <Empty title="Service not found" detail="This service may be unavailable."/>;return <><Link to="/services" className="text-sm font-semibold text-teal-700">← All services</Link><div className="mt-4 rounded-2xl bg-slate-950 p-8 text-white"><p className="text-sm font-semibold uppercase tracking-wider text-teal-300">TankSathi service</p><h1 className="mt-2 text-3xl font-bold">{service.name}</h1><p className="mt-3 max-w-2xl leading-7 text-slate-300">{service.description}</p></div><PageHeading title="Approved providers" subtitle="Only active services from approved providers are listed."/><div className="grid gap-4 md:grid-cols-2">{providers.map(p=><article key={p.id} className="rounded-xl border border-slate-200 bg-white p-5"><h2 className="font-bold">{p.title}</h2><p className="mt-1 text-sm text-slate-500">{p.provider.business_name||p.provider.full_name} · {p.service_area}</p><p className="mt-3 text-lg font-bold text-teal-800">{p.pricing_type==='quotation'?'Request a quotation':money(p.price)}</p><Link to={'/book/'+p.id} className="mt-4 inline-block rounded-lg bg-teal-700 px-4 py-2 text-sm font-bold text-white">Request booking</Link></article>)}</div>{providers.length===0&&<Empty title="No approved providers yet" detail="There are currently no available provider listings for this service."/>}</>}
function BookingPage() {
  const { serviceId } = useParams();
  const navigate = useNavigate();
  const [offer, setOffer] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [addressId, setAddressId] = useState('');
  const [street, setStreet] = useState('');
  const [ward, setWard] = useState('');
  const [date, setDate] = useState('');
  const [slot, setSlot] = useState('');
  const [requirements, setRequirements] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      if (!supabase) { setLoading(false); return; }
      try {
        const [offerResult, addressResult] = await Promise.all([
          supabase.from('provider_services')
            .select('id,title,provider_id,service_id,pricing_type,price')
            .eq('id', serviceId).eq('is_active', true).eq('is_available', true).maybeSingle(),
          supabase.from('addresses')
            .select('id,address_title,ward,street_locality')
            .order('created_at', { ascending: false })
        ]);
        if (offerResult.error) throw offerResult.error;
        if (addressResult.error) throw addressResult.error;
        if (!active) return;
        setOffer(offerResult.data);
        setAddresses(addressResult.data || []);
        if (addressResult.data?.length) setAddressId(addressResult.data[0].id);
      } catch (err) {
        if (active) setError(err.message || 'Could not load booking details.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [serviceId]);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!supabase) { setError('Supabase is not configured.'); return; }
    if (!offer) { setError('This provider service is unavailable.'); return; }
    if (date < new Date().toISOString().slice(0, 10)) { setError('Choose today or a future date.'); return; }
    setBusy(true);
    try {
      const { data: userResult, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      if (!userResult.user) throw new Error('Your session has expired. Please log in again.');
      let selectedAddressId = addressId;
      if (!selectedAddressId) {
        if (!street.trim() || !ward) throw new Error('Enter your street/locality and ward.');
        const { data: address, error: addressError } = await supabase.from('addresses').insert({
          customer_id: userResult.user.id,
          address_title: street.trim(),
          street_locality: street.trim(),
          ward: Number(ward)
        }).select('id').single();
        if (addressError) throw addressError;
        selectedAddressId = address.id;
      }
      const { data: booking, error: bookingError } = await supabase.from('bookings').insert({
        customer_id: userResult.user.id,
        provider_id: offer.provider_id,
        provider_service_id: offer.id,
        address_id: selectedAddressId,
        scheduled_date: date,
        scheduled_time_slot: slot,
        customer_requirements: requirements.trim() || null,
        status: 'Pending'
      }).select('id,booking_code,status').single();
      if (bookingError) throw bookingError;
      sessionStorage.setItem('tanksathi-last-booking', JSON.stringify(booking));
      navigate('/payment/demo', { state: { booking } });
    } catch (err) {
      setError(err.message || 'Booking could not be submitted.');
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Loading/>;
  if (!offer) return <Empty title="Provider service unavailable" detail={error || "Return to the service page and choose an available provider."} action={<Link to="/services" className="font-bold text-teal-700">Browse services</Link>}/>;
  return <section className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
    <p className="text-xs font-extrabold uppercase tracking-[.16em] text-teal-700">Booking request</p>
    <h1 className="mt-2 text-2xl font-bold">Schedule your service</h1>
    <p className="mt-2 text-sm text-slate-500">{offer.title} · {money(offer.price)}</p>
    <form onSubmit={submit} className="mt-7 space-y-5">
      <Field label="Saved address">
        <select className="field" value={addressId} onChange={e => setAddressId(e.target.value)}>
          <option value="">Add a new address</option>
          {addresses.map(a => <option key={a.id} value={a.id}>{a.address_title} · Ward {a.ward}</option>)}
        </select>
      </Field>
      {!addressId && <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
        <Field label="Street / locality"><input className="field" required maxLength={120} value={street} onChange={e => setStreet(e.target.value)} placeholder="e.g. Main Road, Biratnagar"/></Field>
        <Field label="Ward number"><input className="field" type="number" min="1" max="50" required value={ward} onChange={e => setWard(e.target.value)}/></Field>
      </div>}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Preferred date"><input className="field" type="date" min={new Date().toISOString().slice(0,10)} required value={date} onChange={e => setDate(e.target.value)}/></Field>
        <Field label="Time slot"><select className="field" required value={slot} onChange={e => setSlot(e.target.value)}><option value="">Choose a time</option><option value="09:00-11:00">9:00 AM – 11:00 AM</option><option value="11:00-13:00">11:00 AM – 1:00 PM</option><option value="13:00-15:00">1:00 PM – 3:00 PM</option><option value="15:00-17:00">3:00 PM – 5:00 PM</option></select></Field>
      </div>
      <Field label="Additional requirements"><textarea className="field min-h-28" maxLength={1000} value={requirements} onChange={e => setRequirements(e.target.value)} placeholder="Tank size, access instructions, or other details"/></Field>
      <Notice text={error}/>
      <button disabled={busy} className="w-full rounded-xl bg-teal-700 px-4 py-3.5 font-bold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50">{busy ? 'Submitting request…' : 'Submit booking request'}</button>
      <p className="text-center text-xs text-slate-500">You will not be charged through this demo booking flow.</p>
    </form>
  </section>;
}
function DemoPaymentPage(){const location=useLocation();const booking=location.state?.booking||JSON.parse(sessionStorage.getItem('tanksathi-last-booking')||'null');return <section className="mx-auto max-w-xl rounded-2xl border border-amber-200 bg-white p-7"><div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-amber-100 text-amber-800"><Wallet/></div><h1 className="mt-4 text-center text-2xl font-bold">Demo payment</h1><p className="mt-2 text-center text-sm leading-6 text-slate-600">This is a demonstration screen only. No QR payment is processed, no money is collected and no payment is marked as verified.</p>{booking&&<div className="mt-5 rounded-xl bg-slate-50 p-4 text-sm"><p><strong>Booking:</strong> {booking.booking_code||booking.id}</p><p className="mt-1"><strong>Status:</strong> {booking.status||'Pending'}</p></div>}<div className="mt-5 rounded-xl border border-dashed border-amber-300 bg-amber-50 p-4 text-center text-sm text-amber-900">Payment gateway integration is not enabled. Please wait for the provider/admin to confirm the service and price.</div><Link to="/bookings" className="mt-6 block rounded-xl bg-teal-700 px-4 py-3 text-center font-bold text-white">View my bookings</Link></section>}
function BookingsPage(){const [rows,setRows]=useState([]);const [busy,setBusy]=useState(true);const [error,setError]=useState('');useEffect(()=>{(async()=>{if(!supabase){setBusy(false);return;}const {data,error}=await supabase.from('bookings').select('id,booking_code,status,scheduled_date,scheduled_time_slot,created_at,provider_services(title)').order('created_at',{ascending:false});setRows(data||[]);setError(error?.message||'');setBusy(false);})();},[]);return <><PageHeading title="My bookings" subtitle="Requests associated with your account."/><Notice text={error}/>{busy?<Loading/>:rows.length===0?<Empty title="No bookings yet" detail="Browse services and send your first request." action={<Link to="/services" className="font-bold text-teal-700">Browse services</Link>}/>:<div className="overflow-x-auto rounded-xl border border-slate-200 bg-white"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-slate-500"><tr>{['Booking','Service','Date','Time','Status'].map(x=><th key={x} className="px-4 py-3 font-semibold">{x}</th>)}</tr></thead><tbody>{rows.map(r=><tr key={r.id} className="border-t border-slate-100"><td className="px-4 py-3 font-mono text-xs">{r.booking_code}</td><td className="px-4 py-3">{r.provider_services?.title||'Service'}</td><td className="px-4 py-3">{dateText(r.scheduled_date)}</td><td className="px-4 py-3">{r.scheduled_time_slot}</td><td className="px-4 py-3"><Status value={r.status}/></td></tr>)}</tbody></table></div>}</>}
function ProviderPage({profile}){const [rows,setRows]=useState([]);const [error,setError]=useState('');const load=async()=>{const {data,error}=await supabase.from('bookings').select('id,booking_code,status,scheduled_date,scheduled_time_slot,customer_requirements').order('created_at',{ascending:false});setRows(data||[]);setError(error?.message||'');};useEffect(()=>{load();},[]);const change=async(id,status)=>{const {error}=await supabase.from('bookings').update({status}).eq('id',id);if(error)setError(error.message);else load();};return <><PageHeading title="Provider workspace" subtitle={'Welcome, '+(profile?.full_name||'provider')+'. Manage incoming service requests.'}/><Notice text={profile?.provider_verification_status!=='approved'?'Your provider account is awaiting administrator approval. Listings and bookings are restricted until approval.':error}/><div className="space-y-3">{rows.map(r=><article key={r.id} className="rounded-xl border border-slate-200 bg-white p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-mono text-xs text-slate-500">{r.booking_code}</p><p className="mt-1 font-bold">{dateText(r.scheduled_date)} · {r.scheduled_time_slot}</p><p className="mt-1 text-sm text-slate-500">{r.customer_requirements||'No extra requirements'}</p></div><div className="flex items-center gap-2"><Status value={r.status}/>{r.status==='Pending'&&<><button onClick={()=>change(r.id,'Accepted')} className="rounded-lg bg-teal-700 px-3 py-2 text-xs font-bold text-white">Accept</button><button onClick={()=>change(r.id,'Rejected')} className="rounded-lg border px-3 py-2 text-xs font-bold">Reject</button></>}{r.status==='Accepted'&&<button onClick={()=>change(r.id,'In Progress')} className="rounded-lg bg-teal-700 px-3 py-2 text-xs font-bold text-white">Start</button>}{r.status==='In Progress'&&<button onClick={()=>change(r.id,'Completed')} className="rounded-lg bg-teal-700 px-3 py-2 text-xs font-bold text-white">Complete</button>}</div></div></article>)}</div>{rows.length===0&&<Empty title="No booking requests" detail="Requests for your services will appear here."/>}</>}
function AdminPage(){const [profiles,setProfiles]=useState([]);const [bookings,setBookings]=useState([]);const [error,setError]=useState('');const load=async()=>{const [p,b]=await Promise.all([supabase.from('profiles').select('id,full_name,email,role,account_status,provider_verification_status').order('created_at',{ascending:false}),supabase.from('bookings').select('id,booking_code,status,scheduled_date').order('created_at',{ascending:false})]);setProfiles(p.data||[]);setBookings(b.data||[]);setError(p.error?.message||b.error?.message||'');};useEffect(()=>{load();},[]);const approve=async(id)=>{const {error}=await supabase.from('profiles').update({provider_verification_status:'approved'}).eq('id',id);if(error)setError(error.message);else load();};return <><PageHeading title="Administration" subtitle="Overview of users, providers and service requests."/><Notice text={error}/><div className="mb-6 grid gap-4 sm:grid-cols-3">{[['Users',profiles.length,UserRound],['Providers',profiles.filter(p=>p.role==='provider').length,Wrench],['Bookings',bookings.length,CalendarDays]].map(([label,n,Icon])=><div key={label} className="rounded-xl border border-slate-200 bg-white p-5"><Icon className="text-teal-700"/><p className="mt-3 text-sm text-slate-500">{label}</p><p className="text-2xl font-bold">{n}</p></div>)}</div><h2 className="mb-3 text-lg font-bold">Provider approvals</h2><div className="space-y-2">{profiles.filter(p=>p.role==='provider').map(p=><div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4"><div><p className="font-semibold">{p.full_name}</p><p className="text-xs text-slate-500">{p.email} · {p.provider_verification_status}</p></div>{p.provider_verification_status!=='approved'&&<button onClick={()=>approve(p.id)} className="rounded-lg bg-teal-700 px-3 py-2 text-xs font-bold text-white">Approve provider</button>}</div>)}</div><h2 className="mb-3 mt-8 text-lg font-bold">Recent bookings</h2><div className="space-y-2">{bookings.map(b=><div key={b.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 text-sm"><span className="font-mono">{b.booking_code}</span><span>{dateText(b.scheduled_date)}</span><Status value={b.status}/></div>)}</div></>}
function Status({value}){const tone=value==='Completed'?'bg-emerald-50 text-emerald-700':value==='Rejected'||value==='Cancelled'?'bg-red-50 text-red-700':value==='Pending'?'bg-amber-50 text-amber-800':'bg-sky-50 text-sky-700';return <span className={'inline-flex rounded-full px-2.5 py-1 text-xs font-semibold '+tone}>{value}</span>}
function PageHeading({title,subtitle}){return <div className="mb-6"><h1 className="text-3xl font-bold tracking-tight">{title}</h1><p className="mt-2 text-slate-500">{subtitle}</p></div>}
function Notice({text}){return text?<p role="alert" className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{text}</p>:null}
function Loading(){return <div className="py-16 text-center text-sm text-slate-500"><Activity className="mx-auto mb-3 animate-pulse text-teal-700"/>Loading…</div>}
function Empty({title,detail,action}){return <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center"><CheckCircle2 className="mx-auto mb-3 text-slate-400"/><h2 className="font-bold">{title}</h2><p className="mt-2 text-sm text-slate-500">{detail}</p>{action&&<div className="mt-4">{action}</div>}</div>}
function NotFound(){return <Empty title="Page not found" detail="The page you requested does not exist." action={<Link to="/" className="font-bold text-teal-700">Return home</Link>}/>}

export default App;
