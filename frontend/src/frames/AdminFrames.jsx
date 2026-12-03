import React, { useState } from 'react';
import AdminLayout from '../components/AdminLayout';
import PublicNav from '../components/PublicNav';

export default function AdminFrames({ 
  frameId, 
  onNavigate, 
  mockData, 
  isTamperSimulated, 
  setIsTamperSimulated,
  showToast 
}) {
  // Local state for interactive features
  const [adminEmail, setAdminEmail] = useState('admin.verma@apex.edu');
  const [adminKey, setAdminKey] = useState('secret_root_2026');

  // Election form state
  const [elecTitle, setElecTitle] = useState('Student Council Election 2026');
  const [elecDesc, setElecDesc] = useState('Campus-wide election for electing executive student representatives across all departments.');
  const [elecStart, setElecStart] = useState('2026-10-06T09:00');
  const [elecEnd, setElecEnd] = useState('2026-10-07T18:00');
  const [elecStatus, setElecStatus] = useState('Active');
  const [elecDeptScope, setElecDeptScope] = useState('All Campus Departments');

  // Voter verification local list
  const [voterList, setVoterList] = useState(mockData.voterVerificationList);

  // Audit log filter state
  const [auditFilter, setAuditFilter] = useState('');

  // Determine active tab and breadcrumb for Admin layout
  let activeTab = 'dashboard';
  let breadcrumb = 'Dashboard';

  if (frameId === 'f20') {
    activeTab = 'dashboard';
    breadcrumb = 'Dashboard';
  } else if (['f21', 'f22'].includes(frameId)) {
    activeTab = 'elections';
    breadcrumb = frameId === 'f21' ? 'Manage Elections' : 'Create / Edit Election';
  } else if (frameId === 'f23') {
    activeTab = 'candidates';
    breadcrumb = 'Manage Candidates';
  } else if (frameId === 'f24') {
    activeTab = 'voters';
    breadcrumb = 'Verify Voters';
  } else if (frameId === 'f25') {
    activeTab = 'eligibility';
    breadcrumb = 'Eligibility Matrix';
  } else if (frameId === 'f26') {
    activeTab = 'monitoring';
    breadcrumb = 'Live Vote Monitoring';
  } else if (frameId === 'f27') {
    activeTab = 'ledger';
    breadcrumb = 'Blockchain Explorer';
  } else if (frameId === 'f28') {
    activeTab = 'verification';
    breadcrumb = 'Chain Verification';
  } else if (frameId === 'f29') {
    activeTab = 'analytics';
    breadcrumb = 'Aggregated Results';
  } else if (frameId === 'f30') {
    activeTab = 'audit';
    breadcrumb = 'Audit Logs';
  }

  // Frame 19: Admin Authentication Portal (Standalone login screen)
  if (frameId === 'f19') {
    return (
      <div className="flex-1 flex flex-col bg-slate-900 min-h-[calc(100vh-60px)]">
        <PublicNav activeLink="login" onNavigate={onNavigate} />
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="w-full max-w-md bg-[#1E1B4B] rounded-2xl border border-indigo-800 shadow-2xl p-8 text-white animate-scaleIn">
            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-xl bg-indigo-600 text-white font-bold mx-auto flex items-center justify-center shadow-lg mb-3">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 004 11m0 0a8 8 0 0015.172 3.132"/>
                </svg>
              </div>
              <h2 className="text-2xl font-bold">Admin Console Login</h2>
              <p className="text-xs text-indigo-300 mt-1">Election Commission & Faculty Returning Officers</p>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-indigo-200 mb-1">Officer Email / ID</label>
                <input
                  type="text"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-indigo-700 bg-indigo-950 text-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>
              <div>
                <label className="block font-semibold text-indigo-200 mb-1">Administrative Secret Key</label>
                <input
                  type="password"
                  value={adminKey}
                  onChange={(e) => setAdminKey(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-indigo-700 bg-indigo-950 text-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>

              <div className="p-3 bg-indigo-900/60 rounded-lg text-indigo-300 text-[11px] border border-indigo-800 leading-relaxed">
                🔒 All administrative actions are automatically recorded in the immutable audit log table.
              </div>

              <button
                onClick={() => {
                  showToast('Admin authorized. Welcome, Dr. R. K. Verma.');
                  onNavigate('f20');
                }}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold transition shadow cursor-pointer"
              >
                Authorize & Enter Admin Panel →
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Render Admin Layout with child frames 20 to 30
  return (
    <AdminLayout activeTab={activeTab} breadcrumb={breadcrumb} onNavigate={onNavigate}>
      {/* Frame 20: Admin Operations Dashboard */}
      {frameId === 'f20' && (
        <div className="space-y-8">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Admin Operations Dashboard</h1>
            <p className="text-xs text-slate-500 mt-1">Overview of registered voters, active ballots, and SHA-256 blockchain ledger status.</p>
          </div>

          {/* 5 KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div className="text-[11px] font-semibold text-slate-400 uppercase">Total Voters</div>
              <div className="text-2xl font-extrabold text-slate-900 mt-1">1,850</div>
              <div className="text-[10px] text-slate-500 mt-0.5">Enrolled students</div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div className="text-[11px] font-semibold text-slate-400 uppercase">Verified Voters</div>
              <div className="text-2xl font-extrabold text-emerald-600 mt-1">1,724</div>
              <div className="text-[10px] text-emerald-600 mt-0.5">93.1% Approved</div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div className="text-[11px] font-semibold text-slate-400 uppercase">Active Elections</div>
              <div className="text-2xl font-extrabold text-indigo-600 mt-1">2</div>
              <div className="text-[10px] text-indigo-600 mt-0.5">Currently Voting</div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div className="text-[11px] font-semibold text-slate-400 uppercase">Candidates</div>
              <div className="text-2xl font-extrabold text-slate-900 mt-1">14</div>
              <div className="text-[10px] text-slate-500 mt-0.5">Approved Contenders</div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div className="text-[11px] font-semibold text-slate-400 uppercase">Votes In Ledger</div>
              <div className="text-2xl font-extrabold text-indigo-600 font-mono mt-1">1,420</div>
              <div className="text-[10px] text-emerald-600 mt-0.5">0 Tamper Flags</div>
            </div>
          </div>

          {/* Real-time Activity & Quick Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Activity Graph Simulator */}
            <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-900 text-sm">Voting Velocity (Ballots per Hour)</h3>
                <span className="text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-mono">Live PostgreSQL Stream</span>
              </div>
              {/* CSS Bar Chart */}
              <div className="h-44 flex items-end gap-3 pt-6 pb-2 border-b border-slate-100">
                <div className="flex-1 flex flex-col items-center gap-1 group">
                  <div className="w-full bg-indigo-200 group-hover:bg-indigo-300 rounded-t h-12 transition"></div>
                  <span className="text-[10px] text-slate-400 font-mono">09:00</span>
                </div>
                <div className="flex-1 flex flex-col items-center gap-1 group">
                  <div className="w-full bg-indigo-300 group-hover:bg-indigo-400 rounded-t h-24 transition"></div>
                  <span className="text-[10px] text-slate-400 font-mono">11:00</span>
                </div>
                <div className="flex-1 flex flex-col items-center gap-1 group">
                  <div className="w-full bg-indigo-500 group-hover:bg-indigo-600 rounded-t h-36 transition"></div>
                  <span className="text-[10px] text-slate-400 font-mono">13:00</span>
                </div>
                <div className="flex-1 flex flex-col items-center gap-1 group">
                  <div className="w-full bg-indigo-600 group-hover:bg-indigo-700 rounded-t h-40 transition"></div>
                  <span className="text-[10px] text-slate-400 font-mono">15:00</span>
                </div>
                <div className="flex-1 flex flex-col items-center gap-1 group">
                  <div className="w-full bg-indigo-400 group-hover:bg-indigo-500 rounded-t h-28 transition"></div>
                  <span className="text-[10px] text-slate-400 font-mono">17:00</span>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-500 pt-3">
                <span>Peak Turnout: 14:00 - 15:30 IST</span>
                <button
                  onClick={() => onNavigate('f26')}
                  className="text-indigo-600 font-semibold hover:underline cursor-pointer"
                >
                  Monitor Votes Live →
                </button>
              </div>
            </div>

            {/* Quick Action Panels */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-900 text-sm">Administrative Shortcuts</h3>
              <button
                onClick={() => onNavigate('f22')}
                className="w-full p-3 text-left rounded-xl border border-slate-200 hover:border-indigo-400 transition bg-slate-50 flex items-center justify-between cursor-pointer"
              >
                <div>
                  <div className="font-bold text-xs text-slate-900">Create New Election</div>
                  <div className="text-[11px] text-slate-500">Configure schedule & seats</div>
                </div>
                <span className="text-indigo-600 font-bold">+</span>
              </button>
              <button
                onClick={() => onNavigate('f24')}
                className="w-full p-3 text-left rounded-xl border border-slate-200 hover:border-indigo-400 transition bg-slate-50 flex items-center justify-between cursor-pointer"
              >
                <div>
                  <div className="font-bold text-xs text-slate-900">Approve Pending Voters</div>
                  <div className="text-[11px] text-amber-600">12 students awaiting check</div>
                </div>
                <span className="text-amber-600 font-bold">→</span>
              </button>
              <button
                onClick={() => onNavigate('f28')}
                className="w-full p-3 text-left rounded-xl border border-emerald-200 hover:border-emerald-400 transition bg-emerald-50/50 flex items-center justify-between cursor-pointer"
              >
                <div>
                  <div className="font-bold text-xs text-emerald-900">Verify Blockchain Ledger</div>
                  <div className="text-[11px] text-emerald-700">Check all SHA-256 blocks</div>
                </div>
                <span className="text-emerald-600 font-bold">✓</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Frame 21: Manage Elections Directory */}
      {frameId === 'f21' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Manage Elections</h1>
              <p className="text-xs text-slate-500 mt-1">Configure campus voting ballots and lifecycle statuses.</p>
            </div>
            <button
              onClick={() => onNavigate('f22')}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-sm transition cursor-pointer"
            >
              + Add New Election
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-3 px-4 font-semibold">Election Title</th>
                  <th className="py-3 px-4 font-semibold">Start Date</th>
                  <th className="py-3 px-4 font-semibold">End Date</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold">Candidates</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-3.5 px-4 font-bold text-slate-900">Student Council Election 2026</td>
                  <td className="py-3.5 px-4 text-slate-600">2026-10-06 09:00</td>
                  <td className="py-3.5 px-4 text-slate-600">2026-10-07 18:00</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700">
                      Active
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 font-mono">4</td>
                  <td className="py-3.5 px-4 text-right space-x-2">
                    <button
                      onClick={() => onNavigate('f22')}
                      className="text-indigo-600 font-semibold hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => onNavigate('f26')}
                      className="text-slate-500 hover:underline cursor-pointer"
                    >
                      Monitor
                    </button>
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-bold text-slate-900">CSE Department Representative</td>
                  <td className="py-3.5 px-4 text-slate-600">2026-10-07 09:00</td>
                  <td className="py-3.5 px-4 text-slate-600">2026-10-09 12:00</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700">
                      Active
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 font-mono">3</td>
                  <td className="py-3.5 px-4 text-right space-x-2">
                    <button
                      onClick={() => onNavigate('f22')}
                      className="text-indigo-600 font-semibold hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => onNavigate('f26')}
                      className="text-slate-500 hover:underline cursor-pointer"
                    >
                      Monitor
                    </button>
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-bold text-slate-900">Annual Sports Committee Lead</td>
                  <td className="py-3.5 px-4 text-slate-600">2026-11-10 10:00</td>
                  <td className="py-3.5 px-4 text-slate-600">2026-11-12 16:00</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700">
                      Upcoming
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 font-mono">5</td>
                  <td className="py-3.5 px-4 text-right space-x-2">
                    <button
                      onClick={() => onNavigate('f22')}
                      className="text-indigo-600 font-semibold hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Frame 22: Create / Edit Election Form */}
      {frameId === 'f22' && (
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Create / Edit Election</h1>
              <p className="text-xs text-slate-500 mt-1">
                Configure election parameters stored in PostgreSQL table <code className="bg-slate-100 px-1 py-0.5 rounded text-indigo-600 font-mono">elections</code>.
              </p>
            </div>
            <button
              onClick={() => onNavigate('f21')}
              className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              ← Back to List
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              showToast('Election saved to PostgreSQL and schedule published.');
              onNavigate('f21');
            }}
            className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4 text-xs"
          >
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Election Title</label>
              <input
                type="text"
                required
                value={elecTitle}
                onChange={(e) => setElecTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Description & Scope</label>
              <textarea
                rows={3}
                required
                value={elecDesc}
                onChange={(e) => setElecDesc(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Start Date & Time</label>
                <input
                  type="datetime-local"
                  required
                  value={elecStart}
                  onChange={(e) => setElecStart(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">End Date & Time</label>
                <input
                  type="datetime-local"
                  required
                  value={elecEnd}
                  onChange={(e) => setElecEnd(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Election Status</label>
                <select
                  value={elecStatus}
                  onChange={(e) => setElecStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                >
                  <option>Active</option>
                  <option>Draft</option>
                  <option>Concluded / Sealed</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Department Eligibility Boundary</label>
                <select
                  value={elecDeptScope}
                  onChange={(e) => setElecDeptScope(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                >
                  <option>All Campus Departments</option>
                  <option>Computer Science & Engineering Only</option>
                  <option>Mechanical Engineering Only</option>
                </select>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => onNavigate('f21')}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-sm cursor-pointer"
              >
                Save & Publish Election
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Frame 23: Manage Candidates & Symbols */}
      {frameId === 'f23' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Manage Candidates</h1>
              <p className="text-xs text-slate-500 mt-1">Review nominated candidates, assigned symbols, and approval status.</p>
            </div>
            <button
              onClick={() => showToast('Candidate nomination form opened.')}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-sm cursor-pointer"
            >
              + Add Candidate
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-3 px-4 font-semibold">Candidate</th>
                  <th className="py-3 px-4 font-semibold">Contesting Election</th>
                  <th className="py-3 px-4 font-semibold">Symbol</th>
                  <th className="py-3 px-4 font-semibold">Department</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {mockData.candidates.map((cand) => (
                  <tr key={cand.id}>
                    <td className="py-3.5 px-4 font-bold text-slate-900 flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px]">
                        {cand.initials}
                      </span>
                      {cand.name}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">Student Council 2026</td>
                    <td className="py-3.5 px-4 text-indigo-600 font-medium">{cand.symbol}</td>
                    <td className="py-3.5 px-4 text-slate-600">{cand.dept}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700">
                        Approved
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => showToast(`Editing candidate ${cand.name}`)}
                        className="text-indigo-600 hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => showToast(`Candidate ${cand.name} status updated.`)}
                        className="text-rose-600 hover:underline cursor-pointer"
                      >
                        Disqualify
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Frame 24: Verify Voters & College Verification */}
      {frameId === 'f24' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Verify Voters</h1>
              <p className="text-xs text-slate-500 mt-1">Cross-check student registration submissions against College Registrar records.</p>
            </div>
            <button
              onClick={() => {
                setVoterList(voterList.map((v) => ({ ...v, status: 'Verified' })));
                showToast('Batch approval applied to all matching registrar records.');
              }}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-sm cursor-pointer"
            >
              ✓ Batch Approve Matched Records
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-3 px-4 font-semibold">Student Name</th>
                  <th className="py-3 px-4 font-semibold">Roll Number</th>
                  <th className="py-3 px-4 font-semibold">Institutional Email</th>
                  <th className="py-3 px-4 font-semibold">Department</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Verification Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {voterList.map((voter) => (
                  <tr key={voter.id}>
                    <td className="py-3.5 px-4 font-bold text-slate-900">{voter.name}</td>
                    <td className="py-3.5 px-4 font-mono text-slate-700">{voter.roll}</td>
                    <td className="py-3.5 px-4 text-slate-600">{voter.email}</td>
                    <td className="py-3.5 px-4 text-slate-600">{voter.dept}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          voter.status === 'Verified'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {voter.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {voter.status === 'Verified' ? (
                        <span className="text-emerald-600 font-semibold text-xs">Approved ✓</span>
                      ) : (
                        <div className="space-x-2">
                          <button
                            onClick={() => {
                              setVoterList(
                                voterList.map((v) => (v.id === voter.id ? { ...v, status: 'Verified' } : v))
                              );
                              showToast(`Voter ${voter.name} approved.`);
                            }}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[11px] font-medium cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => {
                              setVoterList(voterList.filter((v) => v.id !== voter.id));
                              showToast(`Voter ${voter.name} application rejected.`);
                            }}
                            className="px-2.5 py-1 bg-rose-50 text-rose-700 hover:bg-rose-100 rounded text-[11px] font-medium cursor-pointer"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Frame 25: Manage Election Eligibility Matrix */}
      {frameId === 'f25' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Manage Election Eligibility Matrix</h1>
              <p className="text-xs text-slate-500 mt-1">
                Control foreign keys linking <code className="bg-slate-100 px-1 py-0.5 rounded text-indigo-600 font-mono">voters</code> to specific <code className="bg-slate-100 px-1 py-0.5 rounded text-indigo-600 font-mono">elections</code>.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select className="text-xs px-3 py-2 rounded-lg border border-slate-300 bg-white">
                <option>Student Council Election 2026</option>
                <option>CSE Department Representative</option>
              </select>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-3 px-4 font-semibold">Roll Number</th>
                  <th className="py-3 px-4 font-semibold">Student Name</th>
                  <th className="py-3 px-4 font-semibold">Batch / Sem</th>
                  <th className="py-3 px-4 font-semibold">Eligibility State</th>
                  <th className="py-3 px-4 font-semibold text-right">Override Access</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {mockData.eligibilityMatrix.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-3.5 px-4 font-mono font-semibold text-slate-800">{item.roll}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">{item.name}</td>
                    <td className="py-3.5 px-4 text-slate-600">{item.batch}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          item.state === 'Eligible'
                            ? 'bg-emerald-50 text-emerald-700'
                            : item.state.includes('Spent')
                            ? 'bg-indigo-50 text-indigo-700 font-mono'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {item.state}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {item.state === 'Eligible' ? (
                        <button
                          onClick={() => showToast(`Eligibility revoked for ${item.name}`)}
                          className="text-slate-500 hover:text-rose-600 text-[11px] font-semibold cursor-pointer"
                        >
                          Revoke
                        </button>
                      ) : (
                        <span className="text-slate-400 text-[11px]">Locked (Voted)</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Frame 26: Live Vote Monitoring (Anonymized) */}
      {frameId === 'f26' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Live Vote Monitoring (Anonymized)</h1>
              <p className="text-xs text-slate-500 mt-1">Real-time incoming transaction stream. Personal ballot choice remains blinded.</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
              <span className="text-xs font-mono text-slate-600">FastAPI WebSocket Active</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-sans">
                <tr>
                  <th className="py-3 px-4 font-semibold">Transaction ID</th>
                  <th className="py-3 px-4 font-semibold">Block #</th>
                  <th className="py-3 px-4 font-semibold">SHA-256 Transaction Hash</th>
                  <th className="py-3 px-4 font-semibold">Election Ref</th>
                  <th className="py-3 px-4 font-semibold">Timestamp</th>
                  <th className="py-3 px-4 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[11px]">
                <tr className="bg-emerald-50/30">
                  <td className="py-3 px-4 font-bold text-slate-900">TX-98124</td>
                  <td className="py-3 px-4 text-indigo-600 font-bold">#1043</td>
                  <td className="py-3 px-4 text-slate-700 truncate max-w-xs">
                    b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9
                  </td>
                  <td className="py-3 px-4 font-sans text-slate-600">Council 2026</td>
                  <td className="py-3 px-4 text-slate-500">18:54:12</td>
                  <td className="py-3 px-4 text-right text-emerald-600 font-bold font-sans">Confirmed ✓</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-slate-900">TX-98123</td>
                  <td className="py-3 px-4 text-indigo-600 font-bold">#1042</td>
                  <td className="py-3 px-4 text-slate-700 truncate max-w-xs">
                    7f83210a5639b7d8e204cba39d1b71239857d9efcba1487291a82bc194602a81
                  </td>
                  <td className="py-3 px-4 font-sans text-slate-600">Council 2026</td>
                  <td className="py-3 px-4 text-slate-500">18:53:49</td>
                  <td className="py-3 px-4 text-right text-emerald-600 font-bold font-sans">Confirmed ✓</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-slate-900">TX-98122</td>
                  <td className="py-3 px-4 text-indigo-600 font-bold">#1042</td>
                  <td className="py-3 px-4 text-slate-700 truncate max-w-xs">
                    5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8
                  </td>
                  <td className="py-3 px-4 font-sans text-slate-600">CSE Rep</td>
                  <td className="py-3 px-4 text-slate-500">18:52:05</td>
                  <td className="py-3 px-4 text-right text-emerald-600 font-bold font-sans">Confirmed ✓</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Frame 27: Blockchain Ledger Explorer */}
      {frameId === 'f27' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Blockchain Ledger Explorer</h1>
              <p className="text-xs text-slate-500 mt-1">
                Sequential SHA-256 blocks stored in PostgreSQL table <code className="bg-slate-100 px-1 py-0.5 rounded text-indigo-600 font-mono">blocks</code>.
              </p>
            </div>
            <button
              onClick={() => onNavigate('f28')}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm flex items-center gap-2 cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
              </svg>
              Verify Entire Chain Integrity
            </button>
          </div>

          {/* Visual Chain Diagram */}
          <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-md">
            <div className="text-xs font-bold uppercase tracking-wider text-indigo-400 mb-4">
              Sequential Block Hash Continuity
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
              <div className="p-4 bg-slate-800/80 rounded-xl border border-slate-700 font-mono text-[11px] space-y-1.5">
                <div className="font-bold text-indigo-300 text-xs">Block #1040</div>
                <div className="text-slate-400 text-[10px]">Prev: 00003a11...</div>
                <div className="text-emerald-400 text-[10px]">Curr: 00005d41...</div>
              </div>
              <div className="hidden md:flex justify-center text-slate-500 font-bold">→</div>
              <div className="p-4 bg-slate-800/80 rounded-xl border border-slate-700 font-mono text-[11px] space-y-1.5">
                <div className="font-bold text-indigo-300 text-xs">Block #1041</div>
                <div className="text-emerald-400 text-[10px]">Prev: 00005d41...</div>
                <div className="text-indigo-400 text-[10px]">Curr: 00007b81...</div>
              </div>
              <div className="hidden md:flex justify-center text-slate-500 font-bold">→</div>
              <div className="p-4 bg-slate-800/80 rounded-xl border border-slate-700 font-mono text-[11px] space-y-1.5">
                <div className="font-bold text-indigo-300 text-xs">Block #1042</div>
                <div className="text-indigo-400 text-[10px]">Prev: 00007b81...</div>
                <div className="text-emerald-400 text-[10px]">Curr: 0000a3f8...</div>
              </div>
            </div>
          </div>

          {/* Blocks Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-sans">
                <tr>
                  <th className="py-3 px-4 font-semibold">Block Height</th>
                  <th className="py-3 px-4 font-semibold">Previous Hash</th>
                  <th className="py-3 px-4 font-semibold">Current Block Hash</th>
                  <th className="py-3 px-4 font-semibold">Timestamp</th>
                  <th className="py-3 px-4 font-semibold">Tx Count</th>
                  <th className="py-3 px-4 font-semibold text-right">Integrity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[11px]">
                {mockData.blocks.map((b) => (
                  <tr key={b.num}>
                    <td className="py-3.5 px-4 font-bold text-indigo-600">{b.height}</td>
                    <td className="py-3.5 px-4 text-slate-500 truncate max-w-[150px]">{b.prevHash}</td>
                    <td className="py-3.5 px-4 text-emerald-600 font-bold truncate max-w-[150px]">{b.currentHash}</td>
                    <td className="py-3.5 px-4 text-slate-500">{b.timestamp}</td>
                    <td className="py-3.5 px-4 font-sans text-slate-800">{b.txCount}</td>
                    <td className="py-3.5 px-4 text-right text-emerald-600 font-sans font-semibold">{b.integrity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Frame 28: Ledger Chain Verification & Tamper Test */}
      {frameId === 'f28' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Blockchain Chain Verification & Audit</h1>
              <p className="text-xs text-slate-500 mt-1">Mathematical verification algorithm that re-hashes every block from Genesis.</p>
            </div>
            {/* Tamper Simulation Switcher for Project Viva */}
            <button
              onClick={() => {
                const nextState = !isTamperSimulated;
                setIsTamperSimulated(nextState);
                showToast(nextState ? 'Tamper attack simulated on Block #1041!' : 'Ledger restored to valid cryptographic state.');
              }}
              className={`px-4 py-2 rounded-lg text-xs font-semibold shadow transition cursor-pointer ${
                isTamperSimulated
                  ? 'bg-rose-600 text-white hover:bg-rose-700'
                  : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
            >
              {isTamperSimulated ? 'Reset Clean Ledger' : 'Simulate Database Tamper Attack (Viva Demo)'}
            </button>
          </div>

          {isTamperSimulated ? (
            /* Tamper detected state */
            <div className="bg-rose-50 border-2 border-rose-500 rounded-2xl p-6 text-rose-950 shadow-md animate-scaleIn">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center font-bold text-lg shrink-0">
                  ⚠️
                </div>
                <div>
                  <h2 className="text-lg font-bold text-rose-900">LEDGER INTEGRITY BREACH DETECTED!</h2>
                  <p className="text-xs text-rose-700 mt-1">
                    A direct row modification occurred in PostgreSQL table <code className="bg-rose-200/60 px-1 py-0.5 rounded text-rose-900 font-mono">votes</code> for Block #1041.
                    The mathematical hash link to Block #1042 was broken!
                  </p>
                  <div className="mt-4 p-3 bg-white rounded-xl border border-rose-200 font-mono text-xs space-y-1">
                    <div className="text-slate-600">
                      Expected Block #1041 Hash: <span className="text-emerald-700 font-bold">00007b819f201e74...</span>
                    </div>
                    <div className="text-rose-600 font-bold">
                      Recomputed SHA-256 Hash: 9e32a10bf8814a00... [MISMATCH]
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Verified success state */
            <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-6 text-emerald-950 shadow-sm animate-scaleIn">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-lg shrink-0">
                  ✓
                </div>
                <div>
                  <h2 className="text-lg font-bold text-emerald-900">Blockchain Integrity 100% Mathematically Verified</h2>
                  <p className="text-xs text-emerald-700 mt-1">
                    All sequential blocks from Genesis (#1000) to Current (#1043) verified without alteration.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Verification Diagnostic Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <span className="text-[11px] text-slate-400 block uppercase font-semibold">Blocks Scanned</span>
              <span className="text-xl font-bold font-mono text-slate-900">44 Blocks</span>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <span className="text-[11px] text-slate-400 block uppercase font-semibold">Transactions Checked</span>
              <span className="text-xl font-bold font-mono text-indigo-600">1,420 Hashes</span>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <span className="text-[11px] text-slate-400 block uppercase font-semibold">Hash Continuity</span>
              <span className={`text-xl font-bold font-mono ${isTamperSimulated ? 'text-rose-600' : 'text-emerald-600'}`}>
                {isTamperSimulated ? 'BROKEN AT #1041' : '100% CONTINUOUS'}
              </span>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <span className="text-[11px] text-slate-400 block uppercase font-semibold">Verification Time</span>
              <span className="text-xl font-bold font-mono text-slate-900">12ms (Python)</span>
            </div>
          </div>
        </div>
      )}

      {/* Frame 29: Aggregated Results & Analytics */}
      {frameId === 'f29' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Aggregated Results & Analytics</h1>
              <p className="text-xs text-slate-500 mt-1">Certified tallies ready for final declaration by the Returning Officer.</p>
            </div>
            <button
              onClick={() => showToast('Certified PDF signed with SHA-256 root export generated.')}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-sm cursor-pointer"
            >
              Export Certified PDF
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Turnout summary */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-900 text-sm">Voter Turnout by Department</h3>
              <div className="space-y-3 text-xs">
                <div>
                  <div className="flex justify-between mb-1">
                    <span>Computer Science</span>
                    <span className="font-bold">88.4%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full">
                    <div className="h-full bg-indigo-600 rounded-full" style={{ width: '88.4%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span>Electronics Engg</span>
                    <span className="font-bold">76.2%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full">
                    <div className="h-full bg-indigo-500 rounded-full" style={{ width: '76.2%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span>Mechanical Engg</span>
                    <span className="font-bold">71.0%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full">
                    <div className="h-full bg-indigo-400 rounded-full" style={{ width: '71.0%' }}></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Winner Declaration */}
            <div className="md:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-900 text-sm">Winner Declaration: Student Council 2026</h3>
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-xs text-emerald-700 font-semibold uppercase">Elected President</span>
                  <div className="text-lg font-extrabold text-emerald-950">Priya Sen (45.2% - 642 Votes)</div>
                  <div className="text-xs text-emerald-800">Department of Computer Science & Engineering</div>
                </div>
                <span className="px-3 py-1 bg-emerald-600 text-white rounded-lg text-xs font-bold shadow">
                  ELECTED
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Frame 30: Immutable System Audit Logs */}
      {frameId === 'f30' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">System Audit Logs</h1>
              <p className="text-xs text-slate-500 mt-1">
                Immutable administrative action trail in PostgreSQL table <code className="bg-slate-100 px-1 py-0.5 rounded text-indigo-600 font-mono">audit_logs</code>.
              </p>
            </div>
            <input
              type="text"
              placeholder="Filter by action or user..."
              value={auditFilter}
              onChange={(e) => setAuditFilter(e.target.value)}
              className="text-xs px-3 py-2 rounded-lg border border-slate-300 bg-white w-56 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-sans">
                <tr>
                  <th className="py-3 px-4 font-semibold">Log ID</th>
                  <th className="py-3 px-4 font-semibold">Actor / User</th>
                  <th className="py-3 px-4 font-semibold">Action Executed</th>
                  <th className="py-3 px-4 font-semibold">Client IP</th>
                  <th className="py-3 px-4 font-semibold">Timestamp</th>
                  <th className="py-3 px-4 font-semibold text-right">Security</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[11px]">
                {mockData.auditLogs
                  .filter((log) => {
                    if (!auditFilter) return true;
                    return log.actor.toLowerCase().includes(auditFilter.toLowerCase()) ||
                           log.action.toLowerCase().includes(auditFilter.toLowerCase());
                  })
                  .map((log) => (
                    <tr key={log.id}>
                      <td className="py-3 px-4 text-slate-500">{log.id}</td>
                      <td className="py-3 px-4 text-slate-900 font-bold">{log.actor}</td>
                      <td className="py-3 px-4 text-indigo-600">{log.action}</td>
                      <td className="py-3 px-4 text-slate-500">{log.ip}</td>
                      <td className="py-3 px-4 text-slate-500">{log.timestamp}</td>
                      <td className="py-3 px-4 text-right text-emerald-600 font-sans font-semibold">
                        {log.security}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
