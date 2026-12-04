import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive, ArchiveRestore, ArrowLeft, ArrowLeftRight, Box, CalendarCheck, CalendarDays,
  CheckCheck, Code, EllipsisVertical, File, FolderOpen, MessageSquare, Paperclip, Search,
  Send, Smile, Sparkles, SquarePen, User, X, Zap,
} from 'lucide-react';
import { conversations, formatSessionTime, newContacts } from './workspaceMessages';
import './MessagesPage.css';

const filters = [
  { id: 'all', label: 'All' },
  { id: 'exchange', label: 'Active Exchanges' },
  { id: 'archived', label: 'Archived' },
];
const emojis = ['👋', '👍', '🙌', '🎉', '😊', '💜'];
const maxAttachmentBytes = 250 * 1024;

function Avatar({ contact, presence = false }) {
  return (
    <span className="inbox-avatar">
      {contact.avatar ? <img src={contact.avatar} alt="" /> : <User size={21} aria-hidden="true" />}
      {presence && <span className={contact.online ? 'is-online' : ''} aria-hidden="true" />}
    </span>
  );
}

function formatMessageTime(sentAt) {
  return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(sentAt);
}

function ConversationList({ threads, current, inbox, read, filter, setFilter, onSelect, onCompose }) {
  const [query, setQuery] = useState('');
  const active = threads.filter(({ id }) => !inbox.archived[id]);
  const activeExchanges = active.filter(({ exchange }) => exchange).length;
  const term = query.trim().toLowerCase();
  const visible = (filter === 'archived' ? threads.filter(({ id }) => inbox.archived[id]) : active)
    .filter((contact) => filter !== 'exchange' || contact.exchange)
    .filter(({ name, role, exchange }) => [name, role, exchange].some((value) => value?.toLowerCase().includes(term)))
    .sort((first, second) => (inbox.messages[second.id]?.at(-1)?.sentAt || 0) - (inbox.messages[first.id]?.at(-1)?.sentAt || 0));

  return (
    <section className="inbox-conversations" aria-labelledby="inbox-heading">
      <header>
        <div className="inbox-list-heading">
          <h1 id="inbox-heading">Conversations</h1>
          <span className="workspace-badge workspace-violet">{active.length} Active</span>
          <button type="button" className="workspace-icon-button" onClick={onCompose} aria-label="New conversation"><SquarePen size={21} /></button>
        </div>
        <label className="inbox-search"><Search size={18} aria-hidden="true" /><input type="search" aria-label="Search conversations or skills" placeholder="Search conversations, skills…" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
        <div className="inbox-filters" aria-label="Filter conversations">
          {filters.map(({ id, label }) => (
            <button type="button" key={id} aria-pressed={filter === id} onClick={() => setFilter(id)}>
              {label}{id === 'all' && ` (${active.length})`}{id === 'exchange' && ` (${activeExchanges})`}
            </button>
          ))}
        </div>
      </header>
      <div className="inbox-list">
        {!visible.length && <p>{term ? 'No conversations match your search.' : filter === 'archived' ? 'No archived conversations.' : 'No conversations in this view.'}</p>}
        {visible.map((contact) => {
          const lastSent = inbox.messages[contact.id]?.at(-1);
          const lastMessage = lastSent || contact.history.at(-1);
          const unread = read.includes(contact.id) ? 0 : contact.unread;
          return (
            <button type="button" key={contact.id} className="inbox-contact" aria-pressed={contact.id === current?.id} onClick={() => onSelect(contact)}>
              <Avatar contact={contact} presence />
              <span className="inbox-contact-copy">
                <strong>{contact.name}</strong>
                <span className="inbox-contact-role">{contact.role}</span>
                <span className="inbox-contact-preview">{lastSent && 'You: '}{lastMessage?.text || (lastMessage?.files?.length ? lastMessage.files[0].name : 'Start a conversation')}</span>
              </span>
              <span className="inbox-contact-meta">
                <span>{lastSent ? formatMessageTime(lastSent.sentAt) : contact.time}</span>
                {!!unread ? <span className="inbox-unread" aria-label={`${unread} unread messages`}>{unread}</span>
                  : contact.badge ? <span className="workspace-badge">{contact.badge}</span>
                  : lastSent || contact.exchange ? <CheckCheck size={15} aria-hidden="true" /> : null}
              </span>
            </button>
          );
        })}
      </div>
      <footer><span /> Messages saved in this browser</footer>
    </section>
  );
}

