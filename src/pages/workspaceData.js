import elena from '../assets/skill-studio-mentor.jpg';
import kenji from '../assets/workspace-kenji.jpg';
import maya from '../assets/workspace-maya.jpg';
import jordan from '../assets/workspace-jordan.jpg';

export const exchanges = [
  {
    id: 'nextjs',
    title: 'Next.js 15 Deep Dive',
    peer: 'Elena Vance',
    avatar: elena,
    time: 'Today, 2:00 PM (ET)',
    status: 'Confirmed',
    format: 'Reciprocal 1h',
    note: '30 Credits in Escrow',
  },
  {
    id: 'figma',
    title: 'Figma Token Systems',
    peer: 'Kenji Sato',
    avatar: kenji,
    time: 'Friday, 10:00 AM (ET)',
    status: 'Proposed 1:1 Swap',
    format: 'You Teach',
    note: 'In Exchange for: UX Auditing',
  },
  {
    id: 'react',
    title: 'React Component Patterns',
    peer: 'Marcus K.',
    status: 'Pending Sign-off',
    format: 'You Teach',
    note: '20 Credits',
  },
  {
    id: 'docker',
    title: 'Docker & DevOps',
    peer: 'Dev Patel',
    status: 'Pending Sign-off',
    format: 'Reciprocal 1h',
    note: '25 Credits',
  },
  {
    id: 'prototyping',
    title: 'Interactive Prototyping',
    peer: 'Maya Lin',
    status: 'Completed',
    format: 'You Learn',
    note: '15 Credits',
  },
  {
    id: 'typescript',
    title: 'Practical TypeScript',
    peer: 'Jordan Blake',
    status: 'Completed',
    format: 'You Teach',
    note: '20 Credits',
  },
];

export const matches = [
  { id: 'maya', name: 'Maya Lin', avatar: maya, rating: '4.96', role: 'Staff Engineer', score: 98, offers: 'Rust Systems Architecture & Async', needs: 'Tailwind CSS & Design Tokens' },
  { id: 'jordan', name: 'Jordan Blake', avatar: jordan, rating: '5.0', role: 'ML Specialist', score: 94, offers: 'Fine-Tuning Llama 3 & RAG Pipelines', needs: 'Next.js App Router Architecture' },
];

export const ledger = [
  { month: 'May', earned: 50, spent: 35 },
  { month: 'Jun', earned: 67, spent: 56 },
  { month: 'Jul', earned: 84, spent: 45 },
  { month: 'Aug', earned: 62, spent: 73 },
  { month: 'Sep', earned: 95, spent: 62 },
  { month: 'Oct', earned: 110, spent: 45 },
];

export const availableCredits = 140;
export const totalCredits = 210;
