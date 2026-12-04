import React from 'react';
import { Link } from 'react-router-dom';
import InformationPage from '../components/InformationPage';

const linkClass = 'font-semibold text-indigo-700 underline underline-offset-2 hover:text-indigo-900';

const privacySections = [
  {
    id: 'information-you-enter',
    title: 'Information you enter',
    content: <p>Skillora’s preview uses information you enter to display and update the features you use. This can include a display name, skill listing details, messages, attachments, and dates or times for proposed exchanges. The sign-in and registration forms demonstrate the account flow. Use sample information when trying them out.</p>,
  },
  {
    id: 'browser-storage',
    title: 'Browser storage and retention',
    content: <>
      <p>The preview saves skill drafts and listings, workspace preferences, exchanges, unread message status, messages, attachments, and scheduled sessions in local storage for this site. This allows your work to reappear after you reload in the same browser profile.</p>
      <p>Saved information stays in that browser until you clear the site’s data or the browser removes it. To remove your preview data, use your browser’s site data settings for the address where you opened Skillora. Clearing site data also removes saved drafts, messages, and settings.</p>
    </>,
  },
  {
    id: 'device-permissions',
    title: 'Camera and microphone',
    content: <p>The workspace device test asks your browser for camera and microphone access when you start it. The test uses the live stream in your browser and stops it when you close the test. You can review or revoke the permission in your browser’s site settings.</p>,
  },
  {
    id: 'external-services',
    title: 'External services and links',
    content: <p>Some pages load fonts from Google Fonts and sample photos from Unsplash. Your browser makes requests to those providers to load the assets. When you follow an external link or send an email from your own email application, the service you use handles that activity under its own terms and privacy practices.</p>,
  },
  {
    id: 'contact-privacy',
    title: 'Privacy questions',
    content: <p>Use <Link to="/contact-us?topic=privacy" className={linkClass}>Contact Us</Link> to prepare a privacy question. Your draft stays on the contact page until you choose to copy it or open it in an email application.</p>,
  },
];

const termsSections = [
  {
    id: 'using-skillora',
    title: 'Using Skillora',
    content: <p>Skillora helps people explore peer learning, teaching, and skill swaps. These terms describe use of the current preview. The account screens, listings, messaging, matching, and scheduling features are demonstrations. Listings, messages, and session changes you create in the preview are saved in your browser.</p>,
  },
  {
    id: 'skill-exchanges-and-credits',
    title: 'Skill exchanges and credits',
    content: <p>A skill exchange is generally a learning session arranged by peers. Agree on what each person will teach, the format, and the time before a session. Skillora credits, balances, and escrow displays in this preview are simulated. Treat them as examples when comparing credit-based exchanges and direct swaps.</p>,
  },
  {
    id: 'community-conduct',
    title: 'Community Honor Code',
    content: <ul className="list-disc space-y-1.5 pl-5">
      <li>Represent your skills, experience, and availability accurately.</li>
      <li>Respect other people’s time, privacy, and boundaries. Give advance notice if plans change.</li>
      <li>Keep skill exchanges free of cash transactions and keep interactions free of harassment, fraud, spam, and impersonation.</li>
      <li>Use sample files in the preview. Keep passwords, payment details, and confidential information out of listings and messages.</li>
    </ul>,
  },
  {
    id: 'content-and-materials',
    title: 'Content and shared materials',
    content: <p>You retain ownership of the materials you create. Make sure you have permission to share any photos, files, code, or other materials you include. Respect any license or agreed limits when using someone else’s work.</p>,
  },
  {
    id: 'availability-and-questions',
    title: 'Availability and questions',
    content: <p>Preview features and sample data may change as Skillora develops. Keep your own copy of any materials you want to retain. For questions about these terms, use <Link to="/contact-us?topic=terms" className={linkClass}>Contact Us</Link>. See the <Link to="/privacy-policy" className={linkClass}>Privacy Policy</Link> for how the preview handles information.</p>,
  },
];

function PolicyPage({ title, description, sections }) {
  return (
    <InformationPage title={title} description={description}>
      <div className="grid items-start gap-5 md:grid-cols-[13rem_minmax(0,1fr)] lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-8">
        <nav aria-label="On this page" className="rounded-2xl border border-indigo-100 bg-white p-5 md:sticky md:top-24">
          <h2 className="text-sm font-bold text-slate-950">On this page</h2>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-600">
            {sections.map(({ id, title: heading }) => (
              <li key={id}><a href={`#${id}`} className="rounded-sm hover:text-indigo-700 hover:underline">{heading}</a></li>
            ))}
          </ul>
        </nav>
        <article className="min-w-0 space-y-7 rounded-2xl border border-indigo-100 bg-white p-5 shadow-sm sm:p-8">
          <p className="text-sm font-semibold text-slate-600">Preview version · December 4, 2026</p>
          {sections.map(({ id, title: heading, content }) => (
            <section key={id} id={id} className="scroll-mt-24 border-t border-slate-100 pt-5" aria-labelledby={`${id}-title`}>
              <h2 id={`${id}-title`} className="text-xl font-bold tracking-tight text-slate-950">{heading}</h2>
              <div className="mt-2 space-y-3 leading-relaxed text-slate-700">{content}</div>
            </section>
          ))}
        </article>
      </div>
    </InformationPage>
  );
}

export function PrivacyPolicyPage() {
  return <PolicyPage title="Privacy Policy" description="How the Skillora preview handles your information and what you can control in your browser." sections={privacySections} />;
}

export function TermsOfServicePage() {
  return <PolicyPage title="Terms of Service" description="What to expect when you explore the workspace, list a skill, or try a peer exchange." sections={termsSections} />;
}