function FileLink({ attachment }) {
  return <a className="inbox-file" download={attachment.name} href={`data:application/octet-stream;base64,${attachment.content}`}><File size={16} aria-hidden="true" />{attachment.name}</a>;
}

function MessageText({ text }) {
  const sections = text.split(/(```[\s\S]*?```)/);
  return sections.map((section, index) => {
    if (!section) return null;
    if (index % 2) return <pre key={index}><code>{section.slice(3, -3).replace(/^\n|\n$/g, '')}</code></pre>;
    return <p key={index}>{section.split(/(https?:\/\/[^\s<]+)/g).map((part, position) => (
      position % 2 ? <a key={position} href={part} target="_blank" rel="noreferrer">{part}</a> : part
    ))}</p>;
  });
}

function Message({ contact, message, firstName }) {
  const mine = message.mine || message.sentAt;
  return (
    <article className={`inbox-message${mine ? ' is-mine' : ''}`}>
      {mine ? <span className="inbox-avatar inbox-initials" aria-hidden="true">{firstName.slice(0, 2).toUpperCase()}</span> : <Avatar contact={contact} />}
      <div>
        <header><strong>{mine ? `${firstName} (You)` : contact.name}</strong><span>{message.sentAt ? formatMessageTime(message.sentAt) : message.time}</span></header>
        <div className="inbox-bubble">
          {message.text && <MessageText text={message.text} />}
          {message.files?.map((attachment, index) => <FileLink key={index} attachment={attachment} />)}
        </div>
        {mine && <p className="inbox-delivery">{message.sentAt ? 'Saved locally' : 'Delivered'} <CheckCheck size={15} aria-hidden="true" /></p>}
      </div>
    </article>
  );
}

function SessionCard({ contact, session, onAccept, onSchedule }) {
  const proposal = session || contact.proposal;
  if (!proposal) return null;

  return (
    <section className="inbox-session">
      <header>
        <span className="workspace-round workspace-amber"><CalendarCheck size={22} aria-hidden="true" /></span>
        <h3>{session ? 'Exchange Session' : 'Exchange Session Proposal'}</h3>
        <span className="workspace-badge workspace-green">{session ? 'Saved to Calendar' : 'Pending Confirmation'}</span>
      </header>
      <dl>
        <div><dt>Scheduled date &amp; time</dt><dd>{formatSessionTime(proposal)}</dd></div>
        <div><dt>Duration</dt><dd>{proposal.duration} minutes</dd></div>
      </dl>
      <div className="inbox-session-actions">
        {session && <Link className="workspace-button workspace-secondary" to="/profile/calendar">Open Calendar</Link>}
        <button type="button" className="workspace-button workspace-secondary" onClick={onSchedule}>{session ? 'Reschedule' : 'Suggest a Time'}</button>
        {!session && <button type="button" className="workspace-button workspace-primary" onClick={onAccept}>Accept Session</button>}
      </div>
    </section>
  );
}

