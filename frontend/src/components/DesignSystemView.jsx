import React, { useState } from 'react';

export default function DesignSystemView({ onCopyHash }) {
  const [copied, setCopied] = useState(false);
  const sampleHash = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';

  const handleCopy = () => {
    navigator.clipboard?.writeText(sampleHash);
    setCopied(true);
    if (onCopyHash) onCopyHash('SHA-256 Hash copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex-1 p-8 max-w-7xl mx-auto w-full">
      <div className="mb-10 pb-6 border-b border-slate-200">
        <div className="inline-flex items-center gap-2 text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-800 mb-2">
          BLOCKVOTE DESIGN SYSTEM V1.0
        </div>
        <h1 className="text-3xl font-extrabold text-[#111827]">
          Component Architecture & Design Tokens
        </h1>
        <p className="text-slate-600 text-sm mt-2 max-w-3xl">
          Designed for seamless translation into React + Tailwind CSS frontend paired with Python FastAPI and PostgreSQL backend.
          Built with high-contrast accessibility, Inter typography, and clear cryptographic visual feedback.
        </p>
      </div>

      {/* Color Palette Tokens */}
      <section className="mb-12">
        <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-indigo-600"></span>
          Core Color Palette Tokens
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
          <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
            <div className="h-16 rounded-lg bg-[#4F46E5] mb-2 shadow-inner"></div>
            <div className="font-semibold text-xs text-slate-900">Primary Indigo</div>
            <div className="text-[11px] font-mono text-slate-500">#4F46E5 / bg-indigo-600</div>
          </div>
          <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
            <div className="h-16 rounded-lg bg-[#1E1B4B] mb-2 shadow-inner"></div>
            <div className="font-semibold text-xs text-slate-900">Deep Indigo Navy</div>
            <div className="text-[11px] font-mono text-slate-500">#1E1B4B / Dark Surfaces</div>
          </div>
          <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
            <div className="h-16 rounded-lg bg-[#F8FAFC] border border-slate-300 mb-2"></div>
            <div className="font-semibold text-xs text-slate-900">App Canvas</div>
            <div className="text-[11px] font-mono text-slate-500">#F8FAFC / bg-slate-50</div>
          </div>
          <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
            <div className="h-16 rounded-lg bg-[#10B981] mb-2 shadow-inner"></div>
            <div className="font-semibold text-xs text-slate-900">Verified Emerald</div>
            <div className="text-[11px] font-mono text-slate-500">#10B981 / Integrity Verified</div>
          </div>
          <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
            <div className="h-16 rounded-lg bg-[#F43F5E] mb-2 shadow-inner"></div>
            <div className="font-semibold text-xs text-slate-900">Tamper Rose</div>
            <div className="text-[11px] font-mono text-slate-500">#F43F5E / Hash Mismatch</div>
          </div>
          <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
            <div className="h-16 rounded-lg bg-[#F59E0B] mb-2 shadow-inner"></div>
            <div className="font-semibold text-xs text-slate-900">Pending Amber</div>
            <div className="text-[11px] font-mono text-slate-500">#F59E0B / Approval Pending</div>
          </div>
        </div>
      </section>

      {/* Component Library Showcase */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        {/* Buttons & Interactive Badges */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-4 text-sm uppercase tracking-wider text-slate-500">
            Buttons & Actions
          </h3>
          <div className="flex flex-wrap gap-3 mb-6">
            <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium text-sm shadow-sm transition">
              Primary Action
            </button>
            <button className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg font-medium text-sm transition">
              Secondary Action
            </button>
            <button className="px-4 py-2 bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-700 rounded-lg font-medium text-sm transition">
              Danger / Disqualify
            </button>
            <button disabled className="px-4 py-2 bg-slate-100 text-slate-400 rounded-lg font-medium text-sm cursor-not-allowed">
              Disabled State
            </button>
          </div>

          <h3 className="font-bold text-slate-900 mb-4 text-sm uppercase tracking-wider text-slate-500">
            Status Badges
          </h3>
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Verified Voter
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Pending Review
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span> Tamper Detected
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span> Block #1042 Sealed
            </span>
          </div>
        </div>

        {/* Monospace Hash Chips & Inputs */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-4 text-sm uppercase tracking-wider text-slate-500">
            Cryptographic Hash Chip
          </h3>
          <div className="p-3 bg-slate-900 rounded-xl text-slate-300 font-mono text-xs flex items-center justify-between gap-2 border border-slate-800 mb-6">
            <div className="truncate">
              <span className="text-indigo-400">SHA256:</span> {sampleHash}
            </div>
            <button
              onClick={handleCopy}
              className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 px-2 py-1 rounded border border-slate-700 shrink-0 transition"
            >
              {copied ? 'Copied ✓' : 'Copy'}
            </button>
          </div>

          <h3 className="font-bold text-slate-900 mb-4 text-sm uppercase tracking-wider text-slate-500">
            Form Inputs & Validation
          </h3>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Institutional Student Email
              </label>
              <input
                type="text"
                defaultValue="rohan.sharma@apex.edu"
                readOnly
                className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Target Academic Department
              </label>
              <select className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-800">
                <option>Computer Science & Engineering</option>
                <option>Electronics & Communication</option>
                <option>Mechanical Engineering</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
