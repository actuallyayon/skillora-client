import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate, useParams } from 'react-router-dom';
import {
  Archive, ArrowLeftRight, BadgeCheck, Bell, CalendarDays, Check, CheckCheck, ChevronDown,
  ChevronRight, CircleDollarSign, CirclePlus, Clock3, Ellipsis, Flame, GraduationCap,
  LayoutPanelLeft, MessageSquare, Moon, Radar, Scale, Search, Settings, Sparkles, Sun,
  TrendingUp, User, UserCheck, Video, Wallet, X, Zap,
} from 'lucide-react';
import alex from '../assets/workspace-alex.jpg';
import { readSkillOfferings, skillFormats } from '../skillOfferings';
import { availableCredits, exchanges, ledger, matches, totalCredits } from './workspaceData';
import { conversations, formatSessionTime, readInbox, saveInbox } from './workspaceMessages';
import MessagesPage from './MessagesPage';
import './WorkspacePage.css';

const sections = [
  { path: '', label: 'Workspace', Icon: LayoutPanelLeft },
  { path: 'exchanges', label: 'My Exchanges', Icon: ArrowLeftRight },
  { path: 'messages', label: 'Messages', Icon: MessageSquare },
  { path: 'wallet', label: 'Wallet & Credits', Icon: Wallet },
  { path: 'offerings', label: 'Offered Skills', Icon: Archive },
  { path: 'calendar', label: 'Calendar', Icon: CalendarDays },
  { path: 'settings', label: 'Settings', Icon: Settings },
];

const preferencesKey = 'skillora.workspace';
const defaultPreferences = { theme: 'light', name: 'Alex Morgan', read: [], updates: {}, proposals: [] };

function readPreferences() {
  try {
    return { ...defaultPreferences, ...JSON.parse(localStorage.getItem(preferencesKey)) };
  } catch {
    return defaultPreferences;
  }
}

function workspacePath(path = '') {
  return path ? `/profile/${path}` : '/profile';
}

function Sidebar({ unread }) {
  function renderLink({ path, label, Icon }) {
    return (
      <NavLink key={path} to={workspacePath(path)} end>
        <Icon size={19} aria-hidden="true" />
        {label}
        {path === 'messages' && unread > 0 && <span className="workspace-badge workspace-amber">{unread}</span>}
      </NavLink>
    );
  }

  return (
    <aside className="workspace-sidebar">
      <Link to="/" className="workspace-brand">Skillora</Link>
      <nav aria-label="Workspace navigation">{sections.slice(0, -1).map(renderLink)}</nav>
      <div className="workspace-sidebar-bottom">
        <div className="workspace-tier">
          <p>Reputation Tier <strong>Level 4</strong></p>
          <progress max="5" value="4" aria-label="Reputation level">4 of 5</progress>
          <p>98% positive peer rating</p>
        </div>
        <nav aria-label="Workspace settings">{renderLink(sections.at(-1))}</nav>
      </div>
    </aside>
  );
}

