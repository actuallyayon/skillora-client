import elena from '../assets/skill-studio-mentor.jpg';
import kenji from '../assets/workspace-kenji.jpg';
import dev from '../assets/workspace-dev.jpg';
import claire from '../assets/workspace-jordan.jpg';
import { matches } from './workspaceData';

export const conversations = [
  {
    id: 'elena',
    name: 'Elena Vance',
    avatar: elena,
    online: true,
    verified: true,
    role: 'Staff Frontend Engineer',
    exchange: 'Next.js 15 ↔ Figma Tokens',
    rate: 20,
    unread: 2,
    time: '10:24 AM',
    history: [
      { time: '10:15 AM', text: 'Hey Alex! Excited to connect. I saw your Figma token library and would love to dive into auto-layout and token exports.' },
      { time: '10:18 AM', text: 'Hi Elena! Absolutely. In return I really want to master Server Actions and caching in Next.js 15.', mine: true },
      { time: '10:22 AM', text: 'Perfect match! I have a demo app we can live-code on. Would Thursday at 2 PM PT work for a 60-minute session?' },
    ],
    proposal: { time: 'Thursday, 2:00 PM (PT)', duration: 60 },
  },
  {
    id: 'kenji',
    name: 'Kenji Sato',
    avatar: kenji,
    role: 'Japanese Coach',
    badge: 'Bilingual',
    exchange: 'Conversational Japanese ↔ Figma Tokens',
    rate: 15,
    unread: 1,
    time: 'Yesterday',
    history: [{ time: 'Yesterday', text: 'Let’s review grammar drills on Wednesday. Are there any expressions you’d like to practice?' }],
  },
  {
    id: 'dev',
    name: 'Dev Patel',
    avatar: dev,
    role: 'AI Systems Architect',
    online: true,
    time: '2d ago',
    history: [{ time: '2 days ago', text: 'Can we reschedule to 4 PM PT? I can bring a Docker example for us to work through.' }],
  },
  {
    id: 'claire',
    name: 'Claire Chen',
    avatar: claire,
    role: 'Pitch & Strategy',
    time: 'Oct 12',
    history: [{ time: 'Oct 12', text: 'Thanks for the deck review feedback!' }],
  },
  {
    id: 'marcus',
    name: 'Marcus K.',
    role: 'React Developer',
    time: 'Oct 10',
    history: [{ time: 'Oct 10', text: 'Thanks for walking me through the React component patterns!' }],
  },
];

export const newContacts = matches.map(({ id, name, avatar, role }) => ({ id, name, avatar, role, history: [] }));

const storageKey = 'skillora.workspace-messages';
const initialInbox = { messages: {}, archived: {}, sessions: {}, started: [] };

export function readInbox() {
  try {
    return { ...initialInbox, ...JSON.parse(localStorage.getItem(storageKey)) };
  } catch {
    return initialInbox;
  }
}

export function saveInbox(inbox) {
  localStorage.setItem(storageKey, JSON.stringify(inbox));
}

export function formatSessionTime(session) {
  if (session.time) return session.time;
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(session.date));
}
