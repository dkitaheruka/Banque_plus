import './bootstrap';
import '../css/app.css';
import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import {
    ArrowDown, ArrowUp, Bank, Bell, CaretRight, ChartLineUp, CheckCircle,
    CreditCard, DownloadSimple, House, List, Moon, Plus, SignOut, Sun, Swap,
    Users, Vault, Wallet, WarningCircle, X,
} from '@phosphor-icons/react';
import {
    Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
    ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';

const tokenKey = 'banque_plus_token';
const userKey = 'banque_plus_user';

async function api(path, options = {}) {
    const token = localStorage.getItem(tokenKey);
    const response = await fetch(`/api${path}`, {
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...(options.headers || {}),
        },
        ...options,
    });

    if (response.status === 401) {
        localStorage.removeItem(tokenKey);
        localStorage.removeItem(userKey);
    }

    if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        const errors = body.errors ? Object.values(body.errors).flat().join(' ') : null;
        throw new Error(errors || body.message || 'Erreur API');
    }

    return response.status === 204 ? null : response.json();
}

function money(value) {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'USD' }).format(Number(value || 0));
}

function App() {
    const [session, setSession] = useState(() => {
        const raw = localStorage.getItem(userKey);
        return raw ? JSON.parse(raw) : null;
    });
    const [dark, setDark] = useState(() => localStorage.theme !== 'light');

    useEffect(() => {
        document.documentElement.classList.toggle('dark', dark);
        localStorage.theme = dark ? 'dark' : 'light';
    }, [dark]);

    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<Login onLogin={setSession} dark={dark} setDark={setDark} />} />
                <Route path="/*" element={session ? (
                    session.role === 'client'
                        ? <ClientShell session={session} onLogout={setSession} dark={dark} setDark={setDark} />
                        : <Shell session={session} onLogout={setSession} dark={dark} setDark={setDark} />
                ) : <Navigate to="/login" />} />
            </Routes>
        </BrowserRouter>
    );
}

