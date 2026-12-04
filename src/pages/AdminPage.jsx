import React, { useEffect, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { Check, CircleDollarSign, Inbox, LayoutDashboard, RefreshCw, ShieldCheck, UserRound, X } from 'lucide-react';
import { apiRequest, useAuthSession } from '../auth';
import SkilloraLogo from '../components/SkilloraLogo';
import { CountUp } from '../components/Motion';

const tabs = [
  { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
  { id: 'contacts', label: 'Contact inbox', Icon: Inbox },
  { id: 'users', label: 'User management', Icon: UserRound },
  { id: 'payments', label: 'Payments & revenue', Icon: CircleDollarSign },
];

export default function AdminPage() {
  const user = useAuthSession();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = tabs.some(({ id }) => id === searchParams.get('tab')) ? searchParams.get('tab') : 'overview';
  const selectedContactId = searchParams.get('message');
  const [data, setData] = useState({ stats: null, contacts: [], users: [], payments: [], revenue: 0, pending: 0 });
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  async function load() {
    if (user?.role !== 'admin') return;
    setRefreshing(true); setError('');
    try {
      const stats = await apiRequest('/admin/stats');
      const [contacts, users, payments] = await Promise.all([apiRequest('/admin/contacts'), apiRequest('/admin/users'), apiRequest('/admin/payments')]);
      setData({ stats: stats.stats, contacts: contacts.contacts || [], users: users.users || [], payments: payments.payments || [], revenue: payments.revenue || 0, pending: payments.pending || 0 });
    } catch (requestError) { setError(requestError.message); } finally { setRefreshing(false); }
  }

  useEffect(() => { load(); }, [user?.role]);

  async function updateContact(id, status) { try { await apiRequest(`/admin/contacts/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }); setData((current) => ({ ...current, contacts: current.contacts.map((item) => item.id === id ? { ...item, status } : item) })); } catch (requestError) { setError(requestError.message); } }
  async function updatePro(id, action) { try { await apiRequest(`/admin/users/${id}/pro`, { method: 'PATCH', body: JSON.stringify({ action }) }); await load(); } catch (requestError) { setError(requestError.message); } }
  async function updateUserStatus(id, status) { try { await apiRequest(`/admin/users/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }); await load(); } catch (requestError) { setError(requestError.message); } }
  async function deleteUser(id) { if (!window.confirm('Delete this user permanently? This cannot be undone.')) return; try { await apiRequest(`/admin/users/${id}`, { method: 'DELETE' }); await load(); } catch (requestError) { setError(requestError.message); } }

  if (!user) return <main className="min-h-screen p-8 text-center text-slate-600">Loading admin access…</main>;
  if (user.role !== 'admin') return <Navigate to="/profile" replace />;

  const stats = data.stats || {};
  return <main className="min-h-screen bg-[#f6f8fc] text-slate-900"><header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/70 px-4 py-3 backdrop-blur-xl sm:px-8"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 sm:flex-nowrap"><SkilloraLogo size="md" /><nav aria-label="Explore Skillora" className="flex w-full items-center gap-1 overflow-x-auto sm:w-auto sm:gap-2">{[['Explore Skills', '/explore'], ['AI Matches', '/ai-matches'], ['How it Works', '/how-it-works'], ['About Us', '/about'], ['View site', '/']].map(([label, path]) => <Link key={path} to={path} className="inline-flex shrink-0 whitespace-nowrap rounded-xl px-2 py-2 text-xs font-bold text-slate-600 hover:bg-white/70 hover:text-indigo-700 sm:px-3 sm:text-sm">{label}</Link>)}</nav></div></header><div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
    <header className="glass-surface rounded-3xl p-6 sm:p-8"><div className="flex flex-wrap items-start justify-between gap-5"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Skillora operations</p><h1 className="mt-2 text-3xl font-black tracking-tight">Admin dashboard</h1><p className="mt-2 text-sm text-slate-600">Manage support, members, listings, and payment approvals from live database records.</p></div><div className="flex items-center gap-2"><button type="button" onClick={load} disabled={refreshing} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/60 px-3 py-2 text-sm font-bold text-slate-700 disabled:opacity-50"><RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} /> Refresh</button></div></div></header>
    {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700">{error}</p>}
    <nav className="glass-surface flex flex-wrap gap-2 rounded-2xl p-2">{tabs.map(({ id, label, Icon }) => <button key={id} type="button" onClick={() => setSearchParams({ tab: id })} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${tab === id ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-white/70'}`}><Icon size={16} />{label}</button>)}</nav>
    <div key={tab} className="page-enter">
      {tab === 'overview' && <Overview stats={stats} data={data} />}
      {tab === 'contacts' && <Contacts contacts={data.contacts} selectedId={selectedContactId} onOpen={(id) => setSearchParams({ tab: 'contacts', message: id })} onClose={() => setSearchParams({ tab: 'contacts' })} onStatus={updateContact} />}
      {tab === 'users' && <Users users={data.users} onPro={updatePro} onStatus={updateUserStatus} onDelete={deleteUser} />}
      {tab === 'payments' && <Payments payments={data.payments} revenue={data.revenue} pending={data.pending} />}
    </div>
  </div></main>;
}

function Overview({ stats, data }) { return <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[['Members', stats.users], ['Listings', stats.skills], ['Unread support', stats.unreadContacts], ['Revenue', stats.revenue, '$', 2], ['Pending pro requests', stats.pendingPro]].map(([label, value, prefix = '', decimals = 0]) => <article key={label} className="glass-surface rounded-2xl p-5"><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-3xl font-black text-slate-900">{value == null ? '—' : <CountUp value={value} prefix={prefix} decimals={decimals} />}</p></article>)}<div className="glass-surface rounded-2xl p-5 sm:col-span-2 lg:col-span-4"><h2 className="text-lg font-extrabold">Live system state</h2><p className="mt-2 text-sm text-slate-600">{data.contacts.length} contact records, {data.users.length} member records, and {data.payments.length} payment records are currently stored.</p></div></section>; }

function Contacts({ contacts, selectedId, onOpen, onClose, onStatus }) {
  const selected = contacts.find((message) => message.id === selectedId);

  useEffect(() => {
    if (selected) document.getElementById('contact-detail')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [selected?.id]);

  return <section className="glass-surface rounded-3xl">
    <div className="border-b border-slate-200/70 p-5">
      <h2 className="text-xl font-extrabold">Contact inbox</h2>
      <p className="mt-1 text-sm text-slate-500">Messages submitted through Contact Us.</p>
    </div>
    {selectedId && !selected && contacts.length > 0 && <p className="p-5 text-sm text-slate-500">This message was not found.</p>}
    {selected && <article id="contact-detail" className="m-4 scroll-mt-24 rounded-2xl border border-indigo-200 bg-indigo-50/50 p-5 sm:m-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">{selected.topic}</p>
          <h3 className="mt-1 text-lg font-extrabold text-slate-900">Message from {selected.name}</h3>
          <p className="mt-1 text-xs text-slate-500">{selected.email || 'No reply email'} · {selected.createdAt ? new Date(selected.createdAt).toLocaleString() : 'Date unavailable'}</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close message" className="rounded-lg p-1 text-slate-600 hover:bg-indigo-100"><X size={18} /></button>
      </div>
      <p className="mt-5 whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-white/70 p-4 text-sm leading-relaxed text-slate-800">{selected.message}</p>
      <label className="mt-5 flex flex-wrap items-center gap-3 text-sm font-bold text-slate-700">Status
        <select value={selected.status} onChange={(event) => onStatus(selected.id, event.target.value)} className="h-10 rounded-xl border border-slate-200 bg-white/70 px-3 text-sm font-semibold">
          <option value="new">New</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option>
        </select>
      </label>
    </article>}
    {contacts.length === 0 ? <p className="p-6 text-sm text-slate-500">No contact messages yet.</p> : <div className="divide-y divide-slate-200/60">
      {contacts.map((message) => <article key={message.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2"><h3 className="font-bold">{message.topic}</h3><span className="rounded-full bg-indigo-100 px-2 py-1 text-xs font-bold text-indigo-700">{message.status}</span></div>
          <p className="mt-2 truncate text-sm text-slate-700">{message.message}</p>
          <p className="mt-2 text-xs text-slate-500">{message.name} · {message.email || 'No email'} · {message.createdAt ? new Date(message.createdAt).toLocaleString() : '—'}</p>
        </div>
        <button type="button" onClick={() => onOpen(message.id)} className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700">Open</button>
      </article>)}
    </div>}
  </section>;
}

function Users({ users, onPro, onStatus, onDelete }) { return <section className="glass-surface rounded-3xl"><div className="border-b border-slate-200/70 p-5"><h2 className="text-xl font-extrabold">User management</h2><p className="mt-1 text-sm text-slate-500">Manage access, Pro requests, and account records.</p></div>{users.length === 0 ? <p className="p-6 text-sm text-slate-500">No users yet.</p> : <div className="divide-y divide-slate-200/60">{users.map((member) => <article key={member.id} className="flex flex-wrap items-center justify-between gap-4 p-5"><div><p className="font-bold">{member.name || 'Unnamed member'}</p><p className="text-sm text-slate-500">{member.email}</p><p className="mt-1 text-xs font-semibold uppercase tracking-wide text-slate-400">{member.role} · {member.plan || 'free'} · pro: {member.proStatus || 'none'} · access: {member.status || 'active'}</p></div><div className="flex flex-wrap gap-2">{member.proStatus === 'pending' && <><button type="button" onClick={() => onPro(member.id, 'approve')} className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white"><Check size={14} /> Approve Pro</button><button type="button" onClick={() => onPro(member.id, 'reject')} className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700"><X size={14} /> Reject</button></>}{member.role !== 'admin' && <button type="button" onClick={() => onStatus(member.id, member.status === 'banned' ? 'active' : 'banned')} className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800">{member.status === 'banned' ? 'Unban' : 'Ban'}</button>}{member.role !== 'admin' && <button type="button" onClick={() => onDelete(member.id)} className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">Delete</button>}</div></article>)}</div>}</section>; }

function Payments({ payments, revenue, pending }) { return <section className="space-y-4"><div className="grid gap-4 sm:grid-cols-2"><article className="glass-surface rounded-2xl p-5"><p className="text-sm text-slate-500">Collected revenue</p><p className="mt-2 text-3xl font-black"><CountUp value={revenue || 0} prefix="$" decimals={2} /></p></article><article className="glass-surface rounded-2xl p-5"><p className="text-sm text-slate-500">Pending payments</p><p className="mt-2 text-3xl font-black"><CountUp value={pending || 0} /></p></article></div><div className="glass-surface rounded-3xl"><div className="border-b border-slate-200/70 p-5"><h2 className="text-xl font-extrabold">Payment records</h2><p className="mt-1 text-sm text-slate-500">Revenue is calculated from completed payment records in USD.</p></div>{payments.length === 0 ? <p className="p-6 text-sm text-slate-500">No payment records yet.</p> : <div className="divide-y divide-slate-200/60">{payments.map((payment) => <div key={payment.id} className="flex flex-wrap items-center justify-between gap-3 p-5"><div><p className="font-bold">{payment.email || payment.userId || 'Member payment'}</p><p className="text-xs text-slate-500">{payment.provider === 'sslcommerz' ? 'SSLCOMMERZ' : 'Stripe'} · {payment.createdAt ? new Date(payment.createdAt).toLocaleString() : '—'}</p></div><span className="font-black">${Number(payment.amount || 0).toFixed(2)} · {payment.status}</span></div>)}</div>}</div></section>; }