function Composer({ archived, onSend }) {
  const [text, setText] = useState('');
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [showEmojis, setShowEmojis] = useState(false);
  const input = useRef(null);
  const attachmentInput = useRef(null);
  const tokenInput = useRef(null);

  async function addFiles(event, tokenOnly = false) {
    const selected = [...event.target.files];
    event.target.value = '';
    if (!selected.length) return;
    setError('');
    if (selected.length + files.length > 3 || selected.some((file) => file.size > maxAttachmentBytes)) {
      setError('Choose up to 3 files, each no larger than 250 KB.');
      return;
    }
    setBusy(true);
    try {
      const attachments = await Promise.all(selected.map(async (file) => {
        if (tokenOnly) JSON.parse(await file.text());
        const content = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onerror = reject;
          reader.onload = () => resolve(reader.result.split(',')[1]);
          reader.readAsDataURL(file);
        });
        return { name: file.name, content };
      }));
      setFiles((current) => [...current, ...attachments]);
    } catch {
      setError(tokenOnly ? 'Choose a valid JSON token file.' : 'The selected file could not be read.');
    } finally {
      setBusy(false);
    }
  }

  function insertText(insert, selectsMiddle = false) {
    const start = input.current.selectionStart;
    const end = input.current.selectionEnd;
    const entry = selectsMiddle ? `\`\`\`\n${text.slice(start, end)}\n\`\`\`` : insert;
    const next = text.slice(0, start) + entry + text.slice(end);
    if (next.length > 4000) return;
    setText(next);
    requestAnimationFrame(() => {
      input.current?.focus();
      input.current?.setSelectionRange(start + (selectsMiddle ? 4 : entry.length), selectsMiddle ? start + 4 + end - start : start + entry.length);
    });
  }

  function send(event) {
    event.preventDefault();
    const trimmed = text.trim();
    if (busy || (!trimmed && !files.length)) return;
    if (onSend({ text: trimmed, files, sentAt: Date.now() })) {
      setText('');
      setFiles([]);
      setError('');
      setShowEmojis(false);
      input.current.focus();
    } else {
      setError('The message could not be saved. Browser storage may be full.');
    }
  }

  if (archived) return <footer className="inbox-archived-message">Restore this conversation to reply.</footer>;

  return (
    <footer className="inbox-composer">
      <form onSubmit={send}>
        <textarea ref={input} aria-label="Message" placeholder="Type your message or share a link/repo…" rows={2} maxLength={4000} value={text} onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              event.currentTarget.form.requestSubmit();
            }
          }} />
        {files.length > 0 && <ul className="inbox-attachments">
          {files.map((file, index) => <li key={index}><File size={15} aria-hidden="true" />{file.name}<button type="button" aria-label={`Remove ${file.name}`} onClick={() => setFiles((current) => current.filter((_, position) => position !== index))}><X size={14} /></button></li>)}
        </ul>}
        <div className="inbox-composer-tools">
          <input ref={attachmentInput} type="file" hidden multiple onChange={addFiles} />
          <input ref={tokenInput} type="file" accept=".json,application/json" hidden onChange={(event) => addFiles(event, true)} />
          <button type="button" className="workspace-icon-button" aria-label="Attach files" disabled={busy} onClick={() => attachmentInput.current.click()}><Paperclip size={19} /></button>
          <button type="button" className="workspace-icon-button" aria-label="Insert code block" onClick={() => insertText('', true)}><Code size={20} /></button>
          <div className="inbox-emoji">
            <button type="button" className="workspace-icon-button" aria-label="Add emoji" aria-expanded={showEmojis} onClick={() => setShowEmojis(!showEmojis)}><Smile size={20} /></button>
            {showEmojis && <div>{emojis.map((emoji) => <button key={emoji} type="button" onClick={() => { insertText(emoji); setShowEmojis(false); }}>{emoji}</button>)}</div>}
          </div>
          <button type="button" className="inbox-token" title="Share Token File" aria-label="Share Token File" disabled={busy} onClick={() => tokenInput.current.click()}><Box size={19} aria-hidden="true" /><span>Share Token File</span></button>
          <span className="inbox-enter">Press Enter ↵ to send</span>
          <button type="submit" className="workspace-button workspace-primary inbox-send" aria-label="Send message" disabled={busy || (!text.trim() && !files.length)}><Send size={20} /></button>
        </div>
        {error && <p className="inbox-error" role="alert">{error}</p>}
      </form>
    </footer>
  );
}