function Login({ onLogin, dark, setDark }) {
    const navigate = useNavigate();
    const [mode, setMode] = useState('staff');
    const [form, setForm] = useState({ email: 'admin@banqueplus.test', password: 'password', account_number: '', secret: '' });
    const [state, setState] = useState({ loading: false, error: '' });

    async function submit(event) {
        event.preventDefault();
        setState({ loading: true, error: '' });
        try {
            const path = mode === 'staff' ? '/auth/login' : '/client/login';
            const payload = mode === 'staff'
                ? { email: form.email, password: form.password }
                : { account_number: form.account_number, secret: form.secret };
            const data = await api(path, { method: 'POST', body: JSON.stringify(payload) });
            localStorage.setItem(tokenKey, data.token);
            localStorage.setItem(userKey, JSON.stringify(data.user));
            onLogin(data.user);
            navigate('/');
        } catch (err) {
            setState({ loading: false, error: err.message });
        }
    }

    return (
        <main className="grid min-h-[100dvh] bg-slate-950 text-white lg:grid-cols-[1fr_460px]">
            <section className="relative hidden overflow-hidden p-10 lg:block">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(6,182,212,.22),transparent_32%),linear-gradient(135deg,#020617,#0f172a_56%,#052e2b)]" />
                <div className="relative flex h-full flex-col justify-between">
                    <div className="flex items-center gap-3 text-lg font-semibold"><Bank size={28} weight="duotone" /> BANQUE+</div>
                    <div className="grid gap-8 xl:grid-cols-[1fr_380px] xl:items-center">
                        <div>
                        <p className="mb-4 text-xs font-semibold uppercase tracking-[.2em] text-cyan-200">Core banking workspace</p>
                        <h1 className="max-w-2xl text-5xl font-semibold leading-tight">Operations bancaires, audit et reporting dans un seul cockpit.</h1>
                        <p className="mt-5 max-w-xl text-slate-300">Une interface claire pour suivre les clients, comptes, credits et mouvements critiques.</p>
                        </div>
                        <FinanceCarousel />
                    </div>
                    <div className="grid max-w-xl grid-cols-3 gap-3">
                        {['JWT securise', 'Audit live', 'PDF et Excel'].map((item) => <div key={item} className="rounded-lg border border-white/10 bg-white/5 p-4 text-sm text-slate-200">{item}</div>)}
                    </div>
                </div>
            </section>
            <section className="flex items-center justify-center bg-white p-6 text-slate-950 dark:bg-slate-950 dark:text-white">
                <form onSubmit={submit} className="w-full max-w-sm space-y-5">
                    <div>
                        <div className="mb-8 flex items-center justify-between">
                            <div className="flex items-center gap-3 text-2xl font-bold"><Bank className="text-cyan-500" /> BANQUE+</div>
                            <button type="button" className="btn-secondary px-3" onClick={() => setDark(!dark)}>{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
                        </div>
                        <h2 className="text-2xl font-semibold">Connexion securisee</h2>
                        <p className="mt-2 text-sm text-slate-500">{mode === 'staff' ? 'Personnel : admin@banqueplus.test / password' : 'Client : numero de compte + email ou piece ID'}</p>
                    </div>
                    <div className="grid grid-cols-2 rounded-lg bg-slate-100 p-1 text-sm dark:bg-slate-900">
                        <button type="button" onClick={() => setMode('staff')} className={clsx('rounded-md px-3 py-2 font-semibold transition', mode === 'staff' ? 'bg-white text-slate-950 shadow-sm dark:bg-slate-800 dark:text-white' : 'text-slate-500')}>Personnel</button>
                        <button type="button" onClick={() => setMode('client')} className={clsx('rounded-md px-3 py-2 font-semibold transition', mode === 'client' ? 'bg-white text-slate-950 shadow-sm dark:bg-slate-800 dark:text-white' : 'text-slate-500')}>Client</button>
                    </div>
                    {state.error && <Alert type="error" message={state.error} />}
                    {mode === 'staff' ? (
                        <>
                            <input className="field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" />
                            <input className="field" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Mot de passe" />
                        </>
                    ) : (
                        <>
                            <input className="field" value={form.account_number} onChange={(e) => setForm({ ...form, account_number: e.target.value })} placeholder="Numero de compte" />
                            <input className="field" value={form.secret} onChange={(e) => setForm({ ...form, secret: e.target.value })} placeholder="Email client ou numero ID" />
                        </>
                    )}
                    <button className="btn-primary w-full" disabled={state.loading}>{state.loading ? 'Connexion...' : 'Entrer dans BANQUE+'}</button>
                </form>
            </section>
        </main>
    );
}

function FinanceCarousel() {
    const slides = [
        ['Capital protege', 'Surveillance des comptes sensibles et alertes audit.', 'bg-[linear-gradient(135deg,#0e7490,#064e3b)]', ChartLineUp],
        ['Confiance client', 'Portail client simple pour consulter soldes et mouvements.', 'bg-[linear-gradient(135deg,#155e75,#0f766e)]', Users],
        ['Operations rapides', 'Depots, retraits et virements avec trace complete.', 'bg-[linear-gradient(135deg,#0369a1,#16a34a)]', Swap],
    ];

    return (
        <div className="relative h-72 overflow-hidden rounded-lg border border-white/10 bg-white/5 p-4 shadow-2xl shadow-cyan-950/40">
            {slides.map(([title, text, tone, Icon]) => (
                <div key={title} className={clsx('finance-slide absolute inset-4 rounded-lg p-5', tone)}>
                    <div className="flex h-full flex-col justify-between">
                        <div className="flex items-center justify-between">
                            <div className="rounded-lg bg-white/15 p-3"><Icon size={28} /></div>
                            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">BANQUE+</span>
                        </div>
                        <div>
                            <h3 className="text-2xl font-semibold">{title}</h3>
                            <p className="mt-2 text-sm text-cyan-50">{text}</p>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            {[72, 46, 88].map((height, index) => <div key={index} className="rounded bg-white/20" style={{ height }} />)}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}

function Shell({ session, onLogout, dark, setDark }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const location = useLocation();
    const nav = [
        ['/', House, 'Dashboard', ['admin', 'manager', 'guichetier', 'caissier', 'auditeur', 'agent']],
        ['/clients', Users, 'Clients', ['admin', 'manager', 'guichetier', 'agent']],
        ['/comptes', Wallet, 'Comptes', ['admin', 'manager', 'guichetier', 'caissier', 'agent']],
        ['/operations', Swap, 'Operations', ['admin', 'manager', 'guichetier', 'caissier']],
        ['/prets', CreditCard, 'Prets', ['admin', 'manager']],
        ['/rapports', ChartLineUp, 'Rapports', ['admin', 'manager', 'auditeur']],
        ['/audit', Vault, 'Audit', ['admin', 'manager', 'auditeur']],
        ['/utilisateurs', Users, 'Utilisateurs', ['admin']],
    ].filter((item) => item[3].includes(session.role));

    function logout() {
        localStorage.removeItem(tokenKey);
        localStorage.removeItem(userKey);
        onLogout(null);
    }

    return (
        <div className="min-h-[100dvh] bg-slate-100 text-slate-950 dark:bg-slate-950 dark:text-slate-100">
            <Sidebar nav={nav} location={location} open={menuOpen} onClose={() => setMenuOpen(false)} />
            <div className="lg:pl-72">
                <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90 lg:px-8">
                    <div className="flex min-w-0 items-center gap-3">
                        <button className="btn-secondary px-3 lg:hidden" onClick={() => setMenuOpen(true)}><List size={18} /></button>
                        <div className="min-w-0">
                            <p className="text-xs font-semibold uppercase tracking-[.14em] text-cyan-600 dark:text-cyan-300">Workspace bancaire</p>
                            <h1 className="truncate text-base font-semibold sm:text-lg">Bonjour, {session.name}</h1>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button className="btn-secondary hidden px-3 sm:inline-flex"><Bell size={18} /></button>
                        <button className="btn-secondary px-3" onClick={() => setDark(!dark)}>{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
                        <button className="btn-secondary" onClick={logout}><SignOut size={18} /> <span className="hidden sm:inline">Sortir</span></button>
                    </div>
                </header>
                <main className="mx-auto max-w-[1400px] p-4 lg:p-8">
                    <Routes>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/clients" element={<Customers />} />
                        <Route path="/comptes" element={<Accounts />} />
                        <Route path="/operations" element={<Operations />} />
                        <Route path="/prets" element={<Loans />} />
                        <Route path="/rapports" element={<Reports />} />
                        <Route path="/audit" element={<Audit />} />
                        <Route path="/utilisateurs" element={<UsersAdmin />} />
                        <Route path="*" element={<Navigate to="/" />} />
                    </Routes>
                </main>
            </div>
        </div>
    );
}

function Sidebar({ nav, location, open, onClose }) {
    return (
        <>
            <div className={clsx('fixed inset-0 z-20 bg-slate-950/50 lg:hidden', open ? 'block' : 'hidden')} onClick={onClose} />
            <aside className={clsx('fixed inset-y-0 left-0 z-30 w-72 border-r border-slate-800 bg-slate-950 text-white transition-transform lg:translate-x-0', open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0')}>
                <div className="flex h-16 items-center justify-between px-5">
                    <Link to="/" className="flex items-center gap-3 font-bold" onClick={onClose}><Bank size={28} className="text-cyan-400" /> BANQUE+</Link>
                    <button onClick={onClose} className="rounded-lg p-2 hover:bg-white/10 lg:hidden"><X /></button>
                </div>
                <nav className="space-y-1 px-3 py-5">
                    {nav.map(([href, Icon, label]) => (
                        <Link key={href} to={href} onClick={onClose} className={clsx('flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition', location.pathname === href ? 'bg-cyan-400 text-slate-950' : 'text-slate-300 hover:bg-white/10 hover:text-white')}>
                            <Icon size={20} /> {label}
                        </Link>
                    ))}
                </nav>
                <div className="absolute bottom-0 left-0 right-0 border-t border-white/10 p-4">
                    <div className="rounded-lg bg-white/5 p-4">
                        <p className="text-sm font-semibold">BANQUE+ Core</p>
                        <p className="mt-1 text-xs text-slate-400">JWT, audit, reporting et operations.</p>
                    </div>
                </div>
            </aside>
        </>
    );
}

function ClientShell({ session, onLogout, dark, setDark }) {
    function logout() {
        localStorage.removeItem(tokenKey);
        localStorage.removeItem(userKey);
        onLogout(null);
    }

    return (
        <div className="min-h-[100dvh] bg-slate-100 text-slate-950 dark:bg-slate-950 dark:text-slate-100">
            <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
                    <Link to="/" className="flex items-center gap-3 font-bold"><Bank size={28} className="text-cyan-500" /> BANQUE+ Client</Link>
                    <div className="flex items-center gap-2">
                        <button className="btn-secondary px-3" onClick={() => setDark(!dark)}>{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
                        <button className="btn-secondary" onClick={logout}><SignOut size={18} /> Sortir</button>
                    </div>
                </div>
            </header>
            <main className="mx-auto max-w-6xl space-y-6 p-4 lg:p-8">
                <PageTitle title={`Espace client, ${session.name}`} icon={Wallet} />
                <ClientPortal />
            </main>
        </div>
    );
}

function ClientPortal() {
    const [data, setData] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        api('/client/me').then(setData).catch((err) => setError(err.message));
    }, []);

    if (error) return <Alert type="error" message={error} />;
    if (!data) return <SkeletonDashboard />;

    const total = data.accounts.reduce((sum, account) => sum + Number(account.balance || 0), 0);

    return (
        <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-3">
                <StatCard label="Solde total" value={money(total)} hint="Tous comptes confondus" icon={Wallet} />
                <StatCard label="Comptes" value={data.accounts.length} hint="Comptes actifs BANQUE+" icon={Bank} />
                <StatCard label="Prets" value={data.loans.length} hint="Credits rattaches au profil" icon={CreditCard} />
            </div>
            <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
                <section className="panel p-5">
                    <PanelHeader title="Mes comptes" subtitle="Soldes et numeros de compte" />
                    <div className="space-y-3">
                        {data.accounts.map((account) => (
                            <div key={account.id} className="rounded-lg border border-slate-100 p-4 dark:border-slate-800">
                                <div className="flex items-center justify-between gap-3">
                                    <div>
                                        <p className="font-semibold">{account.account_number}</p>
                                        <p className="text-sm text-slate-500">{account.type} - {account.currency}</p>
                                    </div>
                                    <span className="text-lg font-semibold">{money(account.balance)}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
                <section className="panel p-5">
                    <PanelHeader title="Mes transactions" subtitle="Derniers mouvements visibles" />
                    <div className="space-y-2">
                        {data.transactions.map((tx) => (
                            <div key={tx.id} className="flex items-center justify-between rounded-lg border border-slate-100 p-3 text-sm dark:border-slate-800">
                                <div>
                                    <p className="font-medium">{tx.reference}</p>
                                    <p className="text-xs text-slate-500">{new Date(tx.processed_at).toLocaleString('fr-FR')}</p>
                                </div>
                                <span className={clsx('font-semibold', tx.type === 'deposit' ? 'text-emerald-500' : 'text-orange-500')}>{money(tx.amount)}</span>
                            </div>
                        ))}
                        {!data.transactions.length && <EmptyState message="Aucune transaction visible." />}
                    </div>
                </section>
            </div>
        </div>
    );
}

function Dashboard() {
    const [data, setData] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        api('/dashboard').then(setData).catch((err) => setError(err.message));
    }, []);

    if (error) return <Alert type="error" message={error} />;
    if (!data) return <SkeletonDashboard />;

    const stats = [
        ['Clients', data.stats.customers, Users, 'Dossiers KYC actifs'],
        ['Comptes', data.stats.accounts, Wallet, 'Courant, epargne, business'],
        ['Depots', money(data.stats.deposits), ArrowDown, 'Flux entrants cumules'],
        ['Portefeuille prets', money(data.stats.loan_portfolio), CreditCard, 'Capital restant du'],
    ];

    return (
        <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                {stats.map(([label, value, Icon, hint]) => <StatCard key={label} label={label} value={value} hint={hint} icon={Icon} />)}
            </div>
            <div className="grid gap-6 xl:grid-cols-[1.7fr_1fr]">
                <section className="panel p-5">
                    <PanelHeader title="Cashflow operationnel" subtitle="Entrees et sorties recentes" />
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data.cashflow}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                                <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 12 }} />
                                <YAxis tick={{ fill: '#64748b', fontSize: 12 }} />
                                <Tooltip formatter={(value) => money(value)} />
                                <Area type="monotone" dataKey="inflow" name="Entrees" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.18} />
                                <Area type="monotone" dataKey="outflow" name="Sorties" stroke="#f97316" fill="#f97316" fillOpacity={0.12} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </section>
                <section className="panel p-5">
                    <PanelHeader title="Mix des comptes" subtitle="Repartition portefeuille" />
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={data.account_mix} dataKey="total" nameKey="type" innerRadius={70} outerRadius={105}>
                                    {data.account_mix.map((_, i) => <Cell key={i} fill={['#06b6d4', '#22c55e', '#f97316'][i % 3]} />)}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </section>
            </div>
        </div>
    );
}

function Customers() {
    const empty = { first_name: '', last_name: '', email: '', phone: '', city: '', country: 'RDC', risk_level: 'low', monthly_income: '' };
    return (
        <ResourcePage
            kind="customers"
            title="Clients"
            icon={Users}
            empty={empty}
            columns={['id', 'first_name', 'last_name', 'email', 'risk_level', 'status']}
            renderForm={(form, setForm) => (
                <FormGrid>
                    <input className="field" placeholder="Prenom" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} />
                    <input className="field" placeholder="Nom" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} />
                    <input className="field" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                    <input className="field" placeholder="Telephone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                    <input className="field" placeholder="Ville" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
                    <select className="field" value={form.risk_level} onChange={(e) => setForm({ ...form, risk_level: e.target.value })}>
                        <option value="low">Risque faible</option>
                        <option value="medium">Risque moyen</option>
                        <option value="high">Risque eleve</option>
                    </select>
                    <input className="field" placeholder="Revenu mensuel" value={form.monthly_income} onChange={(e) => setForm({ ...form, monthly_income: e.target.value })} />
                </FormGrid>
            )}
        />
    );
}

function Accounts() {
    const [customers, setCustomers] = useState([]);
    useEffect(() => { api('/customers').then((d) => setCustomers(d.data || [])).catch(() => setCustomers([])); }, []);
    const empty = { customer_id: '', type: 'checking', currency: 'USD', balance: '', interest_rate: '0' };
    return (
        <ResourcePage
            kind="accounts"
            title="Comptes bancaires"
            icon={Wallet}
            empty={empty}
            columns={['id', 'account_number', 'customer', 'type', 'currency', 'balance', 'status']}
            formatCell={(row, key) => key === 'customer' ? `${row.customer?.first_name || ''} ${row.customer?.last_name || ''}` : null}
            renderForm={(form, setForm) => (
                <FormGrid>
                    <select className="field" value={form.customer_id} onChange={(e) => setForm({ ...form, customer_id: e.target.value })}>
                        <option value="">Choisir un client</option>
                        {customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.first_name} {customer.last_name}</option>)}
                    </select>
                    <select className="field" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                        <option value="checking">Courant</option>
                        <option value="savings">Epargne</option>
                        <option value="business">Business</option>
                    </select>
                    <input className="field" placeholder="Devise" value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value.toUpperCase().slice(0, 3) })} />
                    <input className="field" placeholder="Solde initial" value={form.balance} onChange={(e) => setForm({ ...form, balance: e.target.value })} />
                    <input className="field" placeholder="Taux interet" value={form.interest_rate} onChange={(e) => setForm({ ...form, interest_rate: e.target.value })} />
                </FormGrid>
            )}
        />
    );
}

