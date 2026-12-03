import React from 'react';

export default function ElectionDetailsPage({ onNavigate, mockData, currentUserRole }) {
  const election = mockData.elections[0];

  return (
    <div className="max-w-5xl mx-auto px-6 py-10 space-y-8">
      {/* Back Link */}
      <button
        onClick={() => onNavigate('elections')}
        className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1.5 font-medium cursor-pointer"
      >
        ← Back to All Elections
      </button>

      {/* Main Election Details Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 space-y-8">
        
        {/* Header Block */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                ● Voting Active
              </span>
              <span className="text-xs font-mono text-slate-400">ID: {election.id}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {election.title}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Apex Institute of Technology • Campus-Wide General Election
            </p>
          </div>

          <div>
            {currentUserRole === 'voter' ? (
              <button
                onClick={() => onNavigate('voter-vote-flow')}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-200 transition cursor-pointer"
              >
                Proceed to Voting Booth →
              </button>
            ) : (
              <button
                onClick={() => onNavigate('login')}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-200 transition cursor-pointer"
              >
                Sign In to Vote Now →
              </button>
            )}
          </div>
        </div>

        {/* Specifications Meta Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-4 border-b border-slate-100 text-xs">
          <div>
            <div className="text-slate-400 uppercase font-semibold text-[10px]">Voting Window</div>
            <div className="font-semibold text-slate-800 mt-1">Oct 06, 09:00 - Oct 07, 18:00 IST</div>
          </div>
          <div>
            <div className="text-slate-400 uppercase font-semibold text-[10px]">Eligibility Criteria</div>
            <div className="font-semibold text-slate-800 mt-1">Enrolled UG & PG Students (Batch 2023-2027)</div>
          </div>
          <div>
            <div className="text-slate-400 uppercase font-semibold text-[10px]">Cryptographic Integrity</div>
            <div className="font-mono text-indigo-600 font-semibold mt-1">SHA-256 Chained Blocks (Active: #1042)</div>
          </div>
        </div>

        {/* Candidate Roster */}
        <div className="space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Official Candidates for Executive Council</h3>
            <p className="text-xs text-slate-500">Nominated candidates cleared by the Chief Returning Officer.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-2">
            {mockData.candidates.map((cand) => (
              <div
                key={cand.id}
                className="p-5 rounded-2xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-indigo-300 hover:shadow-md transition space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow-sm shadow-indigo-200">
                    {cand.initials}
                  </div>
                  <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
                    #{cand.code}
                  </span>
                </div>

                <div>
                  <div className="font-bold text-sm text-slate-900">{cand.name}</div>
                  <div className="text-xs text-slate-500">Dept of {cand.dept} • {cand.semester}</div>
                </div>

                <div className="pt-2 border-t border-slate-200/60 text-xs space-y-1">
                  <div className="text-indigo-600 font-medium">
                    Symbol: <strong>{cand.symbol}</strong>
                  </div>
                  <p className="text-slate-600 text-[11px] leading-relaxed">
                    "{cand.manifestoSummary}"
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Banner */}
        <div className="p-4 bg-indigo-50/70 rounded-2xl border border-indigo-100 flex flex-wrap items-center justify-between gap-4 text-xs text-indigo-900">
          <div>
            <span className="font-bold">PostgreSQL Integrity Rule:</span> Only enrolled students with unspent voting tokens can sign transactions into Block #1043.
          </div>
          <button
            onClick={() => onNavigate('results')}
            className="text-xs text-indigo-600 font-bold hover:underline cursor-pointer"
          >
            Inspect Live Turnout →
          </button>
        </div>

      </div>
    </div>
  );
}
