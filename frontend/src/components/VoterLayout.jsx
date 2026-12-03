import React from 'react';

export default function VoterLayout({ 
  children, 
  activeTab = 'dashboard', 
  breadcrumb = 'Dashboard', 
  onNavigate,
  voterInfo
}) {
  return (
    <div className="flex-1 flex min-h-[calc(100vh-80px)]">
      {/* Sidebar */}
      <aside className="w-64 bg-[#1E1B4B] text-slate-200 border-r border-indigo-950 flex flex-col justify-between shrink-0">
        <div>
          <div className="p-6 border-b border-indigo-900/60 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center text-white font-bold shadow">
              BV
            </div>
            <div>
              <div className="font-bold text-white text-sm">VOTER PORTAL</div>
              <div className="text-[11px] text-indigo-300">Student Access</div>
            </div>
          </div>
          
          <nav className="p-4 space-y-1 text-sm font-medium">
            <button
              onClick={() => onNavigate('f8')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition ${
                activeTab === 'dashboard'
                  ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                  : 'text-indigo-200 hover:bg-indigo-900/60'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/>
              </svg>
              Dashboard
            </button>
            <button
              onClick={() => onNavigate('f9')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition ${
                activeTab === 'my-elections'
                  ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                  : 'text-indigo-200 hover:bg-indigo-900/60'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
              </svg>
              My Elections
            </button>
            <button
              onClick={() => onNavigate('f10')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition ${
                activeTab === 'eligibility' || activeTab === 'voting-booth'
                  ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                  : 'text-indigo-200 hover:bg-indigo-900/60'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              Voting Booth
            </button>
            <button
              onClick={() => onNavigate('f16')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition ${
                activeTab === 'receipts' || activeTab === 'receipt'
                  ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                  : 'text-indigo-200 hover:bg-indigo-900/60'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
              </svg>
              Blockchain Receipt
            </button>
            <button
              onClick={() => onNavigate('f17')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition ${
                activeTab === 'results'
                  ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                  : 'text-indigo-200 hover:bg-indigo-900/60'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
              </svg>
              Live Results
            </button>
            <button
              onClick={() => onNavigate('f18')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition ${
                activeTab === 'profile'
                  ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                  : 'text-indigo-200 hover:bg-indigo-900/60'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
              </svg>
              Profile & Records
            </button>
          </nav>
        </div>

        {/* Student Profile Badge & Logout */}
        <div className="p-4 border-t border-indigo-900/60 bg-indigo-950/40">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-indigo-600 font-bold flex items-center justify-center text-white text-xs shadow">
              {voterInfo?.name
                ? voterInfo.name
                    .trim()
                    .split(/\s+/)
                    .slice(0, 2)
                    .map(part => part[0]?.toUpperCase())
                    .join('')
                : 'ST'}
            </div>
            <div className="truncate">
                          <div className="font-semibold text-xs text-white">
              {voterInfo?.name || 'Student'}
            </div>
              <div className={`text-[10px] font-mono ${
                voterInfo?.verification_status === 'verified'
                  ? 'text-emerald-400'
                  : 'text-amber-400'
              }`}>
                ● {voterInfo?.verification_status === 'verified'
                  ? 'Verified Voter'
                  : 'Pending Approval'}
              </div>
            </div>
          </div>
          <button
            onClick={() => onNavigate('f5')}
            className="w-full py-1.5 px-3 bg-indigo-900/80 hover:bg-indigo-800 text-indigo-300 rounded text-xs text-center transition flex items-center justify-center gap-1.5"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
            </svg>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col bg-[#F8FAFC]">
        {/* Topbar */}
        <header className="bg-white border-b border-slate-200 px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Voter Portal</span>
            <span>/</span>
            <span className="font-semibold text-slate-900">{breadcrumb}</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-200 font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              Roll No: {voterInfo?.voter_number || voterInfo?.roll || 'Not assigned'}
            </span>
            <button
              onClick={() => onNavigate('f10')}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-sm transition"
            >
              Vote Now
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
