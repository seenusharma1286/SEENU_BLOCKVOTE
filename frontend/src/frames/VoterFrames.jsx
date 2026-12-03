import React, { useState } from 'react';
import VoterLayout from '../components/VoterLayout';

export default function VoterFrames({ 
  frameId, 
  onNavigate, 
  mockData, 
  selectedCandidate, 
  setSelectedCandidate,
  showToast 
}) {
  const [electionTab, setElectionTab] = useState('active');
  const [confirmChecked, setConfirmChecked] = useState(true);

  // Helper to determine active sidebar tab and breadcrumb
  let activeTab = 'dashboard';
  let breadcrumb = 'Dashboard';

  if (['f8'].includes(frameId)) {
    activeTab = 'dashboard';
    breadcrumb = 'Dashboard';
  } else if (['f9'].includes(frameId)) {
    activeTab = 'my-elections';
    breadcrumb = 'My Elections';
  } else if (['f10'].includes(frameId)) {
    activeTab = 'eligibility';
    breadcrumb = 'Eligibility Clearance';
  } else if (['f11', 'f12', 'f13', 'f14', 'f15'].includes(frameId)) {
    activeTab = 'my-elections';
    breadcrumb = frameId === 'f11' ? 'Candidate Ballot' :
                 frameId === 'f12' ? 'Candidate Profile' :
                 frameId === 'f13' ? 'Vote Confirmation' :
                 frameId === 'f14' ? 'Processing Pipeline' : 'Vote Sealed';
  } else if (['f16'].includes(frameId)) {
    activeTab = 'receipts';
    breadcrumb = 'Blockchain Receipt';
  } else if (['f17'].includes(frameId)) {
    activeTab = 'results';
    breadcrumb = 'Election Results';
  } else if (['f18'].includes(frameId)) {
    activeTab = 'profile';
    breadcrumb = 'Voter Profile';
  }

  const renderContent = () => {
    // Frame 08: Voter Dashboard
    if (frameId === 'f8') {
      return (
        <div>
          {/* Welcome & Alert Banner */}
          <div className="bg-gradient-to-r from-indigo-900 to-indigo-800 text-white rounded-2xl p-6 mb-8 shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-xs bg-indigo-700/60 text-indigo-200 px-2.5 py-0.5 rounded-full font-medium">
                  Academic Session 2025-2026
                </span>
                <h1 className="text-2xl font-bold mt-2">Welcome, {mockData.voterInfo.name} 👋</h1>
                <p className="text-xs text-indigo-200 mt-1">
                  Student Council Election 2026 is currently active. Your eligibility has been approved.
                </p>
              </div>
              <button
                onClick={() => onNavigate('f10')}
                className="px-5 py-2.5 bg-white text-indigo-900 hover:bg-indigo-50 rounded-xl text-xs font-bold shadow transition cursor-pointer"
              >
                Cast Your Ballot Now →
              </button>
            </div>
          </div>

          {/* Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <div className="text-slate-400 text-xs font-medium">Eligible Elections</div>
              <div className="text-3xl font-extrabold text-slate-900 mt-2">2</div>
              <div className="text-[11px] text-emerald-600 font-medium mt-1">● Campus & Departmental</div>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <div className="text-slate-400 text-xs font-medium">Votes Cast</div>
              <div className="text-3xl font-extrabold text-indigo-600 mt-2">1</div>
              <div className="text-[11px] text-slate-500 mt-1">Block #1042 Sealed</div>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <div className="text-slate-400 text-xs font-medium">Ledger Verification Status</div>
              <div className="text-3xl font-extrabold text-emerald-600 mt-2">Intact</div>
              <div className="text-[11px] text-slate-500 mt-1 font-mono">SHA-256 Validated</div>
            </div>
          </div>

          {/* Active Elections Overview */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-8">
            <h3 className="font-bold text-slate-900 text-base mb-4">Your Active Ballots</h3>
            <div className="space-y-4">
              <div className="p-4 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-4 hover:border-indigo-300 transition">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900">Student Council Election 2026</span>
                    <span className="text-xs bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-semibold">
                      Eligible to Vote
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 mt-1">Position: Executive President • Closes in 14 hours</div>
                </div>
                <button
                  onClick={() => onNavigate('f10')}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition shadow-sm cursor-pointer"
                >
                  Enter Voting Booth
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // Frame 09: My Elections & Status Tracker
    if (frameId === 'f9') {
      return (
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">My Elections</h1>
            <p className="text-xs text-slate-500 mt-1">Track elections assigned to your student registration profile.</p>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-slate-200 text-xs font-semibold">
            <button
              onClick={() => setElectionTab('active')}
              className={`pb-3 px-4 transition ${
                electionTab === 'active'
                  ? 'border-b-2 border-indigo-600 text-indigo-600 font-bold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Active (1)
            </button>
            <button
              onClick={() => setElectionTab('upcoming')}
              className={`pb-3 px-4 transition ${
                electionTab === 'upcoming'
                  ? 'border-b-2 border-indigo-600 text-indigo-600 font-bold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Upcoming (1)
            </button>
            <button
              onClick={() => setElectionTab('completed')}
              className={`pb-3 px-4 transition ${
                electionTab === 'completed'
                  ? 'border-b-2 border-indigo-600 text-indigo-600 font-bold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Completed (1)
            </button>
          </div>

          {/* Election Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-3 px-4 font-semibold">Election Title</th>
                  <th className="py-3 px-4 font-semibold">Category</th>
                  <th className="py-3 px-4 font-semibold">Closing Date</th>
                  <th className="py-3 px-4 font-semibold">Your Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-4 px-4 font-bold text-slate-900">Student Council Election 2026</td>
                  <td className="py-4 px-4 text-slate-600">Executive Council</td>
                  <td className="py-4 px-4 text-slate-600">Oct 07, 2026 18:00</td>
                  <td className="py-4 px-4">
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700">
                      Eligible - Not Voted
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <button
                      onClick={() => onNavigate('f10')}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-semibold cursor-pointer"
                    >
                      Vote Now
                    </button>
                  </td>
                </tr>
                <tr>
                  <td className="py-4 px-4 font-bold text-slate-900">CSE Department Representative</td>
                  <td className="py-4 px-4 text-slate-600">Departmental</td>
                  <td className="py-4 px-4 text-slate-600">Oct 09, 2026 12:00</td>
                  <td className="py-4 px-4">
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 font-mono">
                      Voted - Block #1042
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <button
                      onClick={() => onNavigate('f16')}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-xs font-semibold cursor-pointer"
                    >
                      View Receipt
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    // Frame 10: Election Eligibility Verification
    if (frameId === 'f10') {
      return (
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="text-center">
            <span className="text-xs bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full font-bold">
              Step 1 of 4: Eligibility Check
            </span>
            <h1 className="text-2xl font-bold text-slate-900 mt-2">Election Eligibility Verification</h1>
            <p className="text-xs text-slate-500 mt-1">PostgreSQL constraint check before ballot generation.</p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 text-xs">
                ✓
              </div>
              <div>
                <div className="font-bold text-xs text-emerald-900">Student Enrollment Validated</div>
                <div className="text-[11px] text-emerald-700">
                  Roll No {mockData.voterInfo.roll} is actively enrolled in {mockData.voterInfo.batch} ({mockData.voterInfo.semester}).
                </div>
              </div>
            </div>

            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 text-xs">
                ✓
              </div>
              <div>
                <div className="font-bold text-xs text-emerald-900">Dean of Student Affairs Clearance</div>
                <div className="text-[11px] text-emerald-700">Verification record verified on Oct 05, 2026.</div>
              </div>
            </div>

            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 text-xs">
                ✓
              </div>
              <div>
                <div className="font-bold text-xs text-emerald-900">Zero Previous Ballot Constraint Checked</div>
                <div className="text-[11px] text-emerald-700">
                  No ballot transaction recorded for this student in Election ELEC-2026-01.
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => onNavigate('f8')}
                className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                ← Back to Dashboard
              </button>
              <button
                onClick={() => onNavigate('f11')}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition shadow-sm cursor-pointer"
              >
                Proceed to Candidate Selection →
              </button>
            </div>
          </div>
        </div>
      );
    }

    // Frame 11: Candidate Selection Ballot
    if (frameId === 'f11') {
      return (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full font-bold">
                Step 2 of 4: Candidate Ballot
              </span>
              <h1 className="text-2xl font-bold text-slate-900 mt-2">Select Your Candidate</h1>
              <p className="text-xs text-slate-500 mt-1">
                Contesting for: <strong className="text-slate-800">President, Student Council 2026</strong>
              </p>
            </div>
            <div className="text-xs text-slate-500 bg-white px-3 py-1.5 rounded-lg border border-slate-200">
              Select exactly 1 candidate to seal your ballot
            </div>
          </div>

          {/* Candidate Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {mockData.candidates.map((cand) => {
              const isSelected = selectedCandidate === cand.name;
              return (
                <div
                  key={cand.id}
                  onClick={() => setSelectedCandidate(cand.name)}
                  className={`cursor-pointer bg-white rounded-2xl border-2 transition flex flex-col justify-between p-6 ${
                    isSelected
                      ? 'border-indigo-600 ring-2 ring-indigo-100 shadow-md'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div
                        className={`w-12 h-12 rounded-full font-bold flex items-center justify-center text-sm ${
                          isSelected
                            ? 'bg-indigo-600 text-white shadow'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {cand.initials}
                      </div>
                      <span
                        className={`text-xs px-2 py-0.5 rounded font-mono ${
                          isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {isSelected ? 'SELECTED' : 'SELECT'}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-base">{cand.name}</h3>
                    <div className="text-xs text-slate-500 mb-3">{cand.dept} • {cand.semester}</div>
                    <div className="p-2.5 bg-slate-50 rounded-lg text-xs text-slate-700 mb-4">
                      <strong>Symbol:</strong> {cand.symbol} <br />
                      <strong>Manifesto:</strong> {cand.manifestoSummary}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedCandidate(cand.name);
                        onNavigate('f12');
                      }}
                      className="text-xs text-indigo-600 hover:underline"
                    >
                      View Manifesto
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Bar */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between">
            <div className="text-xs">
              <span className="text-slate-500">Currently Chosen Candidate:</span>
              <span className="font-bold text-slate-900 ml-1">{selectedCandidate}</span>
            </div>
            <button
              onClick={() => onNavigate('f13')}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition shadow-sm cursor-pointer"
            >
              Review & Confirm Choice →
            </button>
          </div>
        </div>
      );
    }

    // Frame 12: Candidate Details Profile
    if (frameId === 'f12') {
      const activeCandidate = mockData.candidates.find((c) => c.name === selectedCandidate) || mockData.candidates[1];

      return (
        <div className="max-w-3xl mx-auto space-y-6">
          <button
            onClick={() => onNavigate('f11')}
            className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
          >
            ← Back to Ballot
          </button>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
            <div className="flex items-start gap-5 pb-6 border-b border-slate-100">
              <div className="w-16 h-16 rounded-2xl bg-indigo-600 text-white font-bold flex items-center justify-center text-xl shadow-md">
                {activeCandidate.initials}
              </div>
              <div>
                <span className="text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-mono font-medium">
                  Candidate #{activeCandidate.code}
                </span>
                <h1 className="text-2xl font-bold text-slate-900 mt-1">{activeCandidate.name}</h1>
                <p className="text-xs text-slate-500">
                  Contesting for President • Department of {activeCandidate.dept}
                </p>
              </div>
            </div>

            <div className="py-6 space-y-4 text-xs">
              <div>
                <h3 className="font-bold text-slate-900 text-sm mb-1">Official Symbol & Motto</h3>
                <p className="text-slate-600">
                  Symbol: <strong>{activeCandidate.symbol}</strong> | Motto: "{activeCandidate.motto || 'Excellence in Campus Leadership'}"
                </p>
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm mb-1">Full Election Manifesto</h3>
                <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
                  {activeCandidate.fullManifesto.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => onNavigate('f11')}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium cursor-pointer"
              >
                Back to Candidates
              </button>
              <button
                onClick={() => {
                  setSelectedCandidate(activeCandidate.name);
                  onNavigate('f13');
                }}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-sm cursor-pointer"
              >
                Choose {activeCandidate.name} & Proceed →
              </button>
            </div>
          </div>
        </div>
      );
    }

    // Frame 13: Vote Confirmation & Irreversibility Modal
    if (frameId === 'f13') {
      return (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 animate-scaleIn">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4 border border-amber-200">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
              </svg>
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-1">Confirm Vote Submission</h3>
            <p className="text-xs text-slate-500 mb-4">
              Please verify your candidate selection. Once recorded on the blockchain ledger, votes are irreversible.
            </p>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2 mb-4 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Election:</span>
                <span className="font-semibold text-slate-900">Student Council 2026</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Position:</span>
                <span className="font-semibold text-slate-900">President</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Selected Candidate:</span>
                <span className="font-bold text-indigo-600">{selectedCandidate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Target Block:</span>
                <span className="font-mono text-slate-700">Block #1043</span>
              </div>
            </div>

            <div className="flex items-center gap-2 mb-6">
              <input
                type="checkbox"
                id="confirm-check"
                checked={confirmChecked}
                onChange={(e) => setConfirmChecked(e.target.checked)}
                className="rounded text-indigo-600 text-xs cursor-pointer"
              />
              <label htmlFor="confirm-check" className="text-xs text-slate-600 cursor-pointer">
                I confirm this is my voluntary and final choice.
              </label>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => onNavigate('f11')}
                className="w-1/2 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                disabled={!confirmChecked}
                onClick={() => onNavigate('f14')}
                className={`w-1/2 py-2.5 rounded-lg text-xs font-bold shadow-md shadow-indigo-200 transition ${
                  confirmChecked
                    ? 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                Confirm & Sign Vote
              </button>
            </div>
          </div>
        </div>
      );
    }

    // Frame 14: Vote Cryptographic Processing
    if (frameId === 'f14') {
      return (
        <div className="max-w-md mx-auto my-12 bg-white rounded-2xl border border-slate-200 shadow-xl p-8 text-center animate-scaleIn">
          <div className="w-16 h-16 rounded-full bg-indigo-50 border-2 border-indigo-500 border-t-transparent animate-spin mx-auto mb-6"></div>
          <h2 className="text-xl font-bold text-slate-900 mb-1">Recording Your Vote...</h2>
          <p className="text-xs text-slate-500 mb-6">
            Executing Python SHA-256 cryptographic pipeline & PostgreSQL transaction.
          </p>

          <div className="text-left space-y-3 text-xs mb-8">
            <div className="flex items-center gap-2 text-emerald-600">
              <span className="w-4 h-4 rounded-full bg-emerald-100 flex items-center justify-center text-[10px]">✓</span>
              <span>1. Validating voter eligibility token in PostgreSQL</span>
            </div>
            <div className="flex items-center gap-2 text-emerald-600">
              <span className="w-4 h-4 rounded-full bg-emerald-100 flex items-center justify-center text-[10px]">✓</span>
              <span>2. Creating anonymized ballot record</span>
            </div>
            <div className="flex items-center gap-2 text-indigo-600 font-semibold animate-pulse">
              <span className="w-4 h-4 rounded-full bg-indigo-100 flex items-center justify-center text-[10px]">⟳</span>
              <span>3. Computing SHA-256 transaction hash...</span>
            </div>
            <div className="flex items-center gap-2 text-slate-400">
              <span className="w-4 h-4 rounded-full bg-slate-100 flex items-center justify-center text-[10px]">○</span>
              <span>4. Linking previous block hash (Block #1042)</span>
            </div>
            <div className="flex items-center gap-2 text-slate-400">
              <span className="w-4 h-4 rounded-full bg-slate-100 flex items-center justify-center text-[10px]">○</span>
              <span>5. Appending to Block #1043 on ledger</span>
            </div>
          </div>

          <button
            onClick={() => onNavigate('f15')}
            className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold cursor-pointer"
          >
            Simulate Pipeline Completion →
          </button>
        </div>
      );
    }

    // Frame 15: Vote Success Confirmation
    if (frameId === 'f15') {
      return (
        <div className="max-w-md mx-auto my-10 bg-white rounded-2xl border border-slate-200 shadow-xl p-8 text-center animate-scaleIn">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/>
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-1">Vote Successfully Sealed!</h2>
          <p className="text-xs text-slate-500 mb-6">
            Your vote has been cryptographically recorded on the BlockVote integrity ledger.
          </p>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-left text-xs space-y-2 mb-6">
            <div className="flex justify-between">
              <span className="text-slate-500">Election:</span>
              <span className="font-semibold text-slate-900">Student Council 2026</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Block Assigned:</span>
              <span className="font-mono font-bold text-indigo-600">Block #1043</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Timestamp:</span>
              <span className="text-slate-700 font-mono">Oct 06, 2026 18:54:12 UTC</span>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => onNavigate('f16')}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition shadow-sm cursor-pointer"
            >
              View Cryptographic Receipt & Hash →
            </button>
            <button
              onClick={() => onNavigate('f8')}
              className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium cursor-pointer"
            >
              Return to Dashboard
            </button>
          </div>
        </div>
      );
    }

    // Frame 16: Blockchain Verification / Vote Receipt
    if (frameId === 'f16') {
      const txHash = mockData.voterInfo.transactionHash;

      return (
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Cryptographic Vote Receipt</h1>
              <p className="text-xs text-slate-500 mt-1">Mathematical verification proof for educational DBMS audit.</p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Verified On Ledger
            </span>
          </div>

          {/* Main Receipt Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-8 relative overflow-hidden">
            <div className="absolute -right-8 -bottom-8 w-40 h-40 bg-indigo-50 rounded-full pointer-events-none opacity-50"></div>

            <div className="border-b border-slate-100 pb-4 mb-6 flex justify-between items-center">
              <div>
                <div className="text-xs uppercase font-bold text-indigo-600">Apex Institute of Technology</div>
                <div className="font-extrabold text-slate-900 text-base">BlockVote Ledger Certification</div>
              </div>
              <div className="text-right text-xs text-slate-400 font-mono">
                TX-2026-AIT-98124
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-500 text-[11px] uppercase font-semibold mb-1">
                  SHA-256 Transaction Hash (Ballot Proof)
                </label>
                <div className="p-3 bg-slate-900 text-emerald-400 font-mono text-xs rounded-xl flex items-center justify-between gap-2 border border-slate-800">
                  <span className="truncate">{txHash}</span>
                  <button
                    onClick={() => {
                      navigator.clipboard?.writeText(txHash);
                      showToast('Transaction hash copied to clipboard!');
                    }}
                    className="text-[10px] bg-slate-800 text-slate-200 px-2 py-1 rounded hover:bg-slate-700 shrink-0 cursor-pointer"
                  >
                    Copy
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-slate-400 text-[11px] block">Block Height</span>
                  <span className="font-mono font-bold text-slate-900 text-sm">Block #1043</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-slate-400 text-[11px] block">Ledger Timestamp</span>
                  <span className="font-mono text-slate-800 text-xs">2026-10-06 18:54:12 UTC</span>
                </div>
              </div>

              <div>
                <label className="block text-slate-500 text-[11px] uppercase font-semibold mb-1">
                  Current Block Hash
                </label>
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-mono text-[11px] text-slate-800 truncate">
                  0000a3f89c642e17e33527b14d23259b661d987d65b741829e25d2b7d9b9d311
                </div>
              </div>

              <div>
                <label className="block text-slate-500 text-[11px] uppercase font-semibold mb-1">
                  Previous Block Hash (Linked to #1042)
                </label>
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-mono text-[11px] text-slate-600 truncate">
                  00007b819f201e7436b69e4f509930f36f6d8923055d7b5671c69e5d4814c810
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => onNavigate('f27')}
                className="text-xs text-indigo-600 font-semibold hover:underline cursor-pointer"
              >
                Inspect in Public Blockchain Ledger →
              </button>
              <button
                onClick={() => showToast('Official PDF Receipt downloaded for academic record.')}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-sm cursor-pointer"
              >
                Download PDF Receipt
              </button>
            </div>
          </div>
        </div>
      );
    }

    // Frame 17: Public Election Results & Tallies
    if (frameId === 'f17') {
      return (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Election Results & Certified Tallies</h1>
              <p className="text-xs text-slate-500 mt-1">Live ballot count computed directly from verified blockchain ledger blocks.</p>
            </div>
            <span className="text-xs bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full font-mono">
              Total Validated Votes: {mockData.totalVotes.toLocaleString()}
            </span>
          </div>

          {/* Election Result Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Student Council Election 2026 — President</h3>
                <div className="text-xs text-slate-500">Audited against Blocks #1001 through #1043</div>
              </div>
              <span className="text-xs bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full font-semibold">
                Turnout: 82.4%
              </span>
            </div>

            {/* Candidates Results Breakdown */}
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-900">Priya Sen (Leading)</span>
                  <span className="text-indigo-600 font-mono">642 votes (45.2%)</span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-600 rounded-full transition-all duration-1000" style={{ width: '45.2%' }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-900">Aarav Patel</span>
                  <span className="text-slate-700 font-mono">498 votes (35.1%)</span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-400 rounded-full transition-all duration-1000" style={{ width: '35.1%' }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-900">Vikramaditya Nair</span>
                  <span className="text-slate-700 font-mono">230 votes (16.2%)</span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-300 rounded-full transition-all duration-1000" style={{ width: '16.2%' }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-500">None of the Above (NOTA)</span>
                  <span className="text-slate-500 font-mono">50 votes (3.5%)</span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-slate-300 rounded-full transition-all duration-1000" style={{ width: '3.5%' }}></div>
                </div>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 flex items-center justify-between">
              <span>Cryptographic Proof: All 1,420 ballot hashes verified without collision.</span>
              <button
                onClick={() => onNavigate('f28')}
                className="text-indigo-600 font-semibold hover:underline cursor-pointer"
              >
                Run Chain Auditor →
              </button>
            </div>
          </div>
        </div>
      );
    }

    // Frame 18: Student Voter Profile & Ballot History
    if (frameId === 'f18') {
      const v = mockData.voterInfo;
      return (
        <div className="max-w-3xl mx-auto space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Student Voter Profile</h1>
            <p className="text-xs text-slate-500 mt-1">Manage registration parameters and inspect cast ballot proofs.</p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
            <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
              <div className="w-16 h-16 rounded-2xl bg-indigo-600 text-white font-bold flex items-center justify-center text-xl shadow">
                RS
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-900">{v.name}</h2>
                  <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                    Verified
                  </span>
                </div>
                <p className="text-xs text-slate-500">Roll No: {v.roll} • {v.batch}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-400 block mb-0.5">College Email</span>
                <span className="font-semibold text-slate-800">{v.email}</span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Department</span>
                <span className="font-semibold text-slate-800">{v.dept}</span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Verification Officer</span>
                <span className="font-semibold text-slate-800">Dr. R. K. Verma (Dean Office)</span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Total Ballots Cast</span>
                <span className="font-semibold text-slate-800">2 (All Sealed)</span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <h4 className="font-bold text-slate-900 text-xs mb-3">Your Immutable Ledger History</h4>
              <div className="space-y-2 text-xs font-mono">
                <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 flex justify-between items-center">
                  <span>ELEC-2026-01: Block #1043</span>
                  <span className="text-emerald-600">{v.transactionHash.slice(0, 8)}... [SEALED]</span>
                </div>
                <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 flex justify-between items-center">
                  <span>ELEC-2026-02: Block #1042</span>
                  <span className="text-emerald-600">7f83210a... [SEALED]</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <VoterLayout 
      activeTab={activeTab} 
      breadcrumb={breadcrumb} 
      onNavigate={onNavigate} 
      voterInfo={mockData.voterInfo}
    >
      {renderContent()}
    </VoterLayout>
  );
}
