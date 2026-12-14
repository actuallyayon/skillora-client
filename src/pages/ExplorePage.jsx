import React, { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { readSkillOfferings, skillCategories, skillFormats } from '../skillOfferings';
import { apiRequest, useAuthSession } from '../auth';
import { 
  Sparkles, 
  Search, 
  ArrowRight, 
  Repeat, 
  Zap, 
  ShieldCheck, 
  Star, 
  CheckCircle2, 
  Filter, 
  SlidersHorizontal,
  ChevronDown, 
  ChevronLeft, 
  ChevronRight, 
  Globe, 
  Calendar, 
  Clock, 
  X,
  Send,
  HelpCircle,
  Lightbulb,
  Check
} from 'lucide-react';

export default function ExplorePage() {
  const user = useAuthSession();
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('search') || '';
  const initialCategory = skillCategories.some(({ value }) => value === searchParams.get('category'))
    ? searchParams.get('category')
    : 'All Categories';
  const listingId = searchParams.get('listing');
  const [publishedSkills, setPublishedSkills] = useState([]);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    apiRequest('/skills')
      .then(({ skills }) => setPublishedSkills(skills))
      .catch((error) => setLoadError(error.message));
  }, []);

  useEffect(() => {
    if (listingId) {
      document.getElementById(`offering-${listingId}`)?.scrollIntoView({ block: 'start' });
    }
  }, [listingId]);

  // State for search and filter controls
  const [searchQuery, setSearchQuery] = useState(initialQuery);

  useEffect(() => {
    setSearchQuery(searchParams.get('search') || '');
    const category = searchParams.get('category');
    setSelectedCategory(skillCategories.some(({ value }) => value === category) ? category : 'All Categories');
    setCurrentPage(1);
  }, [searchParams]);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [matchTypes, setMatchTypes] = useState({ bilateral: false, creditOnly: false });
  const [expLevels, setExpLevels] = useState({ beginner: false, intermediate: false, advanced: false, lead: false });
  const [maxCredits, setMaxCredits] = useState(100);
  const [sortBy, setSortBy] = useState('featured');
  const [locationMode, setLocationMode] = useState('Global (Remote 1:1)');
  const [currentPage, setCurrentPage] = useState(1);

  const categories = [
    'All Categories',
    ...skillCategories.map(({ value }) => value),
  ];

  // Filtering logic
  const filteredSkills = useMemo(() => {
    const localSkills = publishedSkills.filter((offering) => !offering.sampleData).map((offering) => ({
      ...offering,
      local: true,
      mentorName: offering.ownerName || 'Skillora member',
      description: offering.curriculum,
      teaches: offering.tags.join(' '),
      wants: '',
    }));
    return localSkills.filter((item) => {
      // Category filter
      if (selectedCategory !== 'All Categories' && item.category !== selectedCategory) {
        return false;
      }

      // Search query filter
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        const matchesName = item.mentorName.toLowerCase().includes(query);
        const matchesTitle = item.title.toLowerCase().includes(query);
        const matchesTeaches = item.teaches.toLowerCase().includes(query);
        const matchesWants = item.wants.toLowerCase().includes(query);
        if (!matchesName && !matchesTitle && !matchesTeaches && !matchesWants) {
          return false;
        }
      }

      // Max credit filter
      if (item.rate > maxCredits) {
        return false;
      }

      if (matchTypes.bilateral !== matchTypes.creditOnly) {
        if (matchTypes.bilateral && !item.barter) return false;
        if (matchTypes.creditOnly && item.barter) return false;
      }

      if (Object.values(expLevels).some(Boolean)) {
        const level = String(item.level || '').toLowerCase();
        if (!Object.entries(expLevels).some(([name, enabled]) => enabled && (name === 'lead' ? /lead|staff|expert/.test(level) : level.includes(name)))) return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'lowest-credits') return Number(a.rate || 0) - Number(b.rate || 0);
      if (sortBy === 'newest') return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      return Number(Boolean(b.premium)) - Number(Boolean(a.premium)) || new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });
  }, [publishedSkills, selectedCategory, searchQuery, maxCredits, matchTypes, expLevels, sortBy]);

  useEffect(() => { setCurrentPage(1); }, [selectedCategory, searchQuery, maxCredits, matchTypes, expLevels, sortBy]);

  const pageCount = Math.max(1, Math.ceil(filteredSkills.length / 12));
  const visibleSkills = filteredSkills.slice((Math.min(currentPage, pageCount) - 1) * 12, Math.min(currentPage, pageCount) * 12);

  // Reset all filters
  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All Categories');
    setMaxCredits(100);
    setMatchTypes({ bilateral: false, creditOnly: false });
    setExpLevels({ beginner: false, intermediate: false, advanced: false, lead: false });
  };

  return (
    <div className="bg-[#f6f8fc] min-h-screen pb-20">
      
      {/* 1. TOP HEADER & STATS BAR */}
      <section className="bg-mesh-radial pt-8 pb-6 border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              {/* Header Pill */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#f0f3ff] border border-indigo-200/80 text-[#302ae6] text-xs font-bold tracking-wide mb-3 shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-[#302ae6]" />
                <span>Decentralized Knowledge Exchange</span>
              </div>

              {/* Main Heading */}
              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-black tracking-tight text-slate-900 leading-tight">
                Explore Peer Skills & Mentors
              </h1>

              {/* Subtitle */}
              <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl font-normal leading-relaxed">
                Trade real-world engineering, design, and growth expertise. Filter or unlock vetted strands using peer-verified credits.
              </p>
            </div>

            <div className="flex items-center rounded-2xl border border-slate-200/80 bg-white px-5 py-3 self-start md:self-auto">
              <div className="text-left">
                <div className="text-lg sm:text-xl font-extrabold text-[#302ae6] tracking-tight">{publishedSkills.filter((skill) => !skill.sampleData).length}</div>
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">PUBLISHED SKILLS</div>
              </div>
            </div>
          </div>

          {/* Search Bar Container */}
          <div className="mt-6">
            <div className="bg-white p-2 rounded-2xl sm:rounded-3xl shadow-lg shadow-indigo-500/5 border border-slate-200 flex flex-col md:flex-row items-center gap-2">
              
              {/* Search text input */}
              <div className="flex-1 w-full flex items-center gap-3 px-3 py-2 text-left">
                <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <input
                  type="text"
                  placeholder="Search by topic, framework, mentor (e.g., Next.js 15, Figma, LangChain)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent text-xs sm:text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none"
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="p-1 hover:bg-slate-100 rounded-lg text-slate-400"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Divider */}
              <div className="hidden md:block w-px h-8 bg-slate-200"></div>

              <span className="px-3 text-xs font-semibold text-slate-600" role="status">{filteredSkills.length} matching {filteredSkills.length === 1 ? 'skill' : 'skills'}</span>
            </div>
          </div>

          {/* Category Pills Row */}
          <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                    isActive 
                      ? 'bg-[#2520c0] text-white shadow-sm ring-2 ring-indigo-600/20' 
                      : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

        </div>
      </section>

      {/* 3. MAIN BODY: FILTERS SIDEBAR + 2-COLUMN SKILLS GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT SIDEBAR FILTERS (4 cols) */}
          <aside className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-200/70 shadow-sm space-y-6">
            
            {/* Filter Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-[#302ae6]" />
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-900">
                  Filters
                </h3>
              </div>
              <button
                onClick={handleResetFilters}
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition"
              >
                Reset
              </button>
            </div>

            {/* Filter Group: MATCH TYPE */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2.5">
                MATCH TYPE
              </label>
              <div className="space-y-2 text-xs font-medium text-slate-700">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={matchTypes.bilateral}
                    onChange={(e) => setMatchTypes({ ...matchTypes, bilateral: e.target.checked })}
                    className="w-4 h-4 rounded text-[#302ae6] focus:ring-indigo-500 border-slate-300"
                  />
                  <span>Direct bilateral swap ({publishedSkills.filter((skill) => skill.barter).length})</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={matchTypes.creditOnly}
                    onChange={(e) => setMatchTypes({ ...matchTypes, creditOnly: e.target.checked })}
                    className="w-4 h-4 rounded text-[#302ae6] focus:ring-indigo-500 border-slate-300"
                  />
                  <span>Not marked for barter ({publishedSkills.filter((skill) => !skill.barter).length})</span>
                </label>
              </div>
            </div>

            {/* Filter Group: EXPERIENCE LEVEL */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2.5">
                EXPERIENCE LEVEL
              </label>
              <div className="space-y-2 text-xs font-medium text-slate-700">
                <label className="flex items-center justify-between cursor-pointer select-none">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={expLevels.beginner}
                      onChange={(e) => setExpLevels({ ...expLevels, beginner: e.target.checked })}
                      className="w-4 h-4 rounded text-[#302ae6] border-slate-300"
                    />
                    <span>Beginner</span>
                  </div>
                  <span className="text-slate-400 text-[11px]">{publishedSkills.filter((skill) => /beginner/i.test(skill.level)).length}</span>
                </label>
                <label className="flex items-center justify-between cursor-pointer select-none">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={expLevels.intermediate}
                      onChange={(e) => setExpLevels({ ...expLevels, intermediate: e.target.checked })}
                      className="w-4 h-4 rounded text-[#302ae6] border-slate-300"
                    />
                    <span>Intermediate</span>
                  </div>
                  <span className="text-slate-400 text-[11px]">{publishedSkills.filter((skill) => /intermediate/i.test(skill.level)).length}</span>
                </label>
                <label className="flex items-center justify-between cursor-pointer select-none">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={expLevels.advanced}
                      onChange={(e) => setExpLevels({ ...expLevels, advanced: e.target.checked })}
                      className="w-4 h-4 rounded text-[#302ae6] border-slate-300"
                    />
                    <span className="font-bold text-slate-900">Advanced</span>
                  </div>
                  <span className="text-slate-500 font-bold text-[11px]">{publishedSkills.filter((skill) => /advanced/i.test(skill.level)).length}</span>
                </label>
                <label className="flex items-center justify-between cursor-pointer select-none">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={expLevels.lead}
                      onChange={(e) => setExpLevels({ ...expLevels, lead: e.target.checked })}
                      className="w-4 h-4 rounded text-[#302ae6] border-slate-300"
                    />
                    <span>Lead & Staff</span>
                  </div>
                  <span className="text-slate-400 text-[11px]">{publishedSkills.filter((skill) => /lead|staff|expert/i.test(skill.level)).length}</span>
                </label>
              </div>
            </div>

            {/* Filter Group: CREDIT RANGE */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                  CREDIT RANGE
                </label>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                  <Zap className="w-3 h-3 fill-amber-500 text-amber-500" />
                  <span>Up to {maxCredits} cr</span>
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="100"
                step="5"
                value={maxCredits}
                onChange={(e) => setMaxCredits(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#302ae6]"
              />
              <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1">
                <span>0 credits</span>
                <span>100 credits</span>
              </div>
            </div>

          </aside>

          {/* RIGHT COLUMN: SKILLS GRID & PAGINATION (8 cols) */}
          <main className="lg:col-span-8 space-y-6">
            
            {/* Header info bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                  <span className="text-[#302ae6]">{filteredSkills.length} {filteredSkills.length === 1 ? 'skill' : 'skills'}</span> available for exchange
                </h2>
                <p className="text-xs text-slate-500 font-normal">
                  Published member listings from the marketplace
                </p>
              </div>

              {/* Sort by dropdown */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-500">Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-500 shadow-2xs cursor-pointer"
                >
                  <option value="featured">Featured</option>
                  <option value="newest">Newest</option>
                  <option value="lowest-credits">Lowest Credits</option>
                </select>
              </div>
            </div>

            {/* Grid of Skill Cards (2 Columns) */}
            {loadError && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-4 text-sm font-semibold text-rose-700">{loadError}</p>}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredSkills.length === 0 && !loadError && <p className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">No published skill listings match your search yet.</p>}
              {visibleSkills.map((skill) => (
                <article
                  key={skill.id}
                  id={`offering-${skill.id}`}
                  className={`min-w-0 scroll-mt-24 break-words rounded-3xl border bg-white p-5 shadow-xs ${listingId === skill.id ? 'border-indigo-400' : 'border-slate-200'}`}
                >
                  <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-semibold">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-indigo-700">{skillCategories.find(({ value }) => value === skill.category)?.label || skill.category}</span>
                    {skill.premium && <span className="rounded-full bg-amber-50 px-2.5 py-1 text-amber-800">Premium member</span>}
                    <span className={`rounded-full px-2.5 py-1 ${skill.sampleData ? 'bg-slate-100 text-slate-700' : 'bg-emerald-50 text-emerald-700'}`}>{skill.sampleData ? 'Sample listing · preview only' : 'Member listing'}</span>
                  </div>
                  <h3 className="mb-1 text-sm font-bold text-slate-900">{skill.title}</h3>
                  <p className="mb-3 text-xs text-slate-500">{skill.level} · {skillFormats[skill.format]}</p>
                  {skill.tags.length > 0 && (
                    <ul className="mb-3 flex flex-wrap gap-1.5 text-xs text-indigo-700" aria-label="Skill tags">
                      {skill.tags.map((tag) => <li className="rounded-md bg-indigo-50 px-2 py-0.5" key={tag}>{tag}</li>)}
                    </ul>
                  )}
                  <details className="mb-4 text-xs leading-relaxed text-slate-600" open={listingId === skill.id || undefined}>
                    <summary className="cursor-pointer font-semibold">Curriculum &amp; learning outcomes</summary>
                    <p className="mt-2 whitespace-pre-wrap">{skill.description}</p>
                  </details>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-100 pt-3 text-xs font-bold text-slate-900">
                    <span className="inline-flex items-center gap-1"><Zap className="h-3.5 w-3.5 fill-amber-500 text-amber-500" aria-hidden="true" /> {skill.rate} credits/{skill.format === 'live' ? 'hr' : 'review'}</span>
                    {skill.barter && <span className="text-emerald-700">Direct barter available</span>}
                  </div>
                  <div className="mt-4">
                    {skill.sampleData ? (
                      <span className="text-xs text-slate-500">This sample listing is for preview only.</span>
                    ) : user?.id === skill.ownerId ? (
                      <Link to="/profile/offerings" className="inline-flex rounded-xl bg-indigo-50 px-4 py-2 text-xs font-bold text-indigo-700">Your listing · View offered skills</Link>
                    ) : user?.role === 'admin' ? (
                      <span className="text-xs text-slate-500">Sign in as a member to request an exchange.</span>
                    ) : (
                      <Link to={user ? `/profile/exchanges?skill=${encodeURIComponent(skill.id)}` : `/login?next=${encodeURIComponent(`/profile/exchanges?skill=${skill.id}`)}`} className="inline-flex rounded-xl bg-[#302ae6] px-4 py-2 text-xs font-bold text-white">
                        {user ? 'Request exchange' : 'Sign in to request'}
                      </Link>
                    )}
                  </div>
                </article>
              ))}
            </div>

            {/* Pagination Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-200">
              <span className="text-xs text-slate-500 font-medium">
                Showing {filteredSkills.length} published {filteredSkills.length === 1 ? 'listing' : 'listings'}
              </span>

              {pageCount > 1 && <div className="flex items-center gap-1" aria-label="Listing pages">
                <button disabled={currentPage <= 1} onClick={() => setCurrentPage((page) => Math.max(1, page - 1))} className="w-8 h-8 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 disabled:opacity-40" aria-label="Previous page"><ChevronLeft className="w-4 h-4" /></button>
                {Array.from({ length: pageCount }, (_, index) => index + 1).map((page) => <button key={page} onClick={() => setCurrentPage(page)} aria-current={currentPage === page ? 'page' : undefined} className={`w-8 h-8 rounded-xl text-xs font-bold ${currentPage === page ? 'bg-[#302ae6] text-white' : 'border border-slate-200 text-slate-700'}`}>{page}</button>)}
                <button disabled={currentPage >= pageCount} onClick={() => setCurrentPage((page) => Math.min(pageCount, page + 1))} className="w-8 h-8 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 disabled:opacity-40" aria-label="Next page"><ChevronRight className="w-4 h-4" /></button>
              </div>}
            </div>

          </main>
        </div>
      </section>

    </div>
  );
}
