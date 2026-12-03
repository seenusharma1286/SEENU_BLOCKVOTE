import React from 'react';

export default function HomePage({ onNavigate, mockData }) {
  const activeElection = mockData.elections[0];

  return (
    <div className="space-y-16 py-8">

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

          <div className="lg:col-span-7 space-y-6">
            {/* <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Educational DBMS Blockchain Prototype • Zero Web3 / Crypto Overhead
            </div> */}

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#111827] tracking-tight leading-[1.12]">
              Your Vote. <br />
              Your Voice. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-indigo-700 to-indigo-900">
                Your Campus.
              </span>
            </h1>

            <p className="text-slate-600 text-base sm:text-lg leading-relaxed max-w-xl">
              {/* BlockVote brings cryptographic transparency to university elections. Every ballot generates a verifiable SHA-256 hash linked directly into an immutable sequential ledger implemented on Python and PostgreSQL. */}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => onNavigate('elections')}
                className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-indigo-200 hover:shadow-indigo-300 transition-all text-sm cursor-pointer"
              >
                Explore Active Elections →
              </button>
              <button
                onClick={() => onNavigate('about')}
                className="px-6 py-3.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold rounded-xl transition text-sm cursor-pointer shadow-xs"
              >
                How Integrity Ledger Works
              </button>
            </div>

            {/* <div className="pt-8 border-t border-slate-200 grid grid-cols-3 gap-6 text-xs text-slate-500">
              <div>
                <span className="font-extrabold text-slate-900 text-xl block">100%</span>
                <span className="text-slate-600 font-medium">Private Python Ledger</span>
              </div>
              <div>
                <span className="font-extrabold text-slate-900 text-xl block">SHA-256</span>
                <span className="text-slate-600 font-medium">Cryptographic Hashes</span>
              </div>
              <div>
                <span className="font-extrabold text-slate-900 text-xl block">PostgreSQL</span>
                <span className="text-slate-600 font-medium">ACID Storage & Foreign Keys</span>
              </div>
            </div> */}
          </div>

          {/* Right Spotlight Card */}
          <div className="lg:col-span-5">
            <div className="bg-white p-7 rounded-3xl border border-slate-200/90 shadow-xl space-y-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full blur-2xl -z-10"></div>

              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <span className="w-3 h-3 rounded-full bg-emerald-500 animate-ping"></span>
                  <span className="font-bold text-sm text-slate-900">Featured Active Ballot</span>
                </div>
                <span className="text-xs bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full font-mono font-bold border border-indigo-100">
                  Block #1042
                </span>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1.5">
                <div className="text-[11px] font-bold text-indigo-600 uppercase tracking-wider">
                  {activeElection.category}
                </div>
                <div className="font-bold text-slate-900 text-lg leading-snug">
                  {activeElection.title}
                </div>
                <div className="text-xs text-slate-500">
                  Goa College of Engineering • All Academic Departments
                </div>
              </div>

              {/* Cryptographic Link Card */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>Cryptographic Block Link Preview</span>
                  <span className="text-[10px] text-emerald-600 font-mono">Status: Verified Intact</span>
                </div>
                <div className="p-4 bg-slate-900 rounded-2xl font-mono text-[11px] text-slate-300 space-y-2 shadow-inner border border-slate-800">
                  <div className="flex justify-between items-center text-slate-400">
                    <span className="text-slate-500">prev_hash:</span>
                    <span className="text-indigo-400 font-medium truncate max-w-[190px]">
                      00007b819f201e74...
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-slate-400">
                    <span className="text-slate-500">current_hash:</span>
                    <span className="text-emerald-400 font-medium truncate max-w-[190px]">
                      0000a3f89c642e17...
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-slate-400">
                    <span className="text-slate-500">merkle_root:</span>
                    <span className="text-slate-300 font-medium truncate max-w-[190px]">
                      4a5e1e4baab89f92...
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <button
                  onClick={() => onNavigate('election-details')}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-md shadow-indigo-100 cursor-pointer"
                >
                  View Election & Cast Vote →
                </button>
                <div className="text-center">
                  <button
                    onClick={() => onNavigate('login')}
                    className="text-xs text-indigo-600 font-medium hover:underline cursor-pointer"
                  >
                    Already registered? Sign in as voter
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Step Process Section */}
      {/* <section className="bg-slate-100/70 border-y border-slate-200 py-16"> */}
        {/* <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-12"> */}
            {/* <span className="text-xs font-bold tracking-wider uppercase text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-200">
              DBMS Ledger Pipeline
            </span> */}
            {/* <h2 className="text-3xl font-extrabold text-slate-900 mt-3">
              How BlockVote Secures Campus Elections
            </h2>
            <p className="text-slate-600 text-sm mt-2">
              Unlike ordinary database forms where records can be silently edited, BlockVote constructs an immutable cryptographic chain using Python <code className="bg-slate-200 px-1 py-0.5 rounded text-indigo-600 font-mono">hashlib</code> and PostgreSQL constraints.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white font-bold flex items-center justify-center text-base mb-4 shadow-sm shadow-indigo-200">
                1
              </div>
              <h3 className="font-bold text-slate-900 text-base mb-1.5">Student Verification</h3>
              <p className="text-slate-500 text-xs leading-relaxed">
                Voter records are verified against registrar enrollment in PostgreSQL with unique roll constraints to guarantee one-student-one-vote.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white font-bold flex items-center justify-center text-base mb-4 shadow-sm shadow-indigo-200">
                2
              </div>
              <h3 className="font-bold text-slate-900 text-base mb-1.5">Blinded Vote Store</h3>
              <p className="text-slate-500 text-xs leading-relaxed">
                Ballot choice is anonymized; the student eligibility token is atomically marked as spent to prevent double-voting.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white font-bold flex items-center justify-center text-base mb-4 shadow-sm shadow-indigo-200">
                3
              </div>
              <h3 className="font-bold text-slate-900 text-base mb-1.5">SHA-256 Block Seal</h3>
              <p className="text-slate-500 text-xs leading-relaxed">
                Transactions are hashed and sealed into sequential blocks using the hash of the preceding block, forming an unbroken mathematical chain.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white font-bold flex items-center justify-center text-base mb-4 shadow-sm shadow-indigo-200">
                4
              </div>
              <h3 className="font-bold text-slate-900 text-base mb-1.5">Public Auditability</h3>
              <p className="text-slate-500 text-xs leading-relaxed">
                Any student, professor, or auditor can execute the verification script to re-calculate every hash and prove zero tampering.
              </p>
            </div>
          </div>
        </div> */}
      {/* </section> */}

      {/* Quick Access CTA Section */}
      <section className="max-w-7xl mx-auto px-6">
        <div className="bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-950 text-white rounded-3xl p-10 sm:p-14 shadow-2xl relative overflow-hidden">
          <div className="max-w-2xl space-y-4">
            <span className="text-xs uppercase font-bold tracking-wider text-indigo-400 bg-indigo-900/60 px-3 py-1 rounded-full border border-indigo-700/50">
              Campus Democracy Reimagined
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Ready to cast your student vote?
            </h2>
            <p className="text-slate-300 text-sm leading-relaxed">
              Log in with your official Apex Institute roll number and institutional email to enter the cryptographic voting booth.
            </p>
            <div className="flex flex-wrap gap-4 pt-4">
              <button
                onClick={() => onNavigate('login')}
                className="px-6 py-3 bg-white text-indigo-950 hover:bg-slate-100 font-bold rounded-xl text-xs shadow-md transition cursor-pointer"
              >
                Log In to Voter Portal →
              </button>
              <button
                onClick={() => onNavigate('register')}
                className="px-6 py-3 bg-indigo-700 hover:bg-indigo-600 text-white font-bold rounded-xl text-xs transition cursor-pointer"
              >
                New Student? Register Profile
              </button>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
