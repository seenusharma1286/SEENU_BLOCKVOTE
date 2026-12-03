import React from 'react';

export default function PublicNav({ activeLink, onNavigate }) {
  return (
    <nav className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
      <div 
        onClick={() => onNavigate('f1')} 
        className="flex items-center gap-3 cursor-pointer"
      >
        <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold shadow-md shadow-indigo-200">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
          </svg>
        </div>
        <div>
          <span className="font-extrabold text-lg tracking-tight text-slate-900">
            BLOCK<span className="text-indigo-600">VOTE</span>
          </span>
          <span className="block text-[10px] uppercase font-semibold tracking-wider text-slate-400">
            Apex Institute of Technology
          </span>
        </div>
      </div>

      <div className="hidden md:flex items-center gap-6 text-sm font-medium">
        <button
          onClick={() => onNavigate('f1')}
          className={activeLink === 'home' ? 'text-indigo-600 font-semibold' : 'text-slate-600 hover:text-slate-900'}
        >
          Home
        </button>
        <button
          onClick={() => onNavigate('f3')}
          className={activeLink === 'elections' ? 'text-indigo-600 font-semibold' : 'text-slate-600 hover:text-slate-900'}
        >
          Elections
        </button>
        <button
          onClick={() => onNavigate('f2')}
          className={activeLink === 'about' ? 'text-indigo-600 font-semibold' : 'text-slate-600 hover:text-slate-900'}
        >
          About & Ledger
        </button>
        <button
          onClick={() => onNavigate('f17')}
          className={activeLink === 'results' ? 'text-indigo-600 font-semibold' : 'text-slate-600 hover:text-slate-900'}
        >
          Results
        </button>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={() => onNavigate('f19')}
          className="text-xs text-slate-500 hover:text-slate-800 font-medium px-2 py-1 transition"
        >
          Admin Portal
        </button>
        <button
          onClick={() => onNavigate('f5')}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition shadow-sm"
        >
          Student Login
        </button>
      </div>
    </nav>
  );
}
