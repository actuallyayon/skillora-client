export const conversations = [];
export const newContacts = [];

const storageKey = 'skillora.workspace-messages';
const initialInbox = { messages: {}, archived: {}, sessions: {}, started: [] };

export function readInbox() {
  try { return { ...initialInbox, ...JSON.parse(localStorage.getItem(storageKey)) }; }
  catch { return initialInbox; }
}

export function saveInbox(inbox) {
  localStorage.setItem(storageKey, JSON.stringify(inbox));
}

export function formatSessionTime(session) {
  if (session.time) return session.time;
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(session.date));
}
