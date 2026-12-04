import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftRight, ArrowRight, Github, Linkedin, MessagesSquare, Sparkles, Wallet } from 'lucide-react';
import './AboutPage.css';

const developers = [
  {
    name: 'Obaydur Rahman Ayon',
    role: 'Full Stack Developer',
    image: 'https://i.ibb.co/3ym1qMyR/skillora-developer-ayon.png',
    linkedin: 'https://www.linkedin.com/in/actuallyayon/',
    github: 'https://github.com/actuallyayon',
  },
  {
    name: 'Emama Jahan Naza',
    role: 'Frontend Developer',
    image: 'https://i.ibb.co/xq23NQ1D/skillora-developer-naza-2026.jpg',
    portrait: true,
    linkedin: 'https://www.linkedin.com/in/emamanaza/',
    github: 'https://github.com/emamanaza',
  },
  {
    name: 'Md. Hasnain Ahmad',
    role: 'Frontend Developer',
    image: 'https://i.ibb.co/FkryvwL0/skillora-developer-hasnain.jpg',
    linkedin: 'https://www.linkedin.com/in/hasnain-ahmad-b6753236b/',
    github: 'https://github.com/Hasnain064',
  },
];

const differences = [
  { Icon: ArrowLeftRight, title: 'Exchange what you know', text: 'Offer a skill you can teach and request one you want to learn. Members can agree on a direct swap without using credits.' },
  { Icon: Wallet, title: 'Make teaching count', text: 'In a credit exchange, credits are reserved when the mentor accepts and transferred after both members confirm completion.' },
  { Icon: Sparkles, title: 'Find the right peer', text: 'Search published member listings and use AI matching to discover offers related to your learning goal.' },
  { Icon: MessagesSquare, title: 'Choose how to connect', text: 'Offer a live one-to-one session through Google Meet or Zoom, or publish an asynchronous review.' },
];

const comparison = [
  { topic: 'Finding a lesson', course: 'Choose from a fixed library of recordings.', skillora: 'Search skills posted by members and ask AI to help find a fit.' },
  { topic: 'Taking part', course: 'Watch an instructor teach.', skillora: 'Request a direct swap or a credit exchange with another member.' },
  { topic: 'Learning format', course: 'Follow the recorded material.', skillora: 'Arrange a live one-to-one session or an asynchronous review.' },
  { topic: 'Giving back', course: 'Your purchase provides access to the course.', skillora: 'Teaching can earn credits to use toward your own learning.' },
];

function DeveloperCard({ developer }) {
  return <article className="about-developer-card">
    <div className="about-photo-wrap">
      <img src={developer.image} alt={developer.name} loading="lazy" decoding="async" className={`about-developer-photo${developer.portrait ? ' about-developer-photo--portrait' : ''}`} />
    </div>
    <div className="about-developer-details">
      <p className="about-role">{developer.role}</p>
      <h3>{developer.name}</h3>
      <div className="about-social-links">
        <a href={developer.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${developer.name} on LinkedIn`}><Linkedin size={18} aria-hidden="true" /> LinkedIn</a>
        <a href={developer.github} target="_blank" rel="noopener noreferrer" aria-label={`${developer.name} on GitHub`}><Github size={18} aria-hidden="true" /> GitHub</a>
      </div>
    </div>
  </article>;
}

export default function AboutPage() {
  return <div className="about-page">
    <section className="about-hero" aria-labelledby="about-title">
      <div className="about-container about-hero-inner">
        <span className="about-eyebrow">About Skillora</span>
        <h1 id="about-title">Good skills grow <span>when shared.</span></h1>
        <p>Skillora brings people together to teach what they know and learn what they need. Members can exchange skills directly, earn credits by teaching, and find peers through AI matching.</p>
        <Link to="/explore" className="about-primary-link">Explore skills <ArrowRight size={18} aria-hidden="true" /></Link>
      </div>
    </section>

    <section className="about-story about-container" aria-labelledby="about-story-title">
      <div className="about-story-heading">
        <span className="about-eyebrow">Why we built it</span>
        <h2 id="about-story-title">Your knowledge has value beyond a price tag.</h2>
      </div>
      <div className="about-story-copy">
        <p>People learn useful things through practice, then carry that knowledge into their next project. Skillora gives them a place to share it with someone who needs it.</p>
        <p>Instead of only consuming lessons, members can teach, learn, and contribute to each other’s progress. The exchange can be a direct skill swap or a session paid for with credits earned on the platform.</p>
      </div>
    </section>

    <section className="about-difference" aria-labelledby="about-difference-title">
      <div className="about-container">
        <div className="about-section-heading">
          <span className="about-eyebrow">What makes Skillora different</span>
          <h2 id="about-difference-title">Built for people who both teach and learn.</h2>
          <p>Each part of the platform supports a real exchange between members.</p>
        </div>
        <div className="about-difference-grid">
          {differences.map(({ Icon, title, text }) => <article className="about-difference-card" key={title}>
            <span className="about-difference-icon"><Icon size={26} strokeWidth={1.9} aria-hidden="true" /></span>
            <h3>{title}</h3>
            <p>{text}</p>
          </article>)}
        </div>
      </div>
    </section>

    <section className="about-comparison about-container" aria-labelledby="about-comparison-title">
      <div className="about-section-heading">
        <span className="about-eyebrow">A different way to learn</span>
        <h2 id="about-comparison-title">From watching a course to sharing a skill.</h2>
        <p>Recorded courses and peer exchanges serve different needs. Here is what changes when you learn with another member.</p>
      </div>
      <div className="about-comparison-head" aria-hidden="true"><span>Watching a recorded course</span><span>Exchanging on Skillora</span></div>
      <div className="about-comparison-rows">
        {comparison.map(({ topic, course, skillora }) => <article className="about-comparison-row" key={topic}>
          <h3>{topic}</h3>
          <p><span className="about-mobile-label">Recorded course</span>{course}</p>
          <p><span className="about-mobile-label">Skillora</span>{skillora}</p>
        </article>)}
      </div>
      <div className="about-comparison-cta"><div><h3>Ready to share or learn?</h3><p>See the skills members have published and find an exchange that fits.</p></div><Link to="/explore" className="about-primary-link">Explore skills <ArrowRight size={18} aria-hidden="true" /></Link></div>
    </section>

    <section className="about-team about-container" aria-labelledby="about-team-title">
      <div className="about-section-heading">
        <span className="about-eyebrow">The people behind Skillora</span>
        <h2 id="about-team-title">Meet the developers</h2>
        <p>Meet the team building the Skillora experience.</p>
      </div>
      <div className="about-developer-grid">
        {developers.map((developer) => <DeveloperCard key={developer.name} developer={developer} />)}
      </div>
    </section>
  </div>;
}
