import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BrainCircuit, CheckCircle2, Search, Sparkles, Tag, UserRound } from 'lucide-react';
import { apiRequest, useAuthSession } from '../auth';

export default function AiMatchesPage() {
  const user = useAuthSession();
  const [prompt, setPrompt] = useState('');
  const [listings, setListings] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [matching, setMatching] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    apiRequest('/skills').then((response) => { if (!cancelled) setListings(Array.isArray(response.skills) ? response.skills : []); }).catch((requestError) => { if (!cancelled) setError(requestError.message); }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const matchedListings = useMemo(() => {
    const byId = new Map(listings.map((listing) => [String(listing.id), listing]));
    return (result?.matches || []).map((match) => ({ ...match, listing: byId.get(String(match.skillId)) })).filter((match) => match.listing);
  }, [listings, result]);

  async function findMatches(event) {
    event.preventDefault();
    if (!prompt.trim() || !user) return;
    setMatching(true); setError('');
    try {
      const response = await apiRequest('/ai/match', { method: 'POST', body: JSON.stringify({ prompt }) });
      setResult(response.result || { summary: 'No matches found.', matches: [] });
      if (Array.isArray(response.listings)) setListings(response.listings);
    } catch (requestError) { setError(requestError.message); } finally { setMatching(false); }
  }

  return (
    <main className="min-h-screen bg-[#f6f8fc] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <section className="glass-surface rounded-3xl p-6 sm:p-10">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between"><div><div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-indigo-700"><Sparkles size={14} /> Gemini matching</div><h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">Find real skill matches</h1><p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">Describe what you want to learn or teach. Gemini compares your request with published Skillora listings from the database.</p></div><BrainCircuit className="hidden h-14 w-14 text-indigo-500 sm:block" /></div>
          <form onSubmit={findMatches} className="mt-7 flex flex-col gap-3 sm:flex-row"><div className="flex min-w-0 flex-1 items-center gap-2 rounded-2xl border border-slate-200 bg-white/70 px-4 py-3 backdrop-blur-md"><Search size={18} className="shrink-0 text-slate-400" /><input value={prompt} onChange={(event) => setPrompt(event.target.value)} disabled={!user || matching} placeholder="e.g. I teach Figma and want to learn React" className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400" /></div><button type="submit" disabled={!user || !prompt.trim() || matching} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50">{matching ? 'Finding matches…' : 'Find matches'} <ArrowRight size={17} /></button></form>
          {!user && <p className="mt-3 text-xs font-semibold text-amber-700">Sign in to run AI matching against the marketplace.</p>}
          {error && <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700" role="alert">{error}</p>}
        </section>
        {result && <section className="glass-surface rounded-3xl p-6"><div className="flex items-start gap-3"><CheckCircle2 className="mt-0.5 shrink-0 text-emerald-500" size={20} /><div><h2 className="text-lg font-extrabold text-slate-900">{result.summary}</h2><p className="mt-1 text-xs text-slate-500">Results are generated from currently published listings.</p></div></div></section>}
        <section className="space-y-4"><div className="flex items-center justify-between"><h2 className="text-xl font-extrabold text-slate-900">{result ? 'Relevant listings' : 'Published listings'}</h2><span className="text-xs font-semibold text-slate-500">{result ? matchedListings.length : listings.length} available</span></div>{loading ? <div className="glass-surface rounded-2xl p-8 text-center text-sm text-slate-500">Loading published listings…</div> : result && matchedListings.length === 0 ? <div className="glass-surface rounded-2xl p-8 text-center text-sm text-slate-500">Gemini found no relevant published listings for that request.</div> : listings.length === 0 ? <div className="glass-surface rounded-2xl p-8 text-center"><p className="text-sm font-semibold text-slate-700">No skill listings have been published yet.</p><Link to="/post-skill" className="mt-3 inline-flex text-sm font-bold text-indigo-600">Publish the first skill <ArrowRight size={15} className="ml-1" /></Link></div> : <div className="grid gap-4 md:grid-cols-2">{(result ? matchedListings.map(({ listing, ...match }) => ({ ...listing, match })) : listings).map((listing) => <ListingCard key={listing.id} listing={listing} />)}</div>}</section>
      </div>
    </main>
  );
}

function ListingCard({ listing }) {
  const match = listing.match;
  return <article className="glass-surface rounded-3xl p-5 transition hover:-translate-y-0.5"><div className="flex items-start justify-between gap-3"><div><h3 className="text-lg font-extrabold text-slate-900">{listing.title}</h3><p className="mt-1 flex items-center gap-1 text-xs font-semibold text-slate-500"><UserRound size={14} /> {listing.ownerName || 'Skillora member'}</p>{listing.sampleData && <span className="mt-2 inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">Sample listing · preview only</span>}</div>{match && <span className="rounded-full bg-indigo-100 px-2.5 py-1 text-xs font-black text-indigo-700">{match.score}% match</span>}</div><p className="mt-4 text-sm leading-relaxed text-slate-600">{match?.reason || listing.curriculum}</p><div className="mt-4 flex flex-wrap gap-2">{(listing.tags || []).map((tag) => <span key={tag} className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white/60 px-2.5 py-1 text-xs font-semibold text-slate-700"><Tag size={12} />{tag}</span>)}</div>{match?.suggestedExchange && <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs font-semibold text-emerald-800">Suggested exchange: {match.suggestedExchange}</p>}<Link to="/explore" className="mt-5 inline-flex items-center gap-1 text-sm font-bold text-indigo-600">View listing <ArrowRight size={15} /></Link></article>;
}
