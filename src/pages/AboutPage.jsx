import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Github, Linkedin } from 'lucide-react';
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
    image: 'https://i.ibb.co/jZr9QG8T/skillora-developer-naza.jpg',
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
