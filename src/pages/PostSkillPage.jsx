import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight, BadgeCheck, CalendarPlus, CheckCircle2, ChevronDown, ChevronRight,
  Clock, Eye, Handshake, LayoutGrid, LockKeyhole, MessageSquare, Rocket, Save,
  TrendingUp, User, Video, Wallet, X, Zap,
} from 'lucide-react';
import {
  initialSkillDraft, publishSkillOffering, readSkillDraft, saveSkillDraft, skillCategories, skillFormats,
} from '../skillOfferings';
import './PostSkillPage.css';
import { apiRequest, useAuthSession } from '../auth';

const example = {
  title: 'Advanced Next.js 15 & Server Components Architecture',
  tags: ['Next.js 15', 'React 19', 'TypeScript', 'Tailwind CSS'],
  description: 'We will dissect real production implementations of Server Actions, PPR (Partial Prerendering), and cache invalidation boundaries. You will bring your repo or walk through an open-source enterprise SaaS boilerplate together to eliminate layout re-renders and improve your LCP metric.',
  outcomes: [
    'Architect cache tiers across the data cache, full route cache, and client router cache.',
    'Eliminate request waterfalls with parallel data fetching and React Suspense fallbacks.',
    'Validate Server Actions with Zod schemas and revalidation triggers.',
  ],
};

const levels = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
const bullet = /^\s*(?:[-*+] |\d+\. )(.+)$/;

function addTags(tags, entries) {
  const next = [...tags];
  for (const entry of entries) {
    const tag = entry.trim().slice(0, 35);
    if (tag && !next.some((item) => item.toLowerCase() === tag.toLowerCase())) {
      next.push(tag);
    }
  }
  return next.slice(0, 10);
}

function isSupportedMeetingLink(value) {
  try {
    const url = new URL(value.trim());
    const host = url.hostname.toLowerCase();
    return url.protocol === 'https:' && !url.username && !url.password && url.pathname !== '/' && (host === 'meet.google.com' || host === 'zoom.us' || host.endsWith('.zoom.us') || host === 'zoom.com' || host.endsWith('.zoom.com'));
  } catch { return false; }
}

