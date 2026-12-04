import React, { useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookOpen, Bug, Copy, ExternalLink, Mail, ShieldCheck } from 'lucide-react';
import InformationPage from '../components/InformationPage';
import { apiRequest } from '../auth';

const configuredEmail = import.meta.env.VITE_SUPPORT_EMAIL?.trim() || '';
const supportEmail = /^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(configuredEmail) ? configuredEmail : '';
const topics = {
  general: 'General question',
  issue: 'Technical issue',
  privacy: 'Privacy question',
  terms: 'Terms of Service',
  feedback: 'Product feedback',
};
const inputClass = 'w-full rounded-xl border border-slate-200 bg-[#f8f8ff] px-3 py-2.5 font-normal text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600';
const buttonClass = 'inline-flex min-h-11 w-fit items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600';

function ContactForm({ topic }) {
  const [draft, setDraft] = useState(null);
  const [status, setStatus] = useState('');
  const preview = useRef(null);

  async function prepareMessage(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(event.currentTarget);
    const name = fields.get('name').trim();
    const email = fields.get('email').trim();
    const message = fields.get('message').trim();
    const selectedTopic = topics[fields.get('topic')];
    if (!name || !message) {
      setStatus('Enter your name and a message.');
      event.currentTarget.elements.namedItem(name ? 'message' : 'name').focus();
      return;
    }
    try {
      await apiRequest('/contact', { method: 'POST', body: JSON.stringify({ name, email, topic: fields.get('topic'), message }) });
      setDraft({ subject: `Skillora — ${selectedTopic}`, body: [message, name, email].filter(Boolean).join('\r\n\r\n') });
      setStatus('Message sent. Skillora support will review it from the admin dashboard.');
      form.reset();
    } catch (error) {
      setStatus(error.message);
    }
  }

  async function copyDraft() {
    const field = preview.current;
    try {
      await navigator.clipboard.writeText(field.value);
      if (field.isConnected) setStatus('Message copied.');
    } catch {
      if (!field.isConnected) return;
      field.focus();
      field.select();
      setStatus('Message selected. Use your browser’s copy command.');
    }
  }

  return (
    <section aria-labelledby="contact-form-title" className="min-w-0 rounded-2xl border border-indigo-100 bg-white p-5 shadow-sm sm:p-8">
      <h2 id="contact-form-title" className="text-xl font-bold text-slate-950">Send a message to Skillora support</h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">
        Your message is delivered securely to the Skillora support queue.
      </p>
      <form className="mt-6 grid gap-4" onSubmit={prepareMessage} onInput={() => { setDraft(null); setStatus(''); }}>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1.5 text-sm font-semibold text-slate-800">
            Your name
            <input className={inputClass} name="name" autoComplete="name" required maxLength={80} />
          </label>
          <label className="grid gap-1.5 text-sm font-semibold text-slate-800">
            Reply email (optional)
            <input className={inputClass} name="email" type="email" autoComplete="email" maxLength={254} />
          </label>
        </div>
        <label className="grid gap-1.5 text-sm font-semibold text-slate-800">
          Topic
          <select className={inputClass} name="topic" defaultValue={Object.hasOwn(topics, topic) ? topic : 'general'}>
            {Object.entries(topics).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label className="grid gap-1.5 text-sm font-semibold text-slate-800">
          Message
          <textarea className={`${inputClass} min-h-32 resize-y`} name="message" rows={5} maxLength={1800} required aria-describedby="contact-message-hint" placeholder="How can we help?" />
        </label>
        <p id="contact-message-hint" className="-mt-2 text-sm text-slate-600">Leave passwords and other private credentials out of your message.</p>
        <button className={`${buttonClass} bg-[#4338ca] text-white hover:bg-[#3730a3]`} type="submit"><Mail size={17} aria-hidden="true" /> Send message</button>
      </form>
      {status && <p className="mt-4 text-sm font-semibold text-slate-700" role="status">{status}</p>}
      {draft && (
        <div className="mt-3 space-y-3 rounded-xl bg-indigo-50 p-4">
          <label className="grid gap-1.5 text-sm font-semibold text-slate-800">
            Message preview
            <textarea className={`${inputClass} resize-y`} ref={preview} readOnly rows={5} value={`${draft.subject}\r\n\r\n${draft.body}`} />
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={`${buttonClass} bg-white text-indigo-700 hover:bg-indigo-100`} onClick={copyDraft}><Copy size={16} aria-hidden="true" /> Copy message</button>
            {supportEmail && <a className={`${buttonClass} bg-[#4338ca] text-white hover:bg-[#3730a3]`} href={`mailto:${supportEmail}?subject=${encodeURIComponent(draft.subject)}&body=${encodeURIComponent(draft.body)}`}><Mail size={16} aria-hidden="true" /> Open email app</a>}
          </div>
        </div>
      )}
    </section>
  );
}

export default function ContactPage() {
  const [params] = useSearchParams();
  const topic = params.get('topic');
  const resources = [
    { Icon: BookOpen, title: 'How Skillora works', text: 'Find answers about credits, direct swaps, and peer learning.', to: '/how-it-works' },
    { Icon: ShieldCheck, title: 'Privacy Policy', text: 'Read about browser storage, device permissions, and your preview data.', to: '/privacy-policy' },
    { Icon: Bug, title: 'Report a bug on GitHub', text: 'Use the public issue tracker for technical bugs. Keep personal details out of public reports.', href: 'https://github.com/actuallyayon/skillora-client/issues' },
  ];

  return (
    <InformationPage title="Contact Us" description="Ask about Skillora, give feedback, or report a technical issue.">
      <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] lg:gap-8">
        <ContactForm key={topic} topic={topic} />
        <aside aria-labelledby="contact-resources-title" className="rounded-2xl border border-indigo-100 bg-white p-5 sm:p-6">
          <h2 id="contact-resources-title" className="text-lg font-bold text-slate-950">Help resources</h2>
          <ul className="mt-4 space-y-4">
            {resources.map(({ Icon, title, text, to, href }) => (
              <li className="flex items-start gap-3" key={title}>
                <span className="rounded-lg bg-indigo-50 p-2 text-indigo-700"><Icon size={18} aria-hidden="true" /></span>
                <div>
                  {to ? <Link to={to} className="text-sm font-bold text-indigo-700 hover:underline">{title}</Link>
                    : <a href={href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-bold text-indigo-700 hover:underline">{title}<ExternalLink size={13} aria-hidden="true" /></a>}
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </InformationPage>
  );
}
