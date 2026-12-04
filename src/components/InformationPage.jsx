import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function InformationPage({ title, description, children }) {
  const { hash } = useLocation();

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${title} | Skillora`;
    return () => { document.title = previousTitle; };
  }, [title]);

  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [hash, title]);

  return (
    <div className="bg-[#f7f7fd] pb-14 sm:pb-20">
      <header className="bg-mesh-radial border-b border-indigo-100/70">
        <div className="mx-auto max-w-6xl px-5 pb-10 pt-8 sm:px-8 sm:pb-14">
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-600">
            <Link className="text-indigo-700 hover:underline" to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{title}</span>
          </nav>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">{title}</h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">{description}</p>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-5 pt-7 sm:px-8 sm:pt-9">{children}</div>
    </div>
  );
}
