import React from 'react';

export default function ResultsPage({ onNavigate, mockData }) {
  return (
    <div className="max-w-5xl mx-auto px-6 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-200">
            Public Election Tally
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-2">
            Election Results & Certified Tallies
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time ballot tally computed directly from verified blockchain ledger blocks #1001 to #1043.
          </p>
        </div>
        <div className="p-3 bg-white border border-slate-200 rounded-2xl shadow-xs text-right">
          <div className="text-[10px] uppercase font-semibold text-slate-400">Total Validated Ballots</div>
          <div className="text-xl font-mono font-extrabold text-indigo-600">
            {mockData.totalVotes.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Main Results Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <h3 className="font-extrabold text-slate-900 text-lg">
              Student Council Election 2026 — Executive President
            </h3>
            <div className="text-xs text-slate-500 mt-0.5">
              Audited against Blocks #1001 through #1043 • PostgreSQL Foreign Key Sealed
            </div>
          </div>
          <span className="text-xs bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full font-bold border border-emerald-200">
            Turnout: 82.4% (1,420 of 1,724)
          </span>
        </div>

        {/* Progress Bars for Candidates */}
        <div className="space-y-6">
          {/* Candidate 1 */}
          <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100 space-y-2">
            <div className="flex justify-between items-center text-xs font-semibold">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-[10px]">
                  PS
                </span>
                <span className="text-slate-900 font-bold text-sm">Priya Sen (Leading)</span>
                <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold">
                  PROJECTED WINNER
                </span>
              </div>
              <span className="text-indigo-700 font-mono font-bold text-sm">642 votes (45.2%)</span>
            </div>
            <div className="w-full h-3 bg-indigo-100/70 rounded-full overflow-hidden">
              <div className="h-full bg-indigo-600 rounded-full transition-all duration-1000" style={{ width: '45.2%' }}></div>
            </div>
            <div className="text-[11px] text-slate-500 flex justify-between">
              <span>Dept of Computer Science & Engineering</span>
              <span>Symbol: Book & Quill</span>
            </div>
          </div>

          {/* Candidate 2 */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <div className="flex justify-between items-center text-xs font-semibold">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 font-bold flex items-center justify-center text-[10px]">
                  AP
                </span>
                <span className="text-slate-900 font-bold">Aarav Patel</span>
              </div>
              <span className="text-slate-700 font-mono font-bold">498 votes (35.1%)</span>
            </div>
            <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
              <div className="h-full bg-indigo-400 rounded-full transition-all duration-1000" style={{ width: '35.1%' }}></div>
            </div>
            <div className="text-[11px] text-slate-500 flex justify-between">
              <span>Dept of Mechanical Engineering</span>
              <span>Symbol: Torch of Progress</span>
            </div>
          </div>

          {/* Candidate 3 */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <div className="flex justify-between items-center text-xs font-semibold">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 font-bold flex items-center justify-center text-[10px]">
                  VN
                </span>
                <span className="text-slate-900 font-bold">Vikramaditya Nair</span>
              </div>
              <span className="text-slate-700 font-mono font-bold">230 votes (16.2%)</span>
            </div>
            <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
              <div className="h-full bg-indigo-300 rounded-full transition-all duration-1000" style={{ width: '16.2%' }}></div>
            </div>
            <div className="text-[11px] text-slate-500 flex justify-between">
              <span>Dept of Electronics & Communication</span>
              <span>Symbol: Tech Circuit</span>
            </div>
          </div>

          {/* NOTA */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <div className="flex justify-between items-center text-xs font-semibold">
              <span className="text-slate-500 font-medium">None of the Above (NOTA)</span>
              <span className="text-slate-500 font-mono">50 votes (3.5%)</span>
            </div>
            <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
              <div className="h-full bg-slate-400 rounded-full transition-all duration-1000" style={{ width: '3.5%' }}></div>
            </div>
          </div>
        </div>

        {/* Cryptographic Proof Banner */}
        <div className="p-4 bg-slate-900 text-white rounded-2xl border border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="space-y-0.5">
            <div className="font-bold text-emerald-400 flex items-center gap-1.5">
              <span>✓ Cryptographic Integrity Verified</span>
            </div>
            <p className="text-slate-400 text-[11px]">
              All 1,420 ballot transaction hashes recomputed without collision or tampering.
            </p>
          </div>
          <button
            onClick={() => onNavigate('admin-login')}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-xs transition cursor-pointer"
          >
            Launch Ledger Auditor (Admin) →
          </button>
        </div>

      </div>
    </div>
  );
}