function Loans() {
    const [customers, setCustomers] = useState([]);
    useEffect(() => { api('/customers').then((d) => setCustomers(d.data || [])).catch(() => setCustomers([])); }, []);
    const empty = { customer_id: '', principal: '', interest_rate: '8.5', term_months: '24', status: 'pending', starts_at: new Date().toISOString().slice(0, 10) };
    return (
        <ResourcePage
            kind="loans"
            title="Prets"
            icon={CreditCard}
            empty={empty}
            columns={['id', 'reference', 'customer', 'principal', 'interest_rate', 'term_months', 'status']}
            formatCell={(row, key) => key === 'customer' ? `${row.customer?.first_name || ''} ${row.customer?.last_name || ''}` : null}
            renderForm={(form, setForm) => (
                <FormGrid>
                    <select className="field" value={form.customer_id} onChange={(e) => setForm({ ...form, customer_id: e.target.value })}>
                        <option value="">Choisir un client</option>
                        {customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.first_name} {customer.last_name}</option>)}
                    </select>
                    <input className="field" placeholder="Capital" value={form.principal} onChange={(e) => setForm({ ...form, principal: e.target.value })} />
                    <input className="field" placeholder="Taux annuel %" value={form.interest_rate} onChange={(e) => setForm({ ...form, interest_rate: e.target.value })} />
                    <input className="field" placeholder="Duree mois" value={form.term_months} onChange={(e) => setForm({ ...form, term_months: e.target.value })} />
                    <select className="field" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                        <option value="pending">En attente</option>
                        <option value="approved">Approuve</option>
                        <option value="rejected">Rejete</option>
                    </select>
                    <input className="field" type="date" value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })} />
                </FormGrid>
            )}
        />
    );
}

