import React, { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeftRight, CalendarDays, Inbox, Search, Settings, User, Wallet, BookOpen, Sun, Moon, LogOut, Sparkles } from 'lucide-react';
import { apiRequest, signOut, useAuthSession } from '../auth';
import { useTheme } from '../theme.jsx';
import SkilloraLogo from '../components/SkilloraLogo';
import { CountUp } from '../components/Motion';
import './WorkspacePage.css';

const sections = [{ id: '', label: 'Workspace', Icon: BookOpen }, { id: 'exchanges', label: 'My Exchanges', Icon: ArrowLeftRight }, { id: 'messages', label: 'Messages', Icon: Inbox }, { id: 'wallet', label: 'Wallet & Credits', Icon: Wallet }, { id: 'premium', label: 'Premium', Icon: Sparkles }, { id: 'offerings', label: 'Offered Skills', Icon: BookOpen }, { id: 'calendar', label: 'Calendar', Icon: CalendarDays }, { id: 'settings', label: 'Settings', Icon: Settings }];
const initial = { offerings: [], requests: [], messages: [], reviews: [], ledger: [], balance: 0 };

function ExchangeMessageList({ messages, requestId, userId }) {
  const listRef = useRef(null);
  const conversation = messages
    .filter((message) => message.requestId === requestId)
    .sort((first, second) => new Date(first.createdAt) - new Date(second.createdAt) || String(first.id).localeCompare(String(second.id)));
  const latestId = conversation.at(-1)?.id;

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [requestId, latestId]);

  return <div ref={listRef} className="workspace-message-list" role="log" aria-label="Exchange messages" aria-live="polite">
    {conversation.map((message) => <article key={message.id}><strong>{message.fromId === userId ? 'You' : 'Peer'}</strong><p>{message.body}</p><small>{new Date(message.createdAt).toLocaleString()}</small></article>)}
    {!conversation.length && <p>No messages yet.</p>}
  </div>;
}

