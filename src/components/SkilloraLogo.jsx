import React from 'react';
import { Link } from 'react-router-dom';

export default function SkilloraLogo({ size = 'md', showSubtitle = false, linkToHome = true, className = '' }) {
  const sizeClasses = {
    sm: 'w-7 h-7 rounded-lg text-sm',
    md: 'w-9 h-9 rounded-xl text-base',
    lg: 'w-11 h-11 rounded-2xl text-lg'
  };

  const textClasses = {
    sm: 'text-lg',
    md: 'text-xl font-bold',
    lg: 'text-2xl font-extrabold'
  };

  const Content = (
    <div className="flex items-center gap-3 select-none group">
      <div className={`${sizeClasses[size] || sizeClasses.md} bg-[#302ae6] text-white flex items-center justify-center shadow-md shadow-indigo-500/25 transition-transform duration-200 group-hover:scale-105`}>
        {/* Reciprocal ⇄ double arrows icon */}
        <svg 
          className="w-5 h-5 fill-none stroke-current stroke-[2.5]" 
          viewBox="0 0 24 24" 
          strokeLinecap="round" 
          strokeLinejoin="round"
        >
          <path d="M4 8h14m0 0-3-3m3 3-3 3M20 16H6m0 0 3-3m-3 3 3 3" />
        </svg>
      </div>
      <div>
        <div className="flex items-center gap-1.5">
          <span className={`${textClasses[size] || textClasses.md} skillora-wordmark tracking-tight font-bold`}>
            Skillora
          </span>
        </div>
        {showSubtitle && (
          <p className="text-[10px] uppercase font-bold tracking-widest text-slate-400 -mt-0.5">
            DECENTRALIZED PEER EXCHANGE
          </p>
        )}
      </div>
    </div>
  );

  if (linkToHome) {
    return (
      <Link to="/" className={`inline-flex items-center ${className}`}>
        {Content}
      </Link>
    );
  }

  return <div className={className}>{Content}</div>;
}