function UsersAdmin() {
    const empty = { name: '', email: '', role: 'guichetier', password: 'password123', is_active: true };
    return (
        <ResourcePage
            kind="users"
            title="Utilisateurs"
            icon={Users}
            empty={empty}
            columns={['id', 'name', 'email', 'role', 'is_active']}
            formatCell={(row, key) => key === 'is_active' ? (row.is_active ? 'Actif' : 'Bloque') : null}
            renderForm={(form, setForm) => (
                <FormGrid>
                    <input className="field" placeholder="Nom complet" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                    <input className="field" placeholder="Email professionnel" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                    <select className="field" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                        <option value="guichetier">Guichetier</option>
                        <option value="caissier">Caissier</option>
                        <option value="auditeur">Auditeur</option>
                        <option value="manager">Manager</option>
                        <option value="agent">Agent relation client</option>
                        <option value="admin">Administrateur</option>
                    </select>
                    <input className="field" type="password" placeholder="Mot de passe initial" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
                    <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900">
                        <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
                        Compte actif
                    </label>
                </FormGrid>
            )}
        />
    );
}

function ResourcePage({ kind, title, icon: Icon, empty, columns, renderForm, formatCell }) {
    const [rows, setRows] = useState([]);
    const [form, setForm] = useState(empty);
    const [showForm, setShowForm] = useState(false);
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState({ loading: true, saving: false, message: '', error: '' });
    const filtered = useMemo(() => rows.filter((row) => JSON.stringify(row).toLowerCase().includes(search.toLowerCase())), [rows, search]);

    async function load() {
        setStatus((s) => ({ ...s, loading: true, error: '' }));
        try {
            const data = await api(`/${kind}`);
            setRows(data.data || []);
            setStatus((s) => ({ ...s, loading: false }));
        } catch (err) {
            setStatus((s) => ({ ...s, loading: false, error: err.message }));
        }
    }

    useEffect(() => { load(); }, [kind]);

    async function submit(event) {
        event.preventDefault();
        setStatus((s) => ({ ...s, saving: true, error: '', message: '' }));
        try {
            await api(`/${kind}`, { method: 'POST', body: JSON.stringify(form) });
            setForm(empty);
            setShowForm(false);
            await load();
            setStatus((s) => ({ ...s, saving: false, message: 'Enregistrement cree avec succes.' }));
        } catch (err) {
            setStatus((s) => ({ ...s, saving: false, error: err.message }));
        }
    }

    return (
        <section className="space-y-5">
            <PageTitle title={title} icon={Icon} action={<button className="btn-primary" onClick={() => setShowForm(!showForm)}>{showForm ? <X size={18} /> : <Plus size={18} />} {showForm ? 'Fermer' : 'Nouveau'}</button>} />
            {status.error && <Alert type="error" message={status.error} />}
            {status.message && <Alert type="success" message={status.message} />}
            {showForm && (
                <form onSubmit={submit} className="panel space-y-4 p-5">
                    <PanelHeader title={`Nouveau ${title.toLowerCase()}`} subtitle="Les champs obligatoires sont valides par l'API." />
                    {renderForm(form, setForm)}
                    <div className="flex justify-end">
                        <button className="btn-primary" disabled={status.saving}>{status.saving ? 'Enregistrement...' : 'Enregistrer'}</button>
                    </div>
                </form>
            )}
            <div className="panel flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <input className="field max-w-sm" placeholder="Filtrer le tableau" value={search} onChange={(e) => setSearch(e.target.value)} />
                <span className="text-sm text-slate-500">{filtered.length} ligne(s)</span>
            </div>
            {status.loading ? <TableSkeleton /> : <DataTable rows={filtered} columns={columns} formatCell={formatCell} />}
        </section>
    );
}