function Conversation({ contact, messages, session, archived, firstName, onBack, onDialog, onArchive, onAccept, onSend }) {
  const history = useRef(null);
  const menu = useRef(null);
  useEffect(() => {
    if (messages.length) history.current.scrollTop = history.current.scrollHeight;
  }, [messages.length]);
  const schedule = () => onDialog('schedule');

  return (
    <section className="inbox-chat" aria-label={`Conversation with ${contact.name}`}>
      <header className="inbox-chat-header">
        <button className="workspace-icon-button inbox-back" type="button" onClick={onBack} aria-label="Back to conversations"><ArrowLeft size={19} /></button>
        <Avatar contact={contact} presence />
        <div className="inbox-chat-profile">
          <div><h2>{contact.name}</h2>{contact.verified && <span className="inbox-verified">Verified Mentor</span>}</div>
          <p>{contact.exchange ? <><strong>Exchange in Progress:</strong> {contact.exchange}</> : contact.role}</p>
          {contact.rate && <span className="workspace-badge workspace-amber"><Zap size={14} aria-hidden="true" /> {contact.rate} Credits / hr</span>}
        </div>
        <div className="inbox-chat-actions">
          {!archived && <button className="workspace-button workspace-primary" type="button" onClick={schedule} aria-label="Schedule Session"><CalendarDays size={18} aria-hidden="true" /><span>Schedule Session</span></button>}
          <button className="workspace-icon-button" type="button" aria-label="Shared files" onClick={() => onDialog('files')}><FolderOpen size={20} /></button>
          <details className="inbox-menu" ref={menu}>
            <summary className="workspace-icon-button" aria-label="Conversation actions"><EllipsisVertical size={20} /></summary>
            <div><button type="button" onClick={() => { menu.current.open = false; onArchive(); }}>{archived ? <ArchiveRestore size={16} /> : <Archive size={16} />}{archived ? 'Restore conversation' : 'Archive conversation'}</button></div>
          </details>
        </div>
      </header>
      <div ref={history} className="inbox-history" role="log" aria-label="Message history">
        {contact.history.length > 0 && <p className="inbox-date">{contact.id === 'elena' ? 'October 24' : contact.time}</p>}
        {!contact.history.length && !messages.length && <p className="inbox-date">Start a conversation with {contact.name}.</p>}
        {contact.history.map((message, index) => <Message key={index} contact={contact} message={message} firstName={firstName} />)}
        {contact.proposal && !session && !archived && (
          <aside className="inbox-assistant">
            <span><Sparkles size={25} aria-hidden="true" /></span>
            <div><h3>AI Match Assistant <span className="workspace-badge">Smart Sync</span></h3><p>{contact.name.split(' ')[0]} proposed <strong>Thursday at 2:00 PM PT.</strong> Review the session below or suggest a different time.</p></div>
          </aside>
        )}
        {!archived && <SessionCard contact={contact} session={session} onAccept={onAccept} onSchedule={schedule} />}
        {messages.length > 0 && <p className="inbox-date">Local messages</p>}
        {messages.map((message, index) => <Message key={index} contact={contact} message={message} firstName={firstName} />)}
      </div>
      <Composer archived={archived} onSend={onSend} />
    </section>
  );
}

function InboxDialog({ kind, contact, session, threads, files, error, onClose, onSelect, onSchedule }) {
  const dialog = useRef(null);
  useEffect(() => { dialog.current.showModal(); }, []);
  const title = { compose: 'New Conversation', schedule: 'Schedule Session', files: 'Shared Files' }[kind];

  return (
    <dialog ref={dialog} className="workspace-dialog workspace-card inbox-dialog" aria-labelledby="inbox-dialog-title" onClose={onClose}>
      <header className="workspace-section-header"><h2 id="inbox-dialog-title">{title}</h2><button type="button" className="workspace-icon-button" aria-label="Close dialog" onClick={() => dialog.current.close()}><X size={20} /></button></header>
      {kind === 'compose' && <ul className="inbox-dialog-list">{threads.map((person) => (
        <li key={person.id}><button type="button" onClick={() => { if (onSelect(person)) dialog.current.close(); }}><Avatar contact={person} /> <span><strong>{person.name}</strong><small>{person.role}</small></span></button></li>
      ))}</ul>}
      {kind === 'files' && (files.length ? <ul className="inbox-dialog-list">{files.map((file, index) => <li key={index}><FileLink attachment={file} /></li>)}</ul> : <p className="workspace-dialog-content">No files shared in this conversation yet.</p>)}
      {kind === 'schedule' && (
        <form className="workspace-dialog-content" onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          if (onSchedule({ date: data.get('date'), duration: Number(data.get('duration')) })) dialog.current.close();
        }}>
          <p>Save a session with {contact.name} to your workspace calendar.</p>
          <label>Date and time (local)<input name="date" type="datetime-local" required defaultValue={session?.date || ''} /></label>
          <label>Duration<select name="duration" defaultValue={session?.duration || contact.proposal?.duration || 60}><option value="30">30 minutes</option><option value="45">45 minutes</option><option value="60">60 minutes</option></select></label>
          <button type="submit" className="workspace-button workspace-primary">Save Session</button>
        </form>
      )}
      {error && <p className="inbox-error" role="alert">{error}</p>}
    </dialog>
  );
}