function ChoiceGroup({ name, label, options, value, onChange }) {
  return (
    <fieldset className="studio-field">
      <legend>{label}</legend>
      <div className="studio-choices">
        {options.map(({ id, text, Icon }) => (
          <label key={id}>
            <input type="radio" name={name} value={id} checked={value === id} onChange={() => onChange(id)} />
            <span>{Icon && <Icon size={17} aria-hidden="true" />}{text}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Preview({ draft }) {
  const isExample = false;
  const lines = draft.curriculum.split('\n');
  const outcomes = isExample ? example.outcomes : lines.flatMap((line) => line.match(bullet)?.[1] ?? []);
  const description = isExample ? example.description : lines.filter((line) => !bullet.test(line)).join('\n').trim();
  const category = skillCategories.find(({ value }) => value === draft.category);
  const live = draft.format === 'live';
  const mentorName = isExample ? 'Elena Vance' : 'You';

  return (
    <aside className="studio-preview" aria-labelledby="preview-title">
      <div className="studio-preview-heading">
        <h2 id="preview-title"><Eye size={17} aria-hidden="true" /> Live Marketplace Preview</h2>
        <span className="studio-pill studio-pill-orange">{isExample ? 'Example listing' : 'Public View'}</span>
      </div>
      <article className="studio-card studio-listing">
        <div className="studio-cover">
          <div className="studio-cover-price"><Zap size={16} aria-hidden="true" /> <strong>{draft.rate} CR</strong> <span>/ {live ? '60m' : 'review'}</span></div>
          <div className="studio-cover-meta">
            <span>{isExample && draft.category === 'Fullstack Dev' ? 'Architecture & Code Review' : category?.label || category?.value}</span>
            <span><Clock size={14} aria-hidden="true" />{isExample && live ? 'Next slot: Tomorrow, 2:00 PM' : skillFormats[draft.format]}</span>
          </div>
        </div>
        <div className="studio-listing-body">
          <div className="studio-mentor">
            <div className="studio-avatar">
              {isExample ? <><img src={mentor} alt="" /><BadgeCheck size={23} aria-label="Verified mentor" /></> : <User size={27} aria-hidden="true" />}
            </div>
            <div>
              <div className="studio-mentor-name"><strong>{mentorName}</strong>{isExample && <span>Staff Mentor</span>}</div>
              {isExample ? (
                <>
                  <p>Staff Frontend Engineer @ CloudNative</p>
                  <div className="studio-mentor-stats"><strong>★ 4.9</strong><span>34 verified reviews</span><span>98% completion</span></div>
                </>
              ) : <p>{draft.level} · {skillFormats[draft.format]}</p>}
            </div>
          </div>
          <h3>{draft.title.trim() || (isExample ? example.title : 'Your skill offering title')}</h3>
          {(draft.tags.length > 0 || isExample) && (
            <ul className="studio-preview-tags" aria-label="Skill tags">
              {(isExample && !draft.tags.length ? example.tags : draft.tags).map((tag) => <li key={tag}>{tag}</li>)}
            </ul>
          )}
          {description && <p className="studio-description">{description}</p>}
          {outcomes.length > 0 && (
            <section className="studio-outcomes">
              <h4><CheckCircle2 size={17} aria-hidden="true" />{live ? 'What you will master in 60 mins' : 'What you will learn'}</h4>
              <ul>
                {outcomes.map((outcome, index) => <li key={index}><CheckCircle2 size={16} aria-hidden="true" />{outcome}</li>)}
              </ul>
            </section>
          )}
          {draft.barter && (
            <section className="studio-preview-barter">
              <ArrowLeftRight size={21} aria-hidden="true" />
              <div>
                <h4>Mutual Barter Opportunity</h4>
                <p>{isExample ? <>Elena is seeking <strong>Figma or Design System coaching.</strong> Request a direct trade without spending credits.</> : 'Open to a direct skill exchange without spending credits.'}</p>
              </div>
            </section>
          )}
          {live && <p className="studio-escrow">The Google Meet or Zoom link is shared only after an exchange is accepted.</p>}
          <p className="studio-escrow">Preview of the listing you are preparing to publish.</p>
        </div>
      </article>
    </aside>
  );
}

function CommunityImpact() {
  return (
    <section className="studio-card studio-impact" aria-labelledby="impact-title">
      <div className="studio-impact-heading">
        <h3 id="impact-title">Community Impact</h3>
        <span><TrendingUp size={15} aria-hidden="true" /> Top 5% Mentor</span>
      </div>
      <dl>
        <div><dt>Hours Taught</dt><dd>128</dd></div>
        <div><dt>CR Earned</dt><dd>2,560</dd></div>
        <div><dt>Direct Barters</dt><dd>14</dd></div>
      </dl>
      <div className="studio-demand">
        <p>Session Demand Rhythm<small>Past 6 months</small></p>
        <svg viewBox="0 0 160 38" aria-hidden="true">
          <path d="M2 35 C25 31 35 27 49 21 S77 15 93 19 S120 15 126 7 S147 4 156 7" fill="none" stroke="currentColor" strokeWidth="3" />
          <circle cx="156" cy="7" r="3.5" fill="#ffa51a" />
        </svg>
      </div>
    </section>
  );
}

export default function PostSkillPage() {
  const user = useAuthSession();
  const navigate = useNavigate();
  const [draft, setDraft] = useState(readSkillDraft);
  const [tagInput, setTagInput] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [publishing, setPublishing] = useState(false);
  const [balance, setBalance] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);
  useEffect(() => { if (user?.id) apiRequest('/workspace').then(({ balance: value }) => setBalance(value)).catch(() => {}); }, [user?.id]);

  function update(field, value) {
    setDraft((current) => ({ ...current, [field]: value }));
    setFeedback(null);
  }

  function commitTags(entries, remainder = '') {
    setDraft((current) => ({ ...current, tags: addTags(current.tags, entries) }));
    setTagInput(remainder);
    setFeedback(null);
  }

  function handleTagChange(event) {
    const entries = event.target.value.split(',');
    const remainder = entries.pop();
    if (entries.length) {
      commitTags(entries, remainder);
    } else {
      setTagInput(remainder);
      setFeedback(null);
    }
  }

  function snapshot() {
    return { ...draft, tags: addTags(draft.tags, [tagInput]) };
  }

  function handleSave() {
    const next = snapshot();
    try {
      saveSkillDraft(next);
      setDraft(next);
      setTagInput('');
      setFeedback({ message: 'Draft saved in this browser.' });
    } catch {
      setFeedback({ error: true, message: 'The draft could not be saved. Check your browser storage and try again.' });
    }
  }

  async function handlePublish(event) {
    event.preventDefault();
    const next = snapshot();
    next.title = next.title.trim();
    next.curriculum = next.curriculum.trim();
    if (!next.title || !next.curriculum) {
      setFeedback({ error: true, message: 'Enter a title and curriculum before publishing.' });
      event.currentTarget.elements.namedItem(next.title ? 'curriculum' : 'title').focus();
      return;
    }
    if (next.format === 'live' && !isSupportedMeetingLink(next.meetingLink || '')) {
      setFeedback({ error: true, message: 'Add a valid HTTPS Google Meet or Zoom link before publishing a live session.' });
      event.currentTarget.elements.namedItem('meetingLink')?.focus();
      return;
    }
    if (!user) { setFeedback({ error: true, message: 'Sign in before publishing a skill.' }); return; }
    setPublishing(true);
    try {
      const { skill: offering } = await apiRequest('/skills', { method: 'POST', body: JSON.stringify(next) });
      try { saveSkillDraft(initialSkillDraft); } catch { /* Publishing succeeded even if browser storage is unavailable. */ }
      setDraft(initialSkillDraft);
      setTagInput('');
      navigate(`/explore?listing=${offering.id}`);
    } catch (error) {
      setFeedback({ error: true, message: error.message });
    } finally { setPublishing(false); }
  }

  return (
    <div className="skill-studio">
      <div className="studio-container">
        <div className="studio-top">
          <nav aria-label="Breadcrumb">
            <Link to="/explore"><LayoutGrid size={17} aria-hidden="true" /> Marketplace</Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span aria-current="page">Post &amp; Preview Studio</span>
          </nav>
          <div className="studio-top-status">
            <span className="studio-pill"><span className="studio-dot" /> Live preview</span>
            {balance !== null && <span className="studio-balance"><Wallet size={16} aria-hidden="true" /> Current balance: {balance} CR</span>}
          </div>
        </div>
        <div className="studio-layout">
          <form className="studio-card studio-form" onSubmit={handlePublish}>
            <header>
              <h1>Share Your Expertise</h1>
              <p>Describe what you teach so other members can find your listing and propose an exchange.</p>
            </header>

            <div className="studio-field">
              <div className="studio-field-heading"><label htmlFor="skill-title">Skill Offering Title</label><span id="title-hint">Clear &amp; outcome-focused</span></div>
              <input id="skill-title" name="title" aria-describedby="title-hint" value={draft.title} onChange={(event) => update('title', event.target.value)} placeholder={example.title} required maxLength={120} />
            </div>

            <div className="studio-field-pair">
              <div className="studio-field">
                <label htmlFor="skill-category">Primary Category</label>
                <div className="studio-select">
                  <select id="skill-category" value={draft.category} onChange={(event) => update('category', event.target.value)}>
                    {skillCategories.map(({ value, label }) => <option key={value} value={value}>{label || value}</option>)}
                  </select>
                  <ChevronDown size={17} aria-hidden="true" />
                </div>
              </div>
              <ChoiceGroup name="format" label="Format & Cadence" value={draft.format} onChange={(value) => update('format', value)} options={[
                { id: 'live', text: skillFormats.live, Icon: Video },
                { id: 'async', text: skillFormats.async, Icon: MessageSquare },
              ]} />
            </div>

            {draft.format === 'live' && <div className="studio-field">
              <label htmlFor="skill-meeting-link">Google Meet or Zoom link</label>
              <input id="skill-meeting-link" name="meetingLink" type="url" inputMode="url" value={draft.meetingLink || ''} onChange={(event) => update('meetingLink', event.target.value)} placeholder="https://meet.google.com/abc-defg-hij" required maxLength={500} />
              <p className="studio-field-help">This link stays private until you accept an exchange. You can use a different link when accepting each session.</p>
            </div>}

            <div className="studio-field">
              <div className="studio-field-heading"><label htmlFor="skill-tags">Skill Tags &amp; Tech Stack</label><span id="tags-hint">Press Enter or comma to add</span></div>
              <div className="studio-tag-field">
                {draft.tags.map((tag) => <button key={tag} type="button" aria-label={`Remove ${tag}`} onClick={() => update('tags', draft.tags.filter((item) => item !== tag))}>{tag}<X size={14} aria-hidden="true" /></button>)}
                <input id="skill-tags" aria-describedby="tags-hint" value={tagInput} onChange={handleTagChange} disabled={draft.tags.length >= 10} placeholder={draft.tags.length >= 10 ? '10 tags added' : '+ Add tag…'} onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
                    event.preventDefault();
                    commitTags([tagInput]);
                  }
                }} />
              </div>
            </div>

            <div className="studio-field">
              <div className="studio-field-heading"><label htmlFor="skill-curriculum">Curriculum &amp; Learning Outcomes</label><span id="curriculum-hint">Start outcomes with a dash and space</span></div>
              <textarea id="skill-curriculum" name="curriculum" aria-describedby="curriculum-hint" value={draft.curriculum} onChange={(event) => update('curriculum', event.target.value)} placeholder={example.description} required maxLength={4000} rows={5} />
            </div>

            <ChoiceGroup name="level" label="Learner Target Level" value={draft.level} onChange={(value) => update('level', value)} options={levels.map((level) => ({ id: level, text: level }))} />

            <div className="studio-price">
              <div className="studio-price-heading">
                <div><label htmlFor="skill-price">Exchange Credit Price</label><p>{draft.format === 'live' ? 'Standard network benchmark: 15–25 credits / hr' : 'Set the credit price for each async review'}</p></div>
                <output htmlFor="skill-price"><Zap size={19} aria-hidden="true" /> <strong>{draft.rate}</strong><span>Credits / {draft.format === 'live' ? 'hr' : 'review'}</span></output>
              </div>
              <input id="skill-price" type="range" min="5" max="50" value={draft.rate} onChange={(event) => update('rate', Number(event.target.value))} />
              <div className="studio-price-ticks" aria-hidden="true"><span>5 CR</span><span>25 CR</span><span>50 CR</span></div>
            </div>

            <label className="studio-barter">
              <input type="checkbox" checked={draft.barter} onChange={(event) => update('barter', event.target.checked)} />
              <span><strong>Mutual Direct Barter Preference</strong><span className="studio-pill">Zero Fee</span><small>Allow learners to propose a 1:1 skill exchange without transferring credits.</small></span>
            </label>

            <div className="studio-form-actions">
              <button type="button" onClick={handleSave}><Save size={18} aria-hidden="true" /> Save Draft</button>
              <button type="submit" disabled={publishing}><Rocket size={18} aria-hidden="true" /> {publishing ? 'Publishing…' : 'Publish Skill Offering'}</button>
            </div>
            {feedback && (
              <p className={`studio-feedback${feedback.error ? ' studio-feedback-error' : ''}`} role={feedback.error ? 'alert' : 'status'}>
                {feedback.message} {feedback.offering && <Link to={`/explore?listing=${feedback.offering.id}`}>View offering in Explore</Link>}
              </p>
            )}
          </form>
          <Preview draft={draft} />
        </div>
      </div>
    </div>
  );
}