function Operations() {
    const [accounts, setAccounts] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [form, setForm] = useState({ account_id: '', target_account_id: '', amount: '', description: '' });
    const [status, setStatus] = useState({ loading: true, busy: '', message: '', error: '' });

    async function load() {
        const [accountData, txData] = await Promise.all([api('/accounts'), api('/transactions')]);
        setAccounts(accountData.data || []);
        setTransactions(txData.data || []);
        setStatus((s) => ({ ...s, loading: false }));
    }

    useEffect(() => { load().catch((err) => setStatus((s) => ({ ...s, loading: false, error: err.message }))); }, []);

    async function run(type) {
        const path = type === 'transfer' ? '/transactions/transfer' : `/transactions/${type}`;
        setStatus({ ...status, busy: type, message: '', error: '' });
        try {
            await api(path, { method: 'POST', body: JSON.stringify(form) });
            setForm({ account_id: '', target_account_id: '', amount: '', description: '' });
            await load();
            setStatus((s) => ({ ...s, busy: '', message: 'Operation enregistree et auditee.' }));
        } catch (err) {
            setStatus((s) => ({ ...s, busy: '', error: err.message }));
        }
    }

    const accountOptions = accounts.map((account) => ({
        id: account.id,
        label: `${account.account_number} - ${account.customer?.first_name || ''} ${account.customer?.last_name || ''} (${money(account.balance)})`,
    }));

    return (
        <section className="space-y-5">
            <PageTitle title="Operations" icon={Swap} />
            {status.error && <Alert type="error" message={status.error} />}
            {status.message && <Alert type="success" message={status.message} />}
            <div className="grid gap-5 xl:grid-cols-[1fr_1.1fr]">
                <div className="panel space-y-4 p-5">
                    <PanelHeader title="Nouvelle operation" subtitle="Depot, retrait ou virement entre comptes actifs." />
                    <select className="field" value={form.account_id} onChange={(e) => setForm({ ...form, account_id: e.target.value })}>
                        <option value="">Compte source</option>
                        {accountOptions.map((account) => <option key={account.id} value={account.id}>{account.label}</option>)}
                    </select>
                    <select className="field" value={form.target_account_id} onChange={(e) => setForm({ ...form, target_account_id: e.target.value })}>
                        <option value="">Compte destination, seulement pour virement</option>
                        {accountOptions.map((account) => <option key={account.id} value={account.id}>{account.label}</option>)}
                    </select>
                    <input className="field" placeholder="Montant" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
                    <input className="field" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                    <div className="grid gap-3 sm:grid-cols-3">
                        <button className="btn-primary" disabled={!!status.busy} onClick={() => run('deposit')}><ArrowDown /> Depot</button>
                        <button className="btn-secondary" disabled={!!status.busy} onClick={() => run('withdraw')}><ArrowUp /> Retrait</button>
                        <button className="btn-secondary" disabled={!!status.busy} onClick={() => run('transfer')}><Swap /> Virement</button>
                    </div>
                </div>
                <div className="panel p-5">
                    <PanelHeader title="Dernieres transactions" subtitle={`${transactions.length} operations recentes`} />
                    <div className="space-y-2">
                        {transactions.slice(0, 8).map((tx) => (
                            <div key={tx.id} className="flex items-center justify-between rounded-lg border border-slate-100 p-3 text-sm dark:border-slate-800">
                                <div>
                                    <p className="font-medium">{tx.reference}</p>
                                    <p className="text-xs text-slate-500">{tx.type} - {tx.account?.account_number}</p>
                                </div>
                                <span className={clsx('font-semibold', tx.type === 'deposit' ? 'text-emerald-500' : 'text-orange-500')}>{money(tx.amount)}</span>
                            </div>
                        ))}
                        {!transactions.length && <EmptyState message={status.loading ? 'Chargement...' : 'Aucune transaction.'} />}
                    </div>
                </div>
            </div>
        </section>
    );
}

