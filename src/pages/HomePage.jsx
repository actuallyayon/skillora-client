import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Sparkles, 
  ArrowRight, 
  Zap, 
  ShieldCheck, 
  CheckCircle2, 
  Layers, 
  Cpu, 
  Palette, 
  Code2, 
  LineChart, 
  Users,
  ChevronDown,
} from 'lucide-react';
import { apiRequest } from '../auth';
import { skillCategories } from '../skillOfferings';
import { CountUp, Reveal } from '../components/Motion';

export default function HomePage() {
  const navigate = useNavigate();
  const [skillNeeded, setSkillNeeded] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [categoryCounts, setCategoryCounts] = useState({});
  const [skillsLoadError, setSkillsLoadError] = useState(false);
  const [skillsLoaded, setSkillsLoaded] = useState(false);
  const [impact, setImpact] = useState(null);
  const [impactError, setImpactError] = useState(false);
  const [ctaEmail, setCtaEmail] = useState('');

  useEffect(() => {
    apiRequest('/skills/categories')
      .then(({ counts }) => setCategoryCounts(counts || {}))
      .catch(() => setSkillsLoadError(true))
      .finally(() => setSkillsLoaded(true));
  }, []);

  useEffect(() => {
    apiRequest('/public/impact').then(setImpact).catch(() => setImpactError(true));
  }, []);

  const explore = (category = selectedCategory) => {
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (skillNeeded.trim()) params.set('search', skillNeeded.trim());
    navigate(`/explore${params.size ? `?${params}` : ''}`);
  };

  const handleCtaSubmit = (e) => {
    e.preventDefault();
    if (!ctaEmail) return;
    apiRequest('/newsletter', { method: 'POST', body: JSON.stringify({ email: ctaEmail }) })
      .then(() => navigate(`/signup?email=${encodeURIComponent(ctaEmail)}`))
      .catch(() => navigate('/contact-us?topic=general'));
  };

  const categoryIcons = [Palette, Code2, Cpu, Users, LineChart, Layers];
  const categories = skillCategories.map((category, index) => ({
    ...category,
    icon: categoryIcons[index],
    count: categoryCounts[category.value] || 0,
  }));

  return (
    <div className="space-y-20 pb-20">
      
      {/* 1. HERO SECTION */}
      <section className="relative pt-10 pb-16 md:pt-16 md:pb-20 overflow-hidden bg-mesh-radial">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          
          {/* Top Pill */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#f0f3ff] border border-indigo-100/80 text-[#302ae6] text-xs font-bold tracking-wide mb-6 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-[#302ae6]"></span>
            <span>AI-Powered Peer Skill & Knowledge Exchange</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-[68px] font-extrabold tracking-tight text-slate-900 max-w-4xl mx-auto leading-[1.12]">
            Share Skills. Earn Credits.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#8b35f6] to-[#a855f7]">
              Grow Together.
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mt-5 text-sm sm:text-base md:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed font-normal">
            Trade knowledge without spending money. Get 50 free welcome credits to learn design, coding, languages, or marketing through bilateral peer reciprocity.
          </p>

          {/* Search Bar matching screenshot */}
          <div className="mt-9 max-w-3xl mx-auto">
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                explore();
              }}
              className="bg-white p-2 sm:p-2.5 rounded-2xl sm:rounded-3xl shadow-xl shadow-indigo-500/10 border border-slate-200/80 flex flex-col sm:flex-row items-center gap-2"
            >
              <label className="home-search-discipline w-full sm:w-auto flex items-center gap-2 px-4 py-2.5 rounded-full border border-slate-200/70 text-slate-700 text-xs font-bold flex-shrink-0 cursor-pointer transition hover:border-indigo-300 focus-within:ring-2 focus-within:ring-indigo-300/50">
                <Users className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                <span className="sr-only">Discipline</span>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="home-search-select min-w-0 max-w-full appearance-none bg-transparent text-slate-700 font-bold focus:outline-none cursor-pointer"
                >
                  <option value="">All Disciplines</option>
                  {skillCategories.map(({ value, label }) => <option key={value} value={value}>{label || value}</option>)}
                </select>
                <ChevronDown className="w-3.5 h-3.5 shrink-0 text-slate-500" aria-hidden="true" />
              </label>

              {/* Text Input */}
              <div className="flex-1 w-full flex items-center gap-2 px-3 py-2 text-left">
                <input
                  type="text"
                  placeholder="Search skills or members..."
                  value={skillNeeded}
                  onChange={(e) => setSkillNeeded(e.target.value)}
                  className="home-search-input w-full bg-transparent text-xs sm:text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none"
                />
              </div>

              {/* Explore Peers Button */}
              <button
                type="submit"
                className="w-full sm:w-auto px-5 py-2.5 sm:py-3 bg-[#302ae6] hover:bg-[#2520c0] active:scale-95 text-white text-xs sm:text-sm font-bold rounded-xl sm:rounded-2xl shadow-md shadow-indigo-600/25 flex items-center justify-center gap-1.5 transition flex-shrink-0"
              >
                <span>Explore Peers</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Dual Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#302ae6] hover:bg-[#2520c0] text-white text-xs sm:text-sm font-bold shadow-lg shadow-indigo-600/25 hover:shadow-indigo-600/40 active:scale-95 transition"
            >
              <Zap className="w-4 h-4 fill-amber-300 text-amber-300" />
              <span>Get Started — Claim 50 Free Credits</span>
            </Link>

          </div>

        </div>
      </section>

      {/* 2. HOW SKILLORA WORKS (3 STEPS) */}
      <Reveal as="section" id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#3b28cc] mb-2">
            SIMPLE & FRICTIONLESS
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0f172a] tracking-tight">
            How Skillora Works in 3 Steps
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-2 max-w-xl mx-auto leading-relaxed">
            The collaborative knowledge economy: replace high tuition fees with genuine peer-to-peer reciprocity.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          
          {/* Step 01 */}
          <div className="bg-white rounded-3xl p-7 border border-slate-100 shadow-xl shadow-slate-200/50 flex flex-col justify-between transition-all hover:shadow-2xl hover:border-indigo-100">
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="w-11 h-11 rounded-2xl bg-[#eff2fe] flex items-center justify-center text-[#3b28cc]">
                  <Sparkles className="w-5 h-5 fill-current" />
                </div>
                <span className="text-sm font-bold text-slate-300">01</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">List Your Craft</h3>
              <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed mb-6 font-normal">
                Publish a skill listing with a title, category, description, format, and credit rate so others can find what you teach.
              </p>
            </div>
            <div className="bg-[#f4f6fc] rounded-2xl p-3 border border-slate-100 flex items-center gap-2 text-xs font-semibold text-slate-700">
              <span className="w-4 h-4 rounded-full bg-amber-500 text-white flex items-center justify-center text-[9px] font-bold flex-shrink-0">
                ⚡
              </span>
              <span className="text-[11px] sm:text-xs">Choose the credit rate for your listing</span>
            </div>
          </div>

          {/* Step 02 */}
          <div className="bg-white rounded-3xl p-7 border border-slate-100 shadow-xl shadow-slate-200/50 flex flex-col justify-between transition-all hover:shadow-2xl hover:border-purple-100">
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="w-11 h-11 rounded-2xl bg-[#f3edff] flex items-center justify-center text-[#7c3aed]">
                  {/* Asterisk / 6-pointed star */}
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M12 2a1 1 0 0 1 1 1v7.268l6.294-3.634a1 1 0 1 1 1 1.732L14 12l6.294 3.634a1 1 0 1 1-1 1.732L13 13.732V21a1 1 0 1 1-2 0v-7.268l-6.294 3.634a1 1 0 1 1-1-1.732L10 12 3.706 8.366a1 1 0 1 1 1-1.732L11 10.268V3a1 1 0 0 1 1-1z"/>
                  </svg>
                </div>
                <span className="text-sm font-bold text-slate-300">02</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">AI Synthesizes Your Match</h3>
              <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed mb-6 font-normal">
                Search published listings by skill or discipline, then use AI Matches to find relevant members and offerings.
              </p>
            </div>
            <div className="bg-[#f4f6fc] rounded-2xl p-3 border border-slate-100 flex items-center gap-2 text-xs font-semibold text-slate-700">
              <span className="text-[#3b28cc] text-sm flex-shrink-0">✦</span>
              <span className="text-[11px] sm:text-xs">Results come from published member listings</span>
            </div>
          </div>

          {/* Step 03 */}
          <div className="bg-white rounded-3xl p-7 border border-slate-100 shadow-xl shadow-slate-200/50 flex flex-col justify-between transition-all hover:shadow-2xl hover:border-emerald-100">
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="w-11 h-11 rounded-2xl bg-[#ebfbf3] flex items-center justify-center text-[#059669]">
                  <ShieldCheck className="w-5 h-5 text-[#059669]" />
                </div>
                <span className="text-sm font-bold text-slate-300">03</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Request an Exchange</h3>
              <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed mb-6 font-normal">
                Send an exchange request, agree on the details with another member, and track the request from your workspace.
              </p>
            </div>
            <div className="bg-[#f4f6fc] rounded-2xl p-3 border border-slate-100 flex items-center gap-2 text-xs font-semibold text-slate-700">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span className="text-[11px] sm:text-xs">Manage requests and messages in your workspace</span>
            </div>
          </div>

        </div>
      </Reveal>

      {/* 3. FEATURED SKILL CATEGORIES */}
      <Reveal as="section" id="explore" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
              Marketplace
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-2 tracking-tight">
              Explore Disciplines
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Browse the disciplines available for skill listings.
            </p>
          </div>
          <Link
            to="/explore"
            className="text-sm font-bold text-[#302ae6] hover:underline inline-flex items-center gap-1"
          >
            <span>Explore all skills</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                type="button"
                key={cat.value}
                onClick={() => explore(cat.value)}
                className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-xl hover:border-indigo-100 hover:-translate-y-1 transition duration-200 cursor-pointer flex flex-col justify-between text-left"
              >
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h4 className="text-base font-bold text-slate-900 mb-1">{cat.label || cat.value}</h4>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs font-semibold">
                  <span className="text-slate-500">{skillsLoadError ? 'Listings unavailable' : skillsLoaded ? `${cat.count} ${cat.count === 1 ? 'listing' : 'listings'}` : 'Loading listings…'}</span>
                  <ArrowRight className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                </div>
              </button>
            );
          })}
        </div>
      </Reveal>

      {/* Live marketplace metrics */}
      <Reveal as="section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" aria-label="Skillora activity">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
          {impactError ? <p role="alert" className="col-span-full text-center text-sm text-slate-500">Marketplace activity is unavailable right now.</p> : !impact ? <p className="col-span-full text-center text-sm text-slate-500">Loading marketplace activity…</p> : [
            { label: 'Skills published', value: impact.stats.publishedSkills, color: 'text-indigo-600' },
            { label: 'Members teaching', value: impact.stats.teachingMembers, color: 'text-violet-600' },
            { label: 'Exchanges completed', value: impact.stats.completedExchanges, color: 'text-emerald-600' },
            { label: 'Average review', value: impact.stats.averageRating, color: 'text-slate-900', decimals: 1, suffix: ' / 5' },
          ].map((metric) => <article key={metric.label} className="glass-surface rounded-2xl p-5 text-center sm:p-7">
            <p className={"text-2xl font-extrabold tracking-tight sm:text-3xl " + metric.color}>{metric.value == null ? '—' : <CountUp value={metric.value} decimals={metric.decimals || 0} suffix={metric.suffix || ''} />}</p>
            <p className="mt-1 text-xs font-semibold text-slate-500 sm:text-sm">{metric.label}</p>
          </article>)}
        </div>
      </Reveal>

      {/* Stories are published only with the reviewer's consent. */}
      <Reveal as="section" id="stories" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">Member stories</span>
          <h2 className="text-3xl font-extrabold text-slate-900 mt-3 tracking-tight">Real Exchanges, Real Growth</h2>
          <p className="text-sm text-slate-500 mt-2">Reviews from members who completed an exchange and chose to share their story.</p>
        </div>
        {impactError ? <p role="alert" className="text-center text-sm text-slate-500">Member stories are unavailable right now.</p> : !impact ? <p className="text-center text-sm text-slate-500">Loading member stories…</p> : impact.stories.length ? <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {impact.stories.map((story) => <article key={story.id} className="glass-surface flex flex-col justify-between rounded-2xl p-6">
            <div>
              <p className="text-amber-500" aria-label={story.rating + ' out of 5 stars'}>{'★'.repeat(story.rating)}</p>
              <blockquote className="mt-4 text-sm leading-relaxed text-slate-700">“{story.quote}”</blockquote>
              <p className="mt-4 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700">{story.exchange}</p>
            </div>
            <div className="mt-5 flex items-center gap-3 border-t border-slate-200 pt-4">
              {story.image ? <img src={story.image} alt="" className="h-9 w-9 rounded-full object-cover" /> : <span className="grid h-9 w-9 place-items-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">{story.name?.charAt(0) || 'M'}</span>}
              <div><p className="text-sm font-bold text-slate-900">{story.name}</p><p className="text-xs text-slate-500">Verified exchange review</p></div>
            </div>
          </article>)}
        </div> : <div className="glass-surface mx-auto max-w-2xl rounded-2xl p-8 text-center">
          <p className="text-sm text-slate-600">No member stories have been published yet. After an exchange, both members can confirm completion and choose to share a review.</p>
          <Link to="/explore" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-indigo-600">Explore skills <ArrowRight className="h-4 w-4" /></Link>
        </div>}
      </Reveal>
      {/* 6. CALL TO ACTION BANNER */}
      <Reveal as="section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="rounded-3xl p-8 sm:p-14 text-white shadow-2xl relative overflow-hidden bg-gradient-to-r from-[#2c22d4] via-[#3b2ecc] to-[#4338ca]">
          
          {/* Ambient lighting orb */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl pointer-events-none"></div>

          <div className="relative z-10 max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold text-amber-300 mb-6">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-spin" />
              <span>New user bonus: claim 50 free credits upon signup!</span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight mb-4">
              Ready to unlock unlimited peer learning?
            </h2>

            <p className="text-sm sm:text-base text-indigo-100 mb-8 max-w-xl mx-auto leading-relaxed">
              Find a skill you want to learn, share what you know, and connect with other members.
            </p>

            {/* Email form */}
            <form onSubmit={handleCtaSubmit} className="max-w-md mx-auto flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                required
                placeholder="Enter your email address..."
                value={ctaEmail}
                onChange={(e) => setCtaEmail(e.target.value)}
                className="flex-1 px-5 py-3.5 rounded-2xl bg-white/10 border border-white/20 text-white placeholder-indigo-200 text-sm focus:outline-none focus:ring-2 focus:ring-white/40 backdrop-blur-md"
              />
              <button
                type="submit"
                className="px-7 py-3.5 bg-amber-400 hover:bg-amber-300 active:scale-95 text-slate-950 font-bold text-sm rounded-2xl shadow-lg transition duration-150 flex items-center justify-center gap-1.5 flex-shrink-0"
              >
                <span>Get 50 Credits</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <p className="text-[11px] text-indigo-200/80 mt-4">
              Welcome credits are added to your account when you sign up.
            </p>
          </div>
        </div>
      </Reveal>

    </div>
  );
}
