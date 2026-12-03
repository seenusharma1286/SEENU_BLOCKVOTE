import React from 'react';

export default function AdminLayout({ 
  children, 
  activeTab = 'dashboard', 
  breadcrumb = 'Dashboard', 
  onNavigate 
}) {
  return (
    <div className="flex-1 flex min-h-[calc(100vh-80px)]">
      {/* Admin Sidebar */}
      <aside className="w-64 bg-[#1E1B4B] text-slate-200 border-r border-indigo-950 flex flex-col justify-between shrink-0">
        <div>
          <div className="p-6 border-b border-indigo-900/60 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-extrabold shadow-md">
              EC
            </div>
            <div>
              <div className="font-extrabold text-white text-sm tracking-wide">ADMIN CONSOLE</div>
              <div className="text-[10px] text-indigo-300 font-mono">ELECTION COMMISSION</div>
            </div>
          </div>

          <nav className="p-3 space-y-1 text-xs font-medium">
            <div className="text-[10px] uppercase font-bold text-indigo-400 px-3 py-1.5">Overview & Operations</div>
            <button
              onClick={() => onNavigate('f20')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg transition ${
                activeTab === 'dashboard'
                  ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                  : 'text-indigo-200 hover:bg-indigo-900/50'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>
              Admin Dashboard
            </button>
            <button
              onClick={() => onNavigate('f21')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg transition ${
                activeTab === 'elections'
                  ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                  : 'text-indigo-200 hover:bg-indigo-900/50'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
              Manage Elections
            </button>
            <button
              onClick={() => onNavigate('f23')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg transition ${
                activeTab === 'candidates'
                  ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                  : 'text-indigo-200 hover:bg-indigo-900/50'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
              Manage Candidates
            </button>

            <div className="text-[10px] uppercase font-bold text-indigo-400 px-3 pt-3 py-1.5">Voter Governance</div>
            <button
              onClick={() => onNavigate('f24')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg transition ${
                activeTab === 'voters'
                  ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                  : 'text-indigo-200 hover:bg-indigo-900/50'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
              Verify Voters
            </button>
            <button
              onClick={() => onNavigate('f25')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg transition ${
                activeTab === 'eligibility'
                  ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                  : 'text-indigo-200 hover:bg-indigo-900/50'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/></svg>
              Manage Eligibility
            </button>
            <button
              onClick={() => onNavigate('f26')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg transition ${
                activeTab === 'monitoring'
                  ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                  : 'text-indigo-200 hover:bg-indigo-900/50'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
              Vote Monitoring
            </button>

            <div className="text-[10px] uppercase font-bold text-indigo-400 px-3 pt-3 py-1.5">Blockchain Integrity</div>
            <button
              onClick={() => onNavigate('f27')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg transition ${
                activeTab === 'ledger'
                  ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                  : 'text-indigo-200 hover:bg-indigo-900/50'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/></svg>
              Blockchain Ledger
            </button>
            <button
              onClick={() => onNavigate('f28')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg transition ${
                activeTab === 'verification'
                  ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                  : 'text-indigo-200 hover:bg-indigo-900/50'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
              Chain Verification
            </button>
            <button
              onClick={() => onNavigate('f29')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg transition ${
                activeTab === 'analytics'
                  ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                  : 'text-indigo-200 hover:bg-indigo-900/50'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z"/></svg>
              Aggregated Results
            </button>
            <button
              onClick={() => onNavigate('f30')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg transition ${
                activeTab === 'audit'
                  ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                  : 'text-indigo-200 hover:bg-indigo-900/50'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              Audit Logs
            </button>
          </nav>
        </div>

        {/* Admin Profile Badge */}
        <div className="p-4 border-t border-indigo-900/60 bg-indigo-950/50">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-7 h-7 rounded-full bg-indigo-500 font-bold flex items-center justify-center text-white text-xs">
              DR
            </div>
            <div>
              <div className="font-bold text-xs text-white">Dr. R. K. Verma</div>
              <div className="text-[10px] text-indigo-300">Chief Returning Officer</div>
            </div>
          </div>
          <button
            onClick={() => onNavigate('f19')}
            className="w-full py-1 px-2 bg-indigo-900 hover:bg-indigo-800 text-indigo-300 rounded text-[11px] text-center transition"
          >
            Logout Console
          </button>
        </div>
      </aside>

      {/* Main Admin Canvas Area */}
      <div className="flex-1 flex flex-col bg-[#F8FAFC]">
        <header className="bg-white border-b border-slate-200 px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Admin Operations</span>
            <span>/</span>
            <span className="font-semibold text-slate-900">{breadcrumb}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              POSTGRES + SHA256 ONLINE
            </span>
            <button
              onClick={() => onNavigate('f22')}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-sm transition flex items-center gap-1"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/></svg>
              Create Election
            </button>
          </div>
        </header>

        <div className="p-8 flex-1">
          {children}
        </div>
      </div>
    </div>
  );
}