function WorkspaceHeader({ preferences, unread, onToggleTheme }) {
  const navigate = useNavigate();

  function handleSearch(event) {
    event.preventDefault();
    const query = new FormData(event.currentTarget).get('search').trim();
    navigate(query ? `/explore?search=${encodeURIComponent(query)}` : '/explore');
  }

  return (
    <header className="workspace-header">
      <form role="search" onSubmit={handleSearch}>
        <button type="submit" aria-label="Search marketplace"><Search size={19} /></button>
        <input name="search" type="search" aria-label="Search skills, members, or matches" placeholder="Search skills, members, or matches…" />
      </form>
      <div className="workspace-header-actions">
        <Link to={workspacePath('wallet')} className="workspace-credit" aria-label={`${availableCredits} available credits, open wallet`}><Zap size={17} aria-hidden="true" /> <span>{availableCredits} Credits</span></Link>
        <Link to="/post-skill" className="workspace-button workspace-primary">Post a Skill</Link>
        <button type="button" className="workspace-icon-button" aria-label={preferences.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} onClick={onToggleTheme}>
          {preferences.theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        <Link to={workspacePath('messages')} className="workspace-icon-button" aria-label={`Notifications, ${unread} unread`}>
          <Bell size={20} aria-hidden="true" />{unread > 0 && <span className="workspace-notification" />}
        </Link>
        <details className="workspace-account">
          <summary aria-label="Account menu">
            <img src={alex} alt="" /><ChevronDown size={15} aria-hidden="true" />
          </summary>
          <div>
            <strong>{preferences.name}</strong>
            <Link to={workspacePath('settings')} onClick={(event) => { event.currentTarget.closest('details').open = false; }}>Settings</Link>
            <Link to="/login">Sign In</Link>
          </div>
        </details>
      </div>
    </header>
  );
}

function WorkspaceStats({ active, pending }) {
  return (
    <section className="workspace-stats" aria-label="Account summary">
      <article className="workspace-card workspace-stat workspace-stat-credit">
        <div><h2>Credit Balance</h2><span className="workspace-round workspace-amber"><CircleDollarSign size={23} /></span></div>
        <p><strong>{totalCredits}</strong> Credits</p>
        <footer><span className="workspace-text-green"><TrendingUp size={15} /> +20 this week</span><Link to="/post-skill" className="workspace-badge workspace-amber">Earn More</Link></footer>
      </article>
      <article className="workspace-card workspace-stat workspace-stat-exchanges">
        <div><h2>Active Exchanges</h2><span className="workspace-round workspace-violet"><ArrowLeftRight size={22} /></span></div>
        <p><strong>{active}</strong> in Progress</p>
        <footer><span><i /> {pending} sessions pending sign-off</span></footer>
      </article>
      <article className="workspace-card workspace-stat workspace-stat-streak">
        <div><h2>Current Streak</h2><span className="workspace-round workspace-red"><Flame size={23} /></span></div>
        <p><strong>14</strong> Days</p>
        <footer><progress max="21" value="14" aria-label="Progress toward 21-day streak">14 of 21 days</progress><span>Next milestone: 21-day badge</span></footer>
      </article>
      <article className="workspace-card workspace-stat workspace-stat-rating">
        <div><h2>Reputation &amp; Rating</h2><span className="workspace-round workspace-green"><BadgeCheck size={24} /></span></div>
        <p><strong>4.98</strong> <span className="workspace-star">★</span> <small>(48 reviews)</small></p>
        <footer><span className="workspace-badge workspace-text-green"><BadgeCheck size={15} /> Top 1% Super-Peer tier</span></footer>
      </article>
    </section>
  );
}

function ExchangeCard({ exchange, onAccept, onOpen }) {
  const proposed = exchange.status === 'Proposed 1:1 Swap';
  const confirmed = exchange.status === 'Confirmed';
  const PeerIcon = proposed ? GraduationCap : User;
  const TimeIcon = proposed ? CalendarDays : Clock3;
  const NoteIcon = proposed ? ArrowLeftRight : CircleDollarSign;

  return (
    <article id={exchange.id} className={`workspace-card workspace-exchange ${proposed ? 'is-proposed' : confirmed ? 'is-confirmed' : ''}`}>
      <div className="workspace-peer-avatar">
        {exchange.avatar ? <img src={exchange.avatar} alt="" /> : <User size={23} aria-hidden="true" />}
        {confirmed && <span className="workspace-avatar-status"><Check size={13} aria-hidden="true" /></span>}
      </div>
      <div className="workspace-exchange-details">
        <div className="workspace-exchange-title">
          <h3>{exchange.title}</h3>
          <span className={`workspace-badge workspace-status ${confirmed ? 'workspace-green' : proposed ? 'workspace-amber' : 'workspace-violet'}`}>{exchange.status}</span>
          <span className="workspace-badge">{exchange.format}</span>
        </div>
        <div className="workspace-exchange-meta">
          <span><PeerIcon size={16} aria-hidden="true" /> {proposed ? 'Teaching ' : ''}{exchange.peer}</span>
          {exchange.time && <span><TimeIcon size={16} aria-hidden="true" /> {exchange.time}</span>}
        </div>
        {exchange.note && <p className={`workspace-exchange-note ${proposed ? 'workspace-text-green' : ''}`}><NoteIcon size={17} aria-hidden="true" /> {exchange.note}</p>}
      </div>
      <div className="workspace-exchange-actions">
        {proposed ? (
          <>
            <button className="workspace-button workspace-secondary" onClick={() => onOpen({ kind: 'proposal', exchange })}>Counter Offer</button>
            <button className="workspace-button workspace-primary" onClick={() => onAccept(exchange.id)}>Accept Swap</button>
          </>
        ) : (
          <>
            <button className="workspace-button workspace-secondary" aria-label={`Details for ${exchange.title}`} onClick={() => onOpen({ kind: 'details', exchange })}><Ellipsis size={19} /></button>
            {confirmed && <button className="workspace-button workspace-primary" onClick={() => onOpen({ kind: 'room', exchange })}><Video size={17} /> Join Room</button>}
          </>
        )}
      </div>
    </article>
  );
}

function CreditsChart() {
  const [selected, setSelected] = useState({ index: ledger.length - 1, series: 'earned' });
  const current = ledger.at(-1);

  function downloadLedger() {
    const contents = ['Month,Earned,Spent,Net', ...ledger.map(({ month, earned, spent }) => [month, earned, spent, earned - spent].join(','))].join('\r\n');
    const url = URL.createObjectURL(new Blob([contents], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'skillora-audit-ledger.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <section className="workspace-card workspace-chart" aria-labelledby="credit-chart-title">
      <header className="workspace-section-header">
        <div><h2 id="credit-chart-title">Credits &amp; Barter Velocity</h2><p>Credits earned through teaching vs spent on learning (May – Oct)</p></div>
        <div className="workspace-legend"><span><i /> Earned (Teaching)</span><span><i /> Spent (Learning)</span></div>
      </header>
      <div className="workspace-bars">
        {ledger.map((month, index) => (
          <div className="workspace-bar-group" key={month.month}>
            {['earned', 'spent'].map((series) => {
              const active = selected.index === index && selected.series === series;
              return (
                <button
                  key={series}
                  type="button"
                  className={`workspace-bar workspace-bar-${series}`}
                  style={{ '--bar-height': `${month[series] / 120 * 100}%` }}
                  aria-label={`${month.month}, ${month[series]} credits ${series}`}
                  aria-pressed={active}
                  onClick={() => setSelected({ index, series })}
                  onFocus={() => setSelected({ index, series })}
                >
                  {active && <span aria-hidden="true">{series === 'earned' ? '+' : '−'}{month[series]}</span>}
                </button>
              );
            })}
            <span className={`workspace-month${month === current ? ' is-current' : ''}`}>{month.month}{month === current && ' (Now)'}</span>
          </div>
        ))}
      </div>
      <div className="workspace-ledger">
        <p><span className="workspace-round workspace-green"><Scale size={20} aria-hidden="true" /></span><span>Net barter surplus: <strong className="workspace-text-green">+{current.earned - current.spent} Credits</strong> over the last 30 days.</span></p>
        <button type="button" className="workspace-text-link" onClick={downloadLedger}>Download Audit Ledger</button>
      </div>
    </section>
  );
}

function ActivityStream({ onOpen, exchange }) {
  const activities = [
    { Icon: UserCheck, tone: 'green', text: <><strong>Elena Vance</strong> accepted your exchange request.</>, time: '15m ago', action: <button className="workspace-text-link" onClick={() => onOpen({ kind: 'details', exchange })}>View Swap</button> },
    { Icon: Zap, tone: 'amber', text: <>You earned <strong className="workspace-text-amber">+20 Credits</strong> tutoring Marcus K.</>, time: '2h ago', action: <span className="workspace-text-green">Credited</span> },
    { Icon: Sparkles, tone: 'violet', text: <>AI Match Found: <strong className="workspace-text-link">96% match</strong> with Dev Patel for Docker &amp; DevOps.</>, time: 'Yesterday', action: <Link to="/ai-matches" className="workspace-text-link">Review Match</Link> },
  ];

  return (
    <section className="workspace-card workspace-activity">
      <header className="workspace-section-header"><h2>Activity Stream</h2><CheckCheck size={23} aria-hidden="true" /></header>
      <ul>{activities.map(({ Icon, tone, text, time, action }) => (
        <li key={time}>
          <span className={`workspace-round workspace-${tone}`}><Icon size={19} aria-hidden="true" /></span>
          <div><p>{text}</p><div><span>{time}</span>{action}</div></div>
        </li>
      ))}</ul>
    </section>
  );
}

function MatchingRadar({ proposals, onOpen }) {
  return (
    <section className="workspace-card workspace-radar">
      <header className="workspace-section-header"><h2><Radar size={24} aria-hidden="true" /> Matching Radar</h2><span className="workspace-badge workspace-violet">{matches.length} Live</span></header>
      <p>Compatible peers seeking your skills in exchange for what you want to learn.</p>
      {matches.map((match, index) => {
        const proposed = proposals.some(({ source }) => source === match.id);
        return (
          <article key={match.id}>
            <header>
              <img src={match.avatar} alt="" />
              <div><h3>{match.name}</h3><p><strong className="workspace-star">★ {match.rating}</strong> · {match.role}</p></div>
              <span className="workspace-badge workspace-green">{match.score}% Match</span>
            </header>
            <dl><dt>They offer:</dt><dd>{match.offers}</dd><dt>They need:</dt><dd>{match.needs}</dd></dl>
            <button className={`workspace-button ${index === 0 ? 'workspace-primary' : 'workspace-secondary'}`} disabled={proposed} onClick={() => onOpen({ kind: 'proposal', match })}>
              {proposed ? <Check size={17} /> : <Zap size={17} />} {proposed ? 'Proposal Saved' : '1-Click Propose'}
            </button>
          </article>
        );
      })}
    </section>
  );
}

function DeviceTest() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const mounted = useRef(false);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  async function startTest() {
    setBusy(true);
    setStatus('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      if (!mounted.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      videoRef.current.srcObject = stream;
      setStatus('Camera preview and microphone input are active.');
    } catch {
      if (mounted.current) setStatus('Camera or microphone unavailable. Check your browser permissions and connected devices.');
    } finally {
      if (mounted.current) setBusy(false);
    }
  }

  return (
    <div className="workspace-dialog-content">
      <video ref={videoRef} autoPlay playsInline muted aria-label="Local camera preview" />
      <button className="workspace-button workspace-primary" onClick={startTest} disabled={busy || !!streamRef.current}>{busy ? 'Waiting for permissions…' : 'Start device test'}</button>
      <p role="status">{status}</p>
    </div>
  );
}

function WorkspaceDialog({ modal, onClose, onSave, error }) {
  const ref = useRef(null);
  useEffect(() => { ref.current.showModal(); }, []);

  const { kind, exchange, match } = modal;
  const heading = kind === 'devices' ? 'Test Audio & Video'
    : kind === 'room' ? 'Join Room'
    : kind === 'details' ? exchange.title
    : exchange ? 'Counter Offer' : match ? `Propose a Swap with ${match.name}` : 'New Swap Request';

  return (
    <dialog ref={ref} className="workspace-dialog workspace-card" aria-labelledby="workspace-dialog-title" onClose={onClose}>
      <header className="workspace-section-header">
        <h2 id="workspace-dialog-title">{heading}</h2>
        <button type="button" className="workspace-icon-button" aria-label="Close dialog" onClick={() => ref.current.close()}><X size={20} /></button>
      </header>
      {kind === 'devices' && <DeviceTest />}
      {(kind === 'room' || kind === 'details') && (
        <div className="workspace-dialog-content">
          <p><strong>{exchange.title}</strong> with {exchange.peer}</p>
          <p>{exchange.time || exchange.status}</p>
          {kind === 'room' ? <p>This demo has no live meeting link for the session.</p> : <p>{exchange.note}</p>}
        </div>
      )}
      {kind === 'proposal' && (
        <form className="workspace-dialog-content" onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const proposal = { title: data.get('learn').trim(), peer: data.get('peer').trim(), offer: data.get('offer').trim() };
          if (Object.values(proposal).some((value) => !value)) return;
          if (onSave(proposal, modal)) ref.current.close();
        }}>
          <label>Exchange partner<input name="peer" required maxLength={80} defaultValue={exchange?.peer || match?.name || ''} /></label>
          <label>What you want to learn<input name="learn" required maxLength={120} defaultValue={match?.offers || (exchange ? 'UX Auditing' : '')} /></label>
          <label>What you can teach<input name="offer" required maxLength={120} defaultValue={match?.needs || exchange?.title || ''} /></label>
          <button className="workspace-button workspace-primary" type="submit">Save Swap Request</button>
          {error && <p role="alert">{error}</p>}
        </form>
      )}
    </dialog>
  );
}

