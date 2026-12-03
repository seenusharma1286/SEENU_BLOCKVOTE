import React, { useState } from 'react';
import { frames } from '../data/framesData';

export default function GalleryView({ onSelectFrame }) {
  const [filter, setFilter] = useState('all');

  const filteredFrames = frames.filter((f) => {
    if (filter === 'all') return true;
    return f.role === filter;
  });

  return (
    <div className="flex-1 p-8 bg-slate-900 text-slate-100 min-h-[calc(100vh-60px)]">
      <div className="max-w-7xl mx-auto mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <span>BlockVote UI/UX Prototype Canvas</span>
            <span className="text-xs bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 px-2 py-0.5 rounded">
              30 High-Fidelity Frames
            </span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Complete visual hierarchy for educational DBMS blockchain voting prototype.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`text-xs px-3 py-1.5 rounded-lg transition font-medium ${
              filter === 'all'
                ? 'bg-indigo-600 text-white shadow'
                : 'bg-slate-800 text-slate-300 hover:text-white'
            }`}
          >
            All (30)
          </button>
          <button
            onClick={() => setFilter('public')}
            className={`text-xs px-3 py-1.5 rounded-lg transition font-medium ${
              filter === 'public'
                ? 'bg-indigo-600 text-white shadow'
                : 'bg-slate-800 text-slate-300 hover:text-white'
            }`}
          >
            Public (1-7)
          </button>
          <button
            onClick={() => setFilter('voter')}
            className={`text-xs px-3 py-1.5 rounded-lg transition font-medium ${
              filter === 'voter'
                ? 'bg-indigo-600 text-white shadow'
                : 'bg-slate-800 text-slate-300 hover:text-white'
            }`}
          >
            Voter (8-18)
          </button>
          <button
            onClick={() => setFilter('admin')}
            className={`text-xs px-3 py-1.5 rounded-lg transition font-medium ${
              filter === 'admin'
                ? 'bg-indigo-600 text-white shadow'
                : 'bg-slate-800 text-slate-300 hover:text-white'
            }`}
          >
            Admin (19-30)
          </button>
        </div>
      </div>

      {/* 30 Frames Grid */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredFrames.map((f) => (
          <div
            key={f.id}
            className="bg-slate-800/90 rounded-xl border border-slate-700 overflow-hidden hover:border-indigo-500 hover:shadow-lg hover:shadow-indigo-950 transition group flex flex-col justify-between"
          >
            <div className="p-4 bg-slate-950/60 border-b border-slate-700/60 flex items-center justify-between">
              <span className="text-xs font-mono text-indigo-400 font-bold">
                {String(f.number).padStart(2, '0')}.
              </span>
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                  f.role === 'public'
                    ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                    : f.role === 'voter'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                }`}
              >
                {f.flow}
              </span>
            </div>
            
            <div className="p-5">
              <h4 className="font-bold text-white text-base group-hover:text-indigo-300 transition mb-2">
                {f.title}
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                High-fidelity production screen with Tailwind CSS design tokens, DBMS transaction flows, and cryptographic verification UI.
              </p>
            </div>

            <div className="p-4 bg-slate-900 border-t border-slate-800/80 flex items-center justify-between">
              <button
                onClick={() => onSelectFrame(f.id)}
                className="text-xs text-indigo-400 group-hover:text-indigo-300 font-semibold flex items-center gap-1.5 transition"
              >
                Open Full Interactive Frame →
              </button>
              <span className="text-[10px] text-slate-500 font-mono">
                Frame {f.id.toUpperCase()}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
