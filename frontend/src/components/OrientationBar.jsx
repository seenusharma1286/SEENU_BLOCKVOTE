import React from 'react';

export default function OrientationBar({ 
  currentFrame, 
  onPrev, 
  onNext, 
  currentIndex, 
  totalFrames 
}) {
  return (
    <div className="bg-indigo-50 border-b border-indigo-100 px-6 py-2 flex items-center justify-between text-xs text-indigo-900 select-none">
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
        <span className="font-bold uppercase tracking-wider text-[11px] text-indigo-600">
          {currentFrame.flow.toUpperCase()}
        </span>
        <span className="text-indigo-400">/</span>
        <span className="font-semibold text-slate-800">
          {currentFrame.title}
        </span>
      </div>
      <div className="flex items-center gap-3 text-indigo-600">
        <span className="hidden sm:inline text-indigo-500 text-[11px]">
          Simulated Stack: Python FastAPI + PostgreSQL + SHA-256 hashlib
        </span>
        <button
          onClick={onPrev}
          disabled={currentIndex === 0}
          className={`font-medium px-2 py-0.5 rounded transition ${
            currentIndex === 0
              ? 'opacity-40 cursor-not-allowed text-slate-400'
              : 'hover:text-indigo-950 hover:bg-indigo-100'
          }`}
          title="Previous Frame (Keyboard: ←)"
        >
          ← Prev
        </button>
        <span className="text-[11px] font-mono text-slate-400">
          {currentIndex + 1}/{totalFrames}
        </span>
        <button
          onClick={onNext}
          disabled={currentIndex === totalFrames - 1}
          className={`font-medium px-2 py-0.5 rounded transition ${
            currentIndex === totalFrames - 1
              ? 'opacity-40 cursor-not-allowed text-slate-400'
              : 'hover:text-indigo-950 hover:bg-indigo-100'
          }`}
          title="Next Frame (Keyboard: →)"
        >
          Next →
        </button>
      </div>
    </div>
  );
}
