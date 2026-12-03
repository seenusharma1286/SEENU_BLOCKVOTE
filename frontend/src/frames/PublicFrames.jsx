import React, { useState } from 'react';
import PublicNav from '../components/PublicNav';

export default function PublicFrames({ 
  frameId, 
  onNavigate, 
  mockData, 
  showToast 
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [loginEmail, setLoginEmail] = useState('rohan.sharma@apex.edu');
  const [loginPassword, setLoginPassword] = useState('password123');

  // Registration Form State
  const [regName, setRegName] = useState('Rohan Sharma');
  const [regRoll, setRegRoll] = useState('AIT-2023-CS-084');
  const [regEmail, setRegEmail] = useState('rohan.sharma@apex.edu');
  const [regDept, setRegDept] = useState('Computer Science & Engg');
  const [regSem, setRegSem] = useState('Semester 6 (Batch 2023)');

  // Filtered elections for Frame 3
  const filteredElections = mockData.elections.filter((elec) => {
    const matchesSearch = elec.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          elec.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'All Statuses' || elec.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Frame 01: Home / Landing Page
  if (frameId === 'f1') {
    return (
      <div className="flex-1 flex flex-col">
        <PublicNav activeLink="home" onNavigate={onNavigate} />
        <div className="flex-1 max-w-7xl mx-auto px-6 py-12 flex flex-col justify-center w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                <span className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse"></span>
                Educational DBMS Blockchain Prototype • No Web3 / Crypto
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#111827] tracking-tight leading-[1.15]">
                Your Vote. <br />
                Your Voice. <br />
                <span className="text-indigo-600">Your Campus.</span>
              </h1>
              <p className="text-slate-600 text-base sm:text-lg leading-relaxed max-w-xl">
                BlockVote brings cryptographic transparency to university elections. Every ballot generates a verifiable SHA-256 hash linked directly into an immutable sequential ledger implemented on Python and PostgreSQL.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  onClick={() => onNavigate('f3')}
                  className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-indigo-200 transition text-sm cursor-pointer"
                >
                  Explore Elections
                </button>
                <button
                  onClick={() => onNavigate('f2')}
                  className="px-6 py-3 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold rounded-xl transition text-sm cursor-pointer"
                >
                  How Integrity Ledger Works
                </button>
              </div>
              <div className="pt-6 border-t border-slate-200 flex items-center gap-8 text-xs text-slate-500">
                <div>
                  <span className="font-bold text-slate-900 text-sm block">100%</span>
                  Private Python Ledger
                </div>
                <div>
                  <span className="font-bold text-slate-900 text-sm block">SHA-256</span>
                  Hashing Engine
                </div>
                <div>
                  <span className="font-bold text-slate-900 text-sm block">PostgreSQL</span>
                  ACID Transactions
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xl space-y-5">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></div>
                    <span className="font-bold text-sm text-slate-900">Live Active Election</span>
                  </div>
                  <span className="text-xs bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full font-mono font-medium">
                    Block #1042
                  </span>
                </div>

                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
                  <div className="text-xs font-semibold text-slate-500 uppercase">
                    Student Council Election 2026
                  </div>
                  <div className="font-bold text-slate-900 text-base">Executive Council Ballot</div>
                  <div className="text-xs text-slate-600">Apex Institute of Technology • All Departments</div>
                </div>

                <div className="space-y-3">
                  <div className="text-xs font-semibold text-slate-700">Cryptographic Block Link Preview</div>
                  <div className="p-3 bg-slate-900 rounded-xl font-mono text-[11px] text-slate-300 space-y-1.5">
                    <div className="flex justify-between text-slate-400">
                      <span>prev_hash:</span>
                      <span className="text-indigo-400 truncate max-w-[170px]">00007b819f201e74...</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>current_hash:</span>
                      <span className="text-emerald-400 truncate max-w-[170px]">0000a3f89c642e17...</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>merkle_root:</span>
                      <span className="text-slate-300 truncate max-w-[170px]">4a5e1e4baab89f92...</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => onNavigate('f4')}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-md shadow-indigo-100"
                >
                  View Election & Cast Vote →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Frame 02: About BlockVote & SHA-256 Integrity
  if (frameId === 'f2') {
    return (
      <div className="flex-1 flex flex-col">
        <PublicNav activeLink="about" onNavigate={onNavigate} />
        <div className="flex-1 max-w-5xl mx-auto px-6 py-12 w-full">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold tracking-wider uppercase text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
              Educational DBMS Architecture
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-3">
              How BlockVote Ensures Voting Integrity
            </h1>
            <p className="text-slate-600 text-sm mt-2">
              Traditional web forms can be silently updated in a database. BlockVote implements a sequential SHA-256 hash chain so any tampering invalidates the mathematical link.
            </p>
          </div>

          {/* 4 Step Process */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-sm mb-3">
                1
              </div>
              <h3 className="font-bold text-slate-900 text-sm mb-1">Student Verification</h3>
              <p className="text-slate-500 text-xs leading-relaxed">
                Voter records are verified against registrar enrollment in PostgreSQL with unique roll constraints.
              </p>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-sm mb-3">
                2
              </div>
              <h3 className="font-bold text-slate-900 text-sm mb-1">Blinded Vote Store</h3>
              <p className="text-slate-500 text-xs leading-relaxed">
                Vote choice is recorded anonymously; eligibility token is marked as spent to prevent double-voting.
              </p>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-sm mb-3">
                3
              </div>
              <h3 className="font-bold text-slate-900 text-sm mb-1">SHA-256 Block Seal</h3>
              <p className="text-slate-500 text-xs leading-relaxed">
                Python's <code className="bg-slate-100 px-1 py-0.5 rounded text-indigo-600 font-mono">hashlib.sha256</code> seals transactions into sequential blocks using the previous block's hash.
              </p>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-sm mb-3">
                4
              </div>
              <h3 className="font-bold text-slate-900 text-sm mb-1">Public Auditability</h3>
              <p className="text-slate-500 text-xs leading-relaxed">
                Any student or faculty auditor can re-compute the entire hash chain to verify that no votes were modified.
              </p>
            </div>
          </div>

          {/* Tech Stack Cards */}
          <div className="bg-indigo-950 text-white p-8 rounded-2xl border border-indigo-900 shadow-xl">
            <h3 className="font-bold text-lg mb-4 text-white">Project Technology Stack</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div className="p-3 bg-indigo-900/40 rounded-lg border border-indigo-800">
                <div className="font-bold text-indigo-300">Frontend</div>
                <div className="text-slate-200 mt-1">React + Tailwind CSS</div>
              </div>
              <div className="p-3 bg-indigo-900/40 rounded-lg border border-indigo-800">
                <div className="font-bold text-indigo-300">Backend API</div>
                <div className="text-slate-200 mt-1">Python FastAPI</div>
              </div>
              <div className="p-3 bg-indigo-900/40 rounded-lg border border-indigo-800">
                <div className="font-bold text-indigo-300">Relational DBMS</div>
                <div className="text-slate-200 mt-1">PostgreSQL 15</div>
              </div>
              <div className="p-3 bg-indigo-900/40 rounded-lg border border-indigo-800">
                <div className="font-bold text-indigo-300">Integrity Ledger</div>
                <div className="text-slate-200 mt-1">Python hashlib SHA-256</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Frame 03: Active Elections Explorer
  if (frameId === 'f3') {
    return (
      <div className="flex-1 flex flex-col">
        <PublicNav activeLink="elections" onNavigate={onNavigate} />
        <div className="flex-1 max-w-6xl mx-auto px-6 py-10 w-full">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Active Elections Explorer</h1>
              <p className="text-xs text-slate-500 mt-1">
                Explore current campus voting ballots and historical ledger archives.
              </p>
            </div>
            {/* Search & Filters */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Search election title..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="text-xs px-3 py-2 rounded-lg border border-slate-300 bg-white w-56 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="text-xs px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700"
              >
                <option>All Statuses</option>
                <option>Active</option>
                <option>Upcoming</option>
                <option>Concluded</option>
              </select>
            </div>
          </div>

          {/* Election Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filteredElections.map((elec) => (
              <div
                key={elec.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        elec.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-700 border border-slate-200'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          elec.status === 'Active' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
                        }`}
                      ></span>{' '}
                      {elec.status}
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">#{elec.id}</span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-base mb-1">{elec.title}</h3>
                  <p className="text-xs text-slate-500 mb-4 line-clamp-2">{elec.description}</p>
                  
                  <div className="space-y-1.5 text-xs text-slate-600 border-t border-slate-100 pt-3 mb-4">
                    <div className="flex justify-between">
                      <span>Candidates:</span>
                      <span className="font-semibold text-slate-900">{elec.candidatesCount} Candidates</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Votes Cast:</span>
                      <span className="font-semibold text-indigo-600 font-mono">{elec.votesCast} Cast</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Closes in:</span>
                      <span
                        className={`font-semibold ${
                          elec.status === 'Active' ? 'text-rose-600' : 'text-slate-500'
                        }`}
                      >
                        {elec.closesIn}
                      </span>
                    </div>
                  </div>
                </div>

                {elec.status === 'Active' ? (
                  <button
                    onClick={() => onNavigate('f4')}
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition"
                  >
                    View Election & Candidates
                  </button>
                ) : (
                  <button
                    onClick={() => onNavigate('f17')}
                    className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold transition"
                  >
                    View Certified Results
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Frame 04: Election Details & Candidate Roster
  if (frameId === 'f4') {
    return (
      <div className="flex-1 flex flex-col">
        <PublicNav activeLink="elections" onNavigate={onNavigate} />
        <div className="flex-1 max-w-5xl mx-auto px-6 py-10 w-full">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 mb-8">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    ● Voting Active
                  </span>
                  <span className="text-xs font-mono text-slate-400">ID: ELEC-2026-01</span>
                </div>
                <h1 className="text-2xl font-extrabold text-slate-900">Student Council Election 2026</h1>
                <p className="text-xs text-slate-500 mt-1">Apex Institute of Technology • Campus-Wide General Election</p>
              </div>
              <button
                onClick={() => onNavigate('f5')}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-200 transition"
              >
                Login to Vote Now →
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-6 border-b border-slate-100 text-xs">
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

            <div className="pt-6">
              <h3 className="font-bold text-slate-900 text-sm mb-4">Official Candidates for Executive Council</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {mockData.candidates.map((cand) => (
                  <div
                    key={cand.id}
                    className={`p-4 rounded-xl border transition ${
                      cand.name === 'Priya Sen'
                        ? 'bg-indigo-50/50 border-indigo-200'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-full font-bold flex items-center justify-center text-sm mb-2 ${
                        cand.name === 'Priya Sen'
                          ? 'bg-indigo-600 text-white shadow'
                          : 'bg-indigo-100 text-indigo-700'
                      }`}
                    >
                      {cand.initials}
                    </div>
                    <div className="font-bold text-xs text-slate-900">{cand.name}</div>
                    <div className="text-[11px] text-slate-500">Dept of {cand.dept}</div>
                    <div className="text-[11px] text-indigo-600 font-medium mt-1">
                      Symbol: {cand.symbol}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Frame 05: Voter Authentication (Login)
  if (frameId === 'f5') {
    return (
      <div className="flex-1 flex flex-col">
        <PublicNav activeLink="login" onNavigate={onNavigate} />
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-xl p-8">
            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-xl bg-indigo-600 text-white font-bold mx-auto flex items-center justify-center shadow-md shadow-indigo-200 mb-3">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Voter Authentication</h2>
              <p className="text-xs text-slate-500 mt-1">Apex Institute of Technology • Student Portal</p>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Institutional Student Email</label>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Password</label>
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <label className="flex items-center gap-1.5 text-slate-600 cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded text-indigo-600" /> Remember on this workstation
                </label>
                <a href="#forgot" onClick={(e) => { e.preventDefault(); showToast('Password reset link sent to institutional email.'); }} className="text-indigo-600 hover:underline">
                  Forgot password?
                </a>
              </div>

              <button
                onClick={() => {
                  showToast('Authentication successful. Welcome, Rohan Sharma.');
                  onNavigate('f8');
                }}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition shadow-sm"
              >
                Sign In to Cast Vote
              </button>

              <div className="pt-4 border-t border-slate-100 text-center text-xs text-slate-500">
                New student voter?{' '}
                <button
                  onClick={() => onNavigate('f6')}
                  className="text-indigo-600 font-semibold hover:underline"
                >
                  Register your profile
                </button>
              </div>

              {/* Quick Demo Fill Helper */}
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-[11px] text-slate-600 flex items-center justify-between">
                <span>Demo Voter: Rohan Sharma</span>
                <button
                  onClick={() => onNavigate('f8')}
                  className="text-indigo-600 font-semibold underline"
                >
                  Auto-Login
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Frame 06: Voter Registration Portal
  if (frameId === 'f6') {
    return (
      <div className="flex-1 flex flex-col">
        <PublicNav activeLink="register" onNavigate={onNavigate} />
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-xl p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-slate-900">Student Voter Registration</h2>
              <p className="text-xs text-slate-500 mt-1">Enroll your institutional identity for cryptographic voting eligibility.</p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                showToast('Registration submitted for administrative review.');
                onNavigate('f7');
              }}
              className="space-y-4 text-xs"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Full Legal Name</label>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Student Roll Number</label>
                  <input
                    type="text"
                    required
                    value={regRoll}
                    onChange={(e) => setRegRoll(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">College Email Address (@apex.edu)</label>
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Academic Department</label>
                  <select
                    value={regDept}
                    onChange={(e) => setRegDept(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                  >
                    <option>Computer Science & Engg</option>
                    <option>Mechanical Engg</option>
                    <option>Electronics Engg</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Current Semester</label>
                  <select
                    value={regSem}
                    onChange={(e) => setRegSem(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                  >
                    <option>Semester 6 (Batch 2023)</option>
                    <option>Semester 4 (Batch 2024)</option>
                    <option>Semester 8 (Batch 2022)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Password</label>
                  <input
                    type="password"
                    defaultValue="••••••••••••"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Confirm Password</label>
                  <input
                    type="password"
                    defaultValue="••••••••••••"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                  />
                </div>
              </div>

              <div className="p-3 bg-indigo-50 rounded-lg text-indigo-800 text-[11px] leading-relaxed border border-indigo-100">
                ℹ️ Submitted profiles are cross-referenced against the College Registrar database before voting rights are granted.
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition shadow-sm cursor-pointer"
              >
                Submit Registration for Verification
              </button>

              <div className="text-center text-xs text-slate-500 pt-2">
                Already registered?{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('f5')}
                  className="text-indigo-600 font-semibold hover:underline"
                >
                  Sign In
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // Frame 07: Registration Success & Pending Status
  if (frameId === 'f7') {
    return (
      <div className="flex-1 flex flex-col">
        <PublicNav activeLink="register" onNavigate={onNavigate} />
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-xl p-8 text-center animate-scaleIn">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/>
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-1">Registration Logged!</h2>
            <p className="text-xs text-slate-500 mb-6">Your student record has been added to the voter registry.</p>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-left text-xs space-y-2 mb-6">
              <div className="flex justify-between">
                <span className="text-slate-500">Student Roll:</span>
                <span className="font-mono font-semibold text-slate-800">{regRoll}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Status:</span>
                <span className="text-amber-600 font-semibold">● Pending Admin Verification</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Department:</span>
                <span className="text-slate-800 font-medium">{regDept}</span>
              </div>
            </div>

            <button
              onClick={() => onNavigate('f5')}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition shadow-md shadow-indigo-100 cursor-pointer"
            >
              Proceed to Voter Login →
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