function Reports() {
    const token = localStorage.getItem(tokenKey) || '';
    return (
        <section className="space-y-5">
            <PageTitle title="Rapports" icon={ChartLineUp} />
            <div className="grid gap-4 md:grid-cols-2">
                <ReportCard title="Transactions PDF" text="Rapport imprime des 200 dernieres operations." href={`/api/reports/transactions.pdf?token=${encodeURIComponent(token)}`} />
                <ReportCard title="Transactions Excel" text="Export CSV lisible directement dans Excel." href={`/api/reports/transactions.csv?token=${encodeURIComponent(token)}`} />
            </div>
        </section>
    );
}

function ReportCard({ title, text, href }) {
    return (
        <div className="panel p-5">
            <DownloadSimple className="mb-5 text-cyan-500" size={28} />
            <h2 className="font-semibold">{title}</h2>
            <p className="mt-2 text-sm text-slate-500">{text}</p>
            <a className="btn-primary mt-5" href={href}>Telecharger</a>
        </div>
    );
}

function Audit() {
    const [rows, setRows] = useState([]);
    const [error, setError] = useState('');
    useEffect(() => { api('/audit-logs').then((d) => setRows(d.data || [])).catch((err) => setError(err.message)); }, []);
    return (
        <section className="space-y-5">
            <PageTitle title="Audit des operations" icon={Vault} />
            {error && <Alert type="error" message={error} />}
            <div className="panel overflow-hidden">
                {rows.map((row) => (
                    <div key={row.id} className="grid gap-2 border-b border-slate-100 px-5 py-4 text-sm last:border-0 dark:border-slate-800 sm:grid-cols-[1fr_auto]">
                        <span className="font-medium">{row.event}</span>
                        <span className="text-slate-500">{new Date(row.created_at).toLocaleString('fr-FR')}</span>
                    </div>
                ))}
                {!rows.length && <EmptyState message="Aucun evenement d'audit pour le moment." />}
            </div>
        </section>
    );
}

