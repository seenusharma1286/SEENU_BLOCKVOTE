import React from 'react';
import { frames } from '../data/framesData';

export default function Header({ 
  currentFrameId, 
  onSelectFrame, 
  appView, 
  setAppView, 
  onSimulateRole 
}) {
  return (
    <header className="sticky top-0 z-50 bg-[#1E1B4B] text-white border-b border-indigo-900 shadow-lg px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
      {/* Brand / Mode Indicator */}
      <div className="flex items-center gap-3">
        <div 
          onClick={() => onSelectFrame('f1')} 
          className="flex items-center gap-2 cursor-pointer group"
          title="Back to Landing Page"
        >
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white shadow-md group-hover:bg-indigo-500 transition">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
            </svg>
          </div>
          <div>
            <span className="font-extrabold tracking-tight text-white text-base">
              BLOCK<span className="text-indigo-400">VOTE</span>
            </span>
            <span className="hidden sm:inline-block text-xs bg-indigo-950 text-indigo-300 px-2 py-0.5 rounded border border-indigo-800 ml-2 font-mono">
              DBMS SHA-256 LEDGER
            </span>
          </div>
        </div>
      </div>

      {/* Quick Flow Navigation Controls */}
      <div className="flex items-center gap-2 flex-wrap text-xs">
        <div className="flex bg-indigo-950 p-1 rounded-lg border border-indigo-800">
          <button
            onClick={() => setAppView('interactive')}
            className={`px-2.5 py-1 rounded font-medium transition ${
              appView === 'interactive'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-indigo-300 hover:text-white'
            }`}
          >
            Interactive Flow
          </button>
          <button
            onClick={() => setAppView('gallery')}
            className={`px-2.5 py-1 rounded font-medium transition ${
              appView === 'gallery'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-indigo-300 hover:text-white'
            }`}
          >
            All 30 Frames Grid
          </button>
          <button
            onClick={() => setAppView('design-system')}
            className={`px-2.5 py-1 rounded font-medium transition ${
              appView === 'design-system'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-indigo-300 hover:text-white'
            }`}
          >
            Component System
          </button>
        </div>

        {/* Quick Frame Selector Dropdown */}
        <div className="relative">
          <select
            value={currentFrameId}
            onChange={(e) => onSelectFrame(e.target.value)}
            className="bg-indigo-950 border border-indigo-700 text-indigo-200 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-400 cursor-pointer"
          >
            <optgroup label="PUBLIC FLOW (Frames 01-07)">
              {frames.slice(0, 7).map((f) => (
                <option key={f.id} value={f.id}>
                  {f.title}
                </option>
              ))}
            </optgroup>
            <optgroup label="VOTER FLOW (Frames 08-18)">
              {frames.slice(7, 18).map((f) => (
                <option key={f.id} value={f.id}>
                  {f.title}
                </option>
              ))}
            </optgroup>
            <optgroup label="ADMIN FLOW (Frames 19-30)">
              {frames.slice(18, 30).map((f) => (
                <option key={f.id} value={f.id}>
                  {f.title}
                </option>
              ))}
            </optgroup>
          </select>
        </div>

        {/* Quick Role Switcher Buttons */}
        <div className="hidden md:flex items-center gap-1.5 border-l border-indigo-800 pl-2">
          <button
            onClick={() => onSimulateRole('public')}
            className="px-2 py-1 bg-indigo-900/60 hover:bg-indigo-800 rounded text-indigo-200 transition"
            title="Switch to Public landing page (Frame 01)"
          >
            Public
          </button>
          <button
            onClick={() => onSimulateRole('voter')}
            className="px-2 py-1 bg-emerald-900/40 border border-emerald-700/50 hover:bg-emerald-800/60 rounded text-emerald-300 transition"
            title="Switch to Voter dashboard (Frame 08)"
          >
            Voter: Rohan
          </button>
          <button
            onClick={() => onSimulateRole('admin')}
            className="px-2 py-1 bg-indigo-600 hover:bg-indigo-500 rounded text-white font-semibold transition"
            title="Switch to Admin panel (Frame 20)"
          >
            Admin Panel
          </button>
        </div>
      </div>
    </header>
  );
}