export default function WorkspacePage() {
  const user = useAuthSession();
  const { '*': path = '' } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const [data, setData] = useState(initial);
  const [listings, setListings] = useState([]);
  const [selectedSkill, setSelectedSkill] = useState('');
  const [exchangeMode, setExchangeMode] = useState('barter');
  useEffect(() => {
    if (path === 'exchanges') setSelectedSkill(new URLSearchParams(location.search).get('skill') || '');
  }, [path, location.search]);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [thread, setThread] = useState('');
  const [reviewRequest, setReviewRequest] = useState(null);
  const reviewFormRef = useRef(null);
  const [billing, setBilling] = useState(null);
  const [billingError, setBillingError] = useState('');
  const [paymentVerificationTimedOut, setPaymentVerificationTimedOut] = useState(false);

  useEffect(() => { apiRequest('/me').then(({ user: account }) => { if (!account) navigate('/login', { replace: true }); }).catch(() => {}); }, [navigate]);

  async function reload() {
    try { const [workspace, marketplace] = await Promise.all([apiRequest('/workspace'), apiRequest('/skills')]); setData(workspace); setListings((marketplace.skills || []).filter((skill) => skill.ownerId !== user?.id)); setLoaded(true); }
    catch (error) { setNotice(error.message); setLoaded(true); }
  }
  useEffect(() => { if (user?.id && user.role !== 'admin') reload(); }, [user?.id, user?.role]);
  useEffect(() => {
    if (!['messages', 'exchanges', 'wallet', ''].includes(path) || !user?.id || user.role === 'admin') return undefined;
    let active = true;
    const refreshMessages = async () => {
      if (document.hidden) return;
      try {
        const workspace = await apiRequest('/workspace');
        if (active) setData(workspace);
      } catch { /* Keep the visible conversation during a temporary connection error. */ }
    };
    const timer = window.setInterval(refreshMessages, 3000);
    document.addEventListener('visibilitychange', refreshMessages);
    return () => { active = false; window.clearInterval(timer); document.removeEventListener('visibilitychange', refreshMessages); };
  }, [path, user?.id, user?.role]);
  useEffect(() => {
    if (path === 'messages' && !thread && data.requests?.length) setThread(data.requests[0].id);
  }, [path, thread, data.requests]);
  useEffect(() => {
    if (reviewRequest) reviewFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [reviewRequest]);
  async function loadBilling() {
    try {
      const params = new URLSearchParams(window.location.search);
      const sessionId = params.get('session_id');
      const sslTxn = params.get('transaction');
      const status = await apiRequest(sessionId ? `/billing/status?sessionId=${encodeURIComponent(sessionId)}` : sslTxn ? `/billing/status?sslTxn=${encodeURIComponent(sslTxn)}` : '/billing/status');
      setBilling(status);
      setBillingError('');
      if (status.paymentStatus === 'paid') setPaymentVerificationTimedOut(false);
      await reload();
      return status;
    } catch (error) { setBillingError(error.message); return null; }
  }
  useEffect(() => {
    if (!user?.id || user.role === 'admin') return undefined;
    let cancelled = false;
    let timer;
    const returnedFromCheckout = ['success', 'verification-pending'].includes(new URLSearchParams(window.location.search).get('checkout'));
    loadBilling().then((status) => {
      if (cancelled || !returnedFromCheckout || status?.paymentStatus === 'paid') return;
      let checks = 0;
      timer = window.setInterval(async () => {
        const next = await loadBilling();
        checks += 1;
        if (next?.paymentStatus === 'paid' || checks >= 10) {
          window.clearInterval(timer);
          if (checks >= 10 && next?.paymentStatus !== 'paid') setPaymentVerificationTimedOut(true);
        }
      }, 3000);
    });
    return () => { cancelled = true; window.clearInterval(timer); };
  }, [user?.id, user?.role]);
  if (!user) return <div className="workspace-loading">Loading account… <Link to="/login">Sign in</Link></div>;
  if (user.role === 'admin') return <Navigate to="/admin" replace />;

  const requests = data.requests || [];
  const active = requests.filter((request) => request.status === 'accepted');
  const selectedListing = listings.find((listing) => listing.id === selectedSkill);
  const selectedMode = selectedListing?.barter ? exchangeMode : 'credits';
  const title = sections.find((item) => item.id === path)?.label || 'Workspace';
  async function submit(event, endpoint, after) { event.preventDefault(); const form = event.currentTarget; const values = Object.fromEntries(new FormData(form)); if (endpoint === '/swaps' && values.scheduledAt) values.scheduledAt = new Date(values.scheduledAt).toISOString(); setBusy(true); setNotice(''); try { await apiRequest(endpoint, { method: 'POST', body: JSON.stringify(values) }); form.reset(); setNotice('Saved successfully.'); if (after) after(); await reload(); } catch (error) { setNotice(error.message); } finally { setBusy(false); } }
  async function respond(id, status, meetingLink) { setBusy(true); try { await apiRequest(`/swaps/${id}`, { method: 'PATCH', body: JSON.stringify({ status, ...(meetingLink ? { meetingLink } : {}) }) }); await reload(); } catch (error) { setNotice(error.message); } finally { setBusy(false); } }
  async function submitReview(event) { event.preventDefault(); const values = new FormData(event.currentTarget); setBusy(true); setNotice(''); try { await apiRequest('/reviews', { method: 'POST', body: JSON.stringify({ requestId: reviewRequest.id, rating: Number(values.get('rating')), quote: values.get('quote'), publish: values.get('publish') === 'on' }) }); setReviewRequest(null); setNotice('Review saved.'); await reload(); } catch (error) { setNotice(error.message); } finally { setBusy(false); } }
  async function upload(event) { const file = event.target.files?.[0]; if (!file) return; if (!['image/png','image/jpeg','image/webp','image/gif'].includes(file.type) || file.size > 5 * 1024 * 1024) { setNotice('Choose PNG, JPG, WEBP, or GIF under 5 MB.'); return; } setBusy(true); try { const image = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(file); }); await apiRequest('/profile/avatar', { method: 'POST', body: JSON.stringify({ image }) }); window.location.reload(); } catch (error) { setNotice(error.message); setBusy(false); } }
  async function logout() { await signOut(); window.location.assign('/login'); }
  async function openBilling(endpoint, body) { setBusy(true); setNotice(''); try { const { url } = await apiRequest(endpoint, { method: 'POST', ...(body ? { body: JSON.stringify(body) } : {}) }); if (!url) throw new Error('Payment provider did not return a checkout link'); window.location.assign(url); } catch (error) { setNotice(error.message); setBusy(false); } }

  return <div className={`workspace${theme === 'dark' ? ' workspace-dark' : ''}`}>
    <aside className="workspace-sidebar"><SkilloraLogo size="md" className="workspace-brand" /><nav aria-label="Workspace navigation">{sections.map(({ id, label, Icon }) => <Link key={id} to={id ? `/profile/${id}` : '/profile'} className={path === id ? 'active' : ''}><Icon size={19} />{label}</Link>)}</nav></aside>
    <div className="workspace-body"><header className="workspace-header"><form onSubmit={(event) => { event.preventDefault(); navigate(`/explore?search=${encodeURIComponent(new FormData(event.currentTarget).get('search'))}`); }}><button aria-label="Search marketplace"><Search size={19} /></button><input name="search" placeholder="Search skills…" /></form><div className="workspace-header-actions"><Link to="/post-skill" className="workspace-button workspace-primary">Post a Skill</Link><button className="workspace-icon-button" onClick={toggleTheme} aria-label="Toggle theme">{theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}</button><Link to="/profile/settings" className="workspace-icon-button" aria-label="Settings">{user.image ? <img src={user.image} alt="" className="workspace-header-avatar" /> : <User size={19} />}</Link><button className="workspace-icon-button" onClick={logout} aria-label="Sign out"><LogOut size={19} /></button></div></header>
      <main key={path} className="workspace-main page-enter"><h1 className="workspace-page-title">{path ? title : `Welcome, ${user.name || 'member'}`}</h1>{notice && <p className="workspace-feedback" role="status">{notice}</p>}{!loaded && <p>Loading your account…</p>}
        {!path && loaded && <><div className="workspace-stats"><Metric label="Published skills" value={data.offerings.length} /><Metric label="Open requests" value={requests.filter((r) => r.status === 'pending').length} /><Metric label="Accepted exchanges" value={active.length} /><Metric label="Credit balance" value={data.balance} /></div><div className="workspace-columns"><section className="workspace-card workspace-subpage"><h2>Recent exchange requests</h2><RequestList requests={requests.slice(0, 4)} user={user} respond={respond} busy={busy} /><Link to="/profile/exchanges">View all exchanges</Link></section><section className="workspace-card workspace-subpage"><h2>Get started</h2><p>Publish a skill or propose a swap with another member’s listing.</p><Link className="workspace-button workspace-primary" to="/post-skill">Post a Skill</Link><Link to="/profile/exchanges">Find an exchange</Link></section></div></>}
        {path === 'exchanges' && <><section className="workspace-card workspace-subpage"><h2>Propose an exchange</h2>{listings.length ? <form className="workspace-form" onSubmit={(e) => submit(e, '/swaps')}><label>Published skill<select name="skillId" required value={selectedSkill} onChange={(e) => setSelectedSkill(e.target.value)}><option value="">Choose a listing</option>{listings.map((skill) => <option key={skill.id} value={skill.id}>{skill.title} — {skill.ownerName}</option>)}</select></label><label>Exchange type<select name="mode" value={selectedMode} onChange={(e) => setExchangeMode(e.target.value)}><option value="credits">Pay with credits{selectedListing ? ` (${selectedListing.rate} credits)` : ''}</option>{selectedListing?.barter && <option value="barter">Direct skill swap (no credits)</option>}</select></label>{selectedMode === 'credits' && selectedListing && <p>{selectedListing.rate} credits will be reserved when the mentor accepts and transferred after both members confirm completion. Your current balance: {data.balance} credits.</p>}<label>{selectedMode === 'barter' ? 'What can you teach in return?' : 'What would you like to learn?'}<input name="offer" required maxLength={200} /></label><label>Proposed session time<input name="scheduledAt" type="datetime-local" required /></label><button className="workspace-button workspace-primary" disabled={busy}>Send request</button></form> : <p>No other members have published skills yet. <Link to="/explore">Browse marketplace</Link></p>}</section><section className="workspace-card workspace-subpage"><h2>Your requests</h2><RequestList requests={requests} user={user} respond={respond} busy={busy} reviewed={data.reviews} onReview={setReviewRequest} />{reviewRequest && <form ref={reviewFormRef} className="workspace-form" onSubmit={submitReview}><h3>Review your exchange: {reviewRequest.skillTitle}</h3><label>Rating<select name="rating" defaultValue="5" required>{[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} {rating === 1 ? 'star' : 'stars'}</option>)}</select></label><label>Your story<textarea name="quote" minLength={20} maxLength={600} required placeholder="What did you learn or teach?" /></label><label className="workspace-review-consent"><input type="checkbox" name="publish" /> Publish my name, profile image, rating, and story on the public landing page</label><div className="workspace-billing-actions"><button className="workspace-button workspace-primary" disabled={busy}>Save review</button><button type="button" className="workspace-button workspace-secondary" onClick={() => setReviewRequest(null)}>Cancel</button></div></form>}</section></>}
        {path === 'messages' && <section className="workspace-card workspace-subpage"><h2>Exchange conversations</h2>{requests.length ? <><label>Conversation<select value={thread} onChange={(e) => setThread(e.target.value)}><option value="">Select an exchange</option>{requests.map((r) => <option key={r.id} value={r.id}>{r.skillTitle} — {r.fromId === user.id ? r.toName : r.fromName}</option>)}</select></label>{thread && <>{requests.find((r) => r.id === thread && r.status === 'accepted' && r.meetingLink)?.meetingLink && <a className="workspace-button workspace-secondary" href={requests.find((r) => r.id === thread).meetingLink} target="_blank" rel="noopener noreferrer">Join live session</a>}<ExchangeMessageList messages={data.messages} requestId={thread} userId={user.id} /><form className="workspace-form" onSubmit={(e) => submit(e, '/messages')}><input type="hidden" name="requestId" value={thread} /><label>Message<textarea name="body" required maxLength={2000} /></label><button className="workspace-button workspace-primary" disabled={busy}>Send message</button></form></>}</> : <p>No exchange conversations yet. <Link to="/profile/exchanges">Start an exchange</Link></p>}</section>}
        {path === 'wallet' && <section className="workspace-card workspace-subpage"><h2>Credit balance: {data.balance}</h2>{data.ledger.length ? <ul>{data.ledger.map((entry) => <li key={entry.id}>{entry.amount > 0 ? '+' : ''}{entry.amount} credits — {entry.reason} · {new Date(entry.createdAt).toLocaleDateString()}</li>)}</ul> : <p>No credit transactions recorded.</p>}<Link to="/profile/premium">View Premium membership</Link></section>}
        {path === 'premium' && <PremiumPanel billing={billing} error={billingError} busy={busy} checkoutState={new URLSearchParams(window.location.search).get('checkout')} verificationTimedOut={paymentVerificationTimedOut} onRefresh={loadBilling} onBilling={openBilling} />}
        {path === 'offerings' && <section className="workspace-card workspace-subpage"><h2>Published skills</h2>{data.offerings.length ? <ul>{data.offerings.map((skill) => <li key={skill.id}><Link to={`/explore?listing=${skill.id}`}>{skill.title}</Link> · {skill.category}</li>)}</ul> : <p>You have not published a skill yet.</p>}<Link className="workspace-button workspace-primary" to="/post-skill">Post a Skill</Link></section>}
        {path === 'calendar' && <section className="workspace-card workspace-subpage"><h2>Accepted sessions</h2>{active.length ? <ul>{active.map((request) => <li key={request.id}>{new Date(request.scheduledAt).toLocaleString()} · {request.skillTitle} with {request.fromId === user.id ? request.toName : request.fromName}{request.meetingLink && <> · <a href={request.meetingLink} target="_blank" rel="noopener noreferrer">Join live session</a></>}</li>)}</ul> : <p>No accepted sessions yet.</p>}</section>}
        {path === 'settings' && <section className="workspace-card workspace-subpage"><h2>Account settings</h2><p>{user.name} · {user.email}</p><label>Profile image<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={upload} disabled={busy} /></label>{user.image && <img src={user.image} alt="Current profile" className="workspace-settings-avatar" />}</section>}
      </main></div>
  </div>;
}