function DataTable({ rows, columns, formatCell }) {
    return (
        <div className="panel overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900 dark:text-slate-400">
                        <tr>{columns.map((c) => <th key={c} className="whitespace-nowrap px-4 py-3">{c.replace('_', ' ')}</th>)}</tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {rows.map((row) => (
                            <tr key={row.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                                {columns.map((c) => <td key={c} className="whitespace-nowrap px-4 py-3">{cellValue(row, c, formatCell)}</td>)}
                            </tr>
                        ))}
                        {!rows.length && <tr><td colSpan={columns.length}><EmptyState message="Aucune donnee disponible." /></td></tr>}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

function cellValue(row, key, formatCell) {
    const custom = formatCell?.(row, key);
    if (custom !== null && custom !== undefined) return custom;
    if (['balance', 'principal', 'monthly_income'].includes(key)) return money(row[key]);
    if (key === 'interest_rate') return `${row[key]}%`;
    return String(row[key] ?? '');
}

function StatCard({ label, value, hint, icon: Icon }) {
    return (
        <div className="panel p-5">
            <div className="flex items-center justify-between">
                <div className="rounded-lg bg-cyan-500/10 p-2 text-cyan-500"><Icon size={22} /></div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-1 text-xs font-semibold text-emerald-500"><CaretRight size={12} /> actif</span>
            </div>
            <div className="mt-5 text-2xl font-semibold">{value}</div>
            <div className="mt-1 text-sm font-medium text-slate-500">{label}</div>
            <div className="mt-3 text-xs text-slate-400">{hint}</div>
        </div>
    );
}

function PageTitle({ title, icon: Icon, action }) {
    return (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
                <div className="rounded-lg bg-cyan-500/10 p-2 text-cyan-500"><Icon size={24} /></div>
                <div>
                    <h2 className="text-2xl font-semibold">{title}</h2>
                    <p className="text-sm text-slate-500">BANQUE+ core banking</p>
                </div>
            </div>
            {action}
        </div>
    );
}

function PanelHeader({ title, subtitle }) {
    return (
        <div className="mb-5">
            <h2 className="text-base font-semibold">{title}</h2>
            {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
        </div>
    );
}

function Alert({ type, message }) {
    const success = type === 'success';
    return (
        <div className={clsx('flex items-start gap-2 rounded-lg border p-3 text-sm', success ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200' : 'border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200')}>
            {success ? <CheckCircle size={18} /> : <WarningCircle size={18} />}
            <span>{message}</span>
        </div>
    );
}

function EmptyState({ message }) {
    return <div className="p-8 text-center text-sm text-slate-500">{message}</div>;
}

function FormGrid({ children }) {
    return <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{children}</div>;
}

function SkeletonDashboard() {
    return (
        <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="panel h-36 animate-pulse bg-slate-200 dark:bg-slate-900" />)}</div>
            <div className="panel h-96 animate-pulse bg-slate-200 dark:bg-slate-900" />
        </div>
    );
}

function TableSkeleton() {
    return <div className="panel h-72 animate-pulse bg-slate-200 dark:bg-slate-900" />;
}

createRoot(document.getElementById('root')).render(<App />);