export default function MessagesPage({ inbox, read, firstName, onRead, onUpdate }) {
  const [currentId, setCurrentId] = useState(conversations[0].id);
  const [filter, setFilter] = useState('all');
  const [mobileChatOpen, setMobileChatOpen] = useState(false);
  const [dialog, setDialog] = useState(null);
  const [error, setError] = useState('');
  const threads = [...conversations, ...newContacts.filter(({ id }) => inbox.started.includes(id))];
  const contact = threads.find(({ id }) => id === currentId);
  const messages = inbox.messages[currentId] || [];
  const session = inbox.sessions[currentId];
  const archived = !!inbox.archived[currentId];

  function select(person) {
    setCurrentId(person.id);
    setMobileChatOpen(true);
    onRead(person.id);
  }

  function compose(person) {
    if (!threads.some(({ id }) => id === person.id) && !onUpdate({ started: [...inbox.started, person.id] })) {
      setError('The conversation could not be created in browser storage.');
      return false;
    }
    setFilter(inbox.archived[person.id] ? 'archived' : 'all');
    select(person);
    return true;
  }

  function saveSession(proposal) {
    if (onUpdate({ sessions: { ...inbox.sessions, [contact.id]: { ...proposal, name: contact.name } } })) return true;
    setError('The session could not be saved in browser storage.');
    return false;
  }

  function toggleArchive() {
    if (!onUpdate({ archived: { ...inbox.archived, [currentId]: !archived } })) {
      setError('The conversation could not be updated in browser storage.');
      return;
    }
    setError('');
    setFilter(archived ? 'all' : 'archived');
  }

  function openDialog(kind) {
    setError('');
    setDialog(kind);
  }

  return (
    <main className={`inbox-page${mobileChatOpen ? ' inbox-mobile-thread' : ''}`}>
      <ConversationList threads={threads} current={contact} inbox={inbox} read={read} filter={filter} setFilter={setFilter} onSelect={select} onCompose={() => openDialog('compose')} />
      {contact ? (
        <Conversation key={contact.id} contact={contact} messages={messages} session={session} archived={archived} firstName={firstName}
          onBack={() => setMobileChatOpen(false)} onDialog={openDialog} onArchive={toggleArchive}
          onAccept={() => saveSession(contact.proposal)}
          onSend={(message) => {
            const saved = onUpdate({ messages: { ...inbox.messages, [currentId]: [...messages, message] } });
            if (saved) onRead(currentId);
            return saved;
          }} />
      ) : <div className="inbox-empty"><MessageSquare size={28} /> Select a conversation to get started.</div>}
      {error && !dialog && <p className="inbox-notice inbox-error" role="alert">{error}</p>}
      {dialog && <InboxDialog kind={dialog} contact={contact} session={session} threads={[...conversations, ...newContacts]}
        files={messages.flatMap(({ files }) => files || [])} error={error} onClose={() => { setDialog(null); setError(''); }}
        onSelect={compose} onSchedule={saveSession} />}
    </main>
  );
}
