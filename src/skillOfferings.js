const storageKey = 'skillora.skill-studio';

export const skillCategories = [
  { value: 'Design & UX' },
  { value: 'Fullstack Dev', label: 'Development & Engineering' },
  { value: 'AI & Data' },
  { value: 'Languages' },
  { value: 'Business & Growth' },
  { value: 'Music & Creative' },
];

export const skillFormats = { live: 'Live 1:1 (60m)', async: 'Async Review' };

export const initialSkillDraft = {
  title: '',
  category: 'Fullstack Dev',
  format: 'live',
  meetingLink: '',
  tags: [],
  curriculum: '',
  level: 'Advanced',
  rate: 20,
  barter: true,
};

function readStudio() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) ?? {};
  } catch {
    return {};
  }
}

export function readSkillDraft() {
  return { ...initialSkillDraft, ...readStudio().draft };
}

export function saveSkillDraft(draft) {
  localStorage.setItem(storageKey, JSON.stringify({ ...readStudio(), draft }));
}

export function readSkillOfferings() {
  const { offerings } = readStudio();
  return Array.isArray(offerings) ? offerings : [];
}

export function publishSkillOffering(draft) {
  const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('');
  const offering = { ...draft, id };
  localStorage.setItem(storageKey, JSON.stringify({ offerings: [offering, ...readSkillOfferings()] }));
  return offering;
}