export default function WorkspacePage() {
  const { '*': path } = useParams();
  const section = sections.find((item) => item.path === path) ?? sections[0];
  const [preferences, setPreferences] = useState(readPreferences);
  const [inbox, setInbox] = useState(readInbox);
  const [modal, setModal] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [dialogError, setDialogError] = useState('');
  const [offerings] = useState(readSkillOfferings);
  const inMessages = section.path === 'messages';
  const unread = conversations.reduce((count, { id, unread }) => count + (preferences.read.includes(id) || inbox.archived[id] ? 0 : unread || 0), 0);
  const exchangeList = exchanges.map((exchange) => ({ ...exchange, ...preferences.updates[exchange.id] })).concat(preferences.proposals);
  const scheduled = exchangeList.filter(({ status, time }) => status === 'Confirmed' && time);
  const pending = exchangeList.filter(({ status }) => status === 'Pending Sign-off').length;
  const active = exchangeList.filter(({ status }) => status === 'Confirmed' || status === 'Pending Sign-off').length;
  const messageSessions = Object.entries(inbox.sessions);

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [path]);

  function savePreferences(updates, message = '', onError = setFeedback) {
    const next = { ...preferences, ...updates };
    try {
      localStorage.setItem(preferencesKey, JSON.stringify(next));
      setPreferences(next);
      setFeedback(message);
      return true;
    } catch {
      onError('Browser storage is unavailable. Try again after enabling it.');
      return false;
    }
  }

  function saveProposal(proposal, { match, exchange }) {
    if (exchange) {
      return savePreferences({ updates: { ...preferences.updates, [exchange.id]: {
        status: 'Counter Offer Saved', note: `Teach ${proposal.offer} in exchange for ${proposal.title}`, peer: proposal.peer,
      } } }, 'Counter offer saved in this browser.', setDialogError);
    }
    const newExchange = {
      ...proposal,
      id: match?.id || `proposal-${Date.now()}`,
      source: match?.id,
      avatar: match?.avatar,
      status: 'Draft Request',
      format: 'Direct Swap',
      note: `You offer: ${proposal.offer}`,
    };
    return savePreferences({ proposals: [...preferences.proposals, newExchange] }, 'Swap request saved in this browser.', setDialogError);
  }

  function acceptSwap(id) {
    savePreferences({ updates: { ...preferences.updates, [id]: { status: 'Confirmed' } } }, 'Swap confirmed in this browser.');
  }

  function updateInbox(updates) {
    const next = { ...inbox, ...updates };
    try {
      saveInbox(next);
      setInbox(next);
      return true;
    } catch {
      return false;
    }
  }

  function markConversationRead(id) {
    if (!preferences.read.includes(id) && conversations.some((contact) => contact.id === id && contact.unread)) {
      savePreferences({ read: [...preferences.read, id] });
    }
  }

  const exchangeActions = { onAccept: acceptSwap, onOpen: setModal };

  return (
    <div className={`workspace${preferences.theme === 'dark' ? ' workspace-dark' : ''}${inMessages ? ' workspace--inbox' : ''}`}>
      <Sidebar unread={unread} />
      <div className="workspace-body">
        <WorkspaceHeader preferences={preferences} unread={unread} onToggleTheme={() => savePreferences({ theme: preferences.theme === 'dark' ? 'light' : 'dark' })} />
        {inMessages ? (
          <MessagesPage inbox={inbox} firstName={preferences.name.split(' ')[0]} read={preferences.read} onRead={markConversationRead} onUpdate={updateInbox} />
        ) : <main className="workspace-main">
          <div className="workspace-feedback" role="status">{feedback}</div>
          {!section.path && (
            <>
              <section className="workspace-hero">
                <div><h1>Welcome back, {preferences.name.split(' ')[0]} <span aria-hidden="true">👋</span></h1>
                  <p><i /> {scheduled.length} upcoming {scheduled.length === 1 ? 'session' : 'sessions'}{scheduled.length > 0 && <> · <strong>{scheduled[0].time}</strong> with {scheduled[0].peer}</>}</p>
                </div>
                <div className="workspace-hero-actions">
                  <button className="workspace-button workspace-glass" onClick={() => setModal({ kind: 'devices' })}><Video size={19} /> Test Audio &amp; Video</button>
                  <button className="workspace-button workspace-orange" onClick={() => setModal({ kind: 'proposal' })}><CirclePlus size={18} /> New Swap Request</button>
                </div>
              </section>
              <WorkspaceStats active={active} pending={pending} />
              <div className="workspace-columns">
                <div>
                  <section className="workspace-exchange-section">
                    <header className="workspace-section-header">
                      <div><h2>Upcoming &amp; Active Exchanges</h2><p>Manage scheduled sessions and skill swaps.</p></div>
                      <Link to={workspacePath('exchanges')} className="workspace-text-link">View All ({exchangeList.length}) <ChevronRight size={16} /></Link>
                    </header>
                    <div className="workspace-exchange-list">
                      {exchangeList.slice(0, 2).map((exchange) => <ExchangeCard key={exchange.id} exchange={exchange} {...exchangeActions} />)}
                    </div>
                  </section>
                  <CreditsChart />
                </div>
                <div>
                  <ActivityStream onOpen={setModal} exchange={exchangeList[0]} />
                  <MatchingRadar proposals={preferences.proposals} onOpen={setModal} />
                </div>
              </div>
            </>
          )}
          {section.path && <h1 className="workspace-page-title">{section.label}</h1>}
          {section.path === 'exchanges' && (
            <div className="workspace-exchange-list">
              {exchangeList.map((exchange) => <ExchangeCard key={exchange.id} exchange={exchange} {...exchangeActions} />)}
            </div>
          )}
          {section.path === 'wallet' && (
            <><p className="workspace-wallet-summary"><strong>{availableCredits} Credits</strong> available of {totalCredits} total.</p><CreditsChart /></>
          )}
          {section.path === 'offerings' && (
            <div className="workspace-card workspace-subpage">
              {offerings.length > 0 ? <ul>{offerings.map((offering) => <li key={offering.id}><Link to={`/explore?listing=${offering.id}`}><strong>{offering.title}</strong></Link> · {skillFormats[offering.format]}</li>)}</ul> : <p>You haven’t published any skills in this browser yet.</p>}
              <Link to="/post-skill" className="workspace-button workspace-primary">Post a Skill</Link>
            </div>
          )}
          {section.path === 'calendar' && (
            <div className="workspace-card workspace-subpage">
              {scheduled.length || messageSessions.length ? (
                <ul>
                  {scheduled.map((exchange) => <li key={exchange.id}><strong>{exchange.time}</strong> · {exchange.title} with {exchange.peer}</li>)}
                  {messageSessions.map(([id, session]) => <li key={id}><strong>{formatSessionTime(session)}</strong> · Exchange with {session.name} ({session.duration} minutes)</li>)}
                </ul>
              ) : <p>No confirmed sessions on your calendar.</p>}
            </div>
          )}
          {section.path === 'settings' && (
            <form className="workspace-card workspace-subpage workspace-settings" onSubmit={(event) => {
              event.preventDefault();
              const name = new FormData(event.currentTarget).get('name').trim();
              if (name) savePreferences({ name }, 'Profile settings saved in this browser.');
            }}>
              <label>Display name<input name="name" defaultValue={preferences.name} required maxLength={60} /></label>
              <button className="workspace-button workspace-primary">Save Settings</button>
            </form>
          )}
        </main>}
      </div>
      {modal && <WorkspaceDialog modal={modal} onClose={() => { setModal(null); setDialogError(''); }} onSave={saveProposal} error={dialogError} />}
    </div>
  );
}