function Metric({ label, value }) { return <article className="workspace-card workspace-stat"><h2>{label}</h2><p><strong><CountUp value={value} /></strong></p></article>; }
function PremiumPanel({ billing, error, busy, checkoutState, verificationTimedOut, onRefresh, onBilling }) {
  const active = ['active', 'trialing'].includes(billing?.subscriptionStatus);
  const isSsl = billing?.billingProvider === 'sslcommerz';
  let paymentMessage = 'Checking payment status…';
  if (billing?.proStatus === 'approved' && billing.plan === 'pro' && active) paymentMessage = isSsl ? `Premium active — paid through ${new Date(billing.paidThrough).toLocaleDateString()}.` : 'Premium active — payment confirmed and admin approved.';
  else if (billing?.paymentStatus === 'paid' && billing?.proStatus === 'pending') paymentMessage = 'Payment confirmed — awaiting admin approval.';
  else if (billing?.proStatus === 'payment_failed') paymentMessage = 'Payment failed. Update your payment method in billing settings.';
  else if (billing?.proStatus === 'rejected') paymentMessage = 'Premium request declined. Contact support about your payment.';
  else if (billing?.subscriptionStatus === 'expired') paymentMessage = 'Your paid Premium month has ended. Renew below to continue.';
  else if (billing?.subscriptionStatus === 'canceled') paymentMessage = 'Subscription cancelled.';
  else if (['success', 'verification-pending'].includes(checkoutState)) paymentMessage = verificationTimedOut ? 'Payment could not be confirmed for this account. Contact support if you were charged.' : 'Checkout returned. Verifying payment…';
  else if (checkoutState === 'cancelled') paymentMessage = 'Checkout was cancelled. No payment was confirmed.';
  else if (checkoutState === 'failed') paymentMessage = 'Payment failed. You can try again.';
  else if (billing?.hasCheckout) paymentMessage = 'Checkout started. No payment has been confirmed yet.';
  else if (billing) paymentMessage = 'Free plan — no payment has been made.';
  return <section className="workspace-card workspace-subpage">
    <h2>Skillora Premium</h2>
    <p>$9 per month. Approved Premium members receive 100 credits for each paid month, appear first in featured marketplace results, and can receive up to 10 AI matches per search; free members receive up to 3.</p>
    <p>Stripe renews automatically. SSLCOMMERZ converts $9 to BDT at checkout and requires a new payment each month. Your first 100 Premium credits are added after admin approval.</p>
    <p className="workspace-payment-status" role="status"><strong>Status:</strong> {paymentMessage}</p>
    {error && <p role="alert">Could not verify payment: {error}</p>}
    {billing && <div className="workspace-billing-actions">
      {billing.billingProvider !== 'sslcommerz' && !['active', 'trialing', 'past_due', 'incomplete'].includes(billing.subscriptionStatus) && <button type="button" className="workspace-button workspace-primary" disabled={busy} onClick={() => onBilling('/billing/checkout')}>Subscribe with Stripe — $9/month</button>}
      {billing.hasBilling && <button type="button" className="workspace-button workspace-secondary" disabled={busy} onClick={() => onBilling('/billing/portal')}>Manage billing</button>}
      <button type="button" className="workspace-button workspace-secondary" disabled={busy} onClick={onRefresh}>Refresh payment status</button>
    </div>}
    {billing?.sslcommerz?.enabled && !active && !['past_due', 'incomplete'].includes(billing.subscriptionStatus) && <form className="workspace-form workspace-ssl-form" onSubmit={(event) => { event.preventDefault(); onBilling('/billing/sslcommerz/checkout', Object.fromEntries(new FormData(event.currentTarget))); }}>
      <h3>Pay with SSLCOMMERZ</h3>
      <p>One month of Premium for $9, converted to BDT at checkout. Sandbox payments are for testing.</p>
      <div className="workspace-ssl-fields"><label>Phone number<input name="phone" type="tel" autoComplete="tel" required minLength={8} maxLength={20} /></label><label>City<input name="city" autoComplete="address-level2" required maxLength={50} /></label><label>Billing address<input name="address" autoComplete="street-address" required maxLength={50} /></label><label>Postal code<input name="postcode" autoComplete="postal-code" required maxLength={30} /></label></div>
      <button className="workspace-button workspace-primary" disabled={busy}>Pay with SSLCOMMERZ</button>
    </form>}
  </section>;
}
function RequestList({ requests, user, respond, busy, reviewed = [], onReview }) {
  return requests.length ? <ul className="workspace-request-list">{requests.map((request) => <li key={request.id}>
    <strong>{request.skillTitle}</strong>
    <p>{request.fromId === user.id ? `To ${request.toName}` : `From ${request.fromName}`} · {request.mode === 'credits' ? 'Learning goal' : 'Offering'}: {request.offer}</p>
    <p>{new Date(request.scheduledAt).toLocaleString()} · {request.status}</p>
    <p>{request.mode === 'credits' ? `${request.creditCost} credits · ${request.status === 'pending' ? 'Reserved on acceptance' : request.status === 'accepted' ? 'Reserved until both confirm' : request.status === 'completed' ? 'Transferred to mentor' : request.creditsReserved ? 'Refunded to requester' : 'No credits moved'}` : 'Direct skill swap · no credits'}</p>
    {request.toId === user.id && request.status === 'pending' && (request.format !== 'async' ? <form className="workspace-form" onSubmit={(event) => { event.preventDefault(); respond(request.id, 'accepted', new FormData(event.currentTarget).get('meetingLink')); }}><label>Google Meet or Zoom link for this session<input name="meetingLink" type="url" defaultValue={request.meetingLink || ''} placeholder="https://meet.google.com/abc-defg-hij" required maxLength={500} /></label><div><button disabled={busy}>Accept & share link</button><button type="button" disabled={busy} onClick={() => respond(request.id, 'declined')}>Decline</button></div></form> : <div><button disabled={busy} onClick={() => respond(request.id, 'accepted')}>Accept</button><button disabled={busy} onClick={() => respond(request.id, 'declined')}>Decline</button></div>)}
    {request.fromId === user.id && request.status === 'pending' && <button disabled={busy} onClick={() => respond(request.id, 'cancelled')}>Cancel</button>}
    {request.status === 'accepted' && request.meetingLink && <a className="workspace-button workspace-secondary" href={request.meetingLink} target="_blank" rel="noopener noreferrer">Join live session</a>}
    {request.status === 'accepted' && new Date(request.scheduledAt) > new Date() && <button disabled={busy} onClick={() => respond(request.id, 'cancelled')}>Cancel session</button>}
    {request.status === 'accepted' && new Date(request.scheduledAt) <= new Date() && (request.completionConfirmedBy || []).includes(user.id) && <p>Waiting for the other member to confirm completion.</p>}
    {request.status === 'accepted' && new Date(request.scheduledAt) <= new Date() && !(request.completionConfirmedBy || []).includes(user.id) && <button disabled={busy} onClick={() => respond(request.id, 'completed')}>Confirm session completed</button>}
    {request.status === 'completed' && onReview && (reviewed || []).includes(request.id) && <p>Review submitted.</p>}
    {request.status === 'completed' && onReview && !(reviewed || []).includes(request.id) && <button type="button" disabled={busy} onClick={() => onReview(request)}>Write a review</button>}
    <Link to="/profile/messages">Messages</Link>
  </li>)}</ul> : <p>No exchange requests yet.</p>;
}
