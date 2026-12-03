import React, { useState } from 'react';

export default function Navbar({
  currentPage,
  onNavigate,
  currentUserRole,
  currentUser,
  onLogout,
  onQuickLogin
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const displayName = currentUser?.name || 'Student';

  const initials = displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Brand Logo */}
          <div 
            onClick={() => onNavigate('home')} 
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-700 to-indigo-500 flex items-center justify-center text-white font-bold shadow-md shadow-indigo-200 group-hover:scale-105 transition-transform duration-200">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xl tracking-tight text-slate-900">
                  BLOCK<span className="text-indigo-600">VOTE</span>
                </span>
                {/* <span className="text-[10px] bg-indigo-50 text-indigo-700 font-mono font-semibold px-2 py-0.5 rounded-full border border-indigo-200 hidden sm:inline-block">
                  SHA-256 DBMS
                </span> */}
              </div>
              <span className="block text-[10px] uppercase font-semibold tracking-wider text-slate-400">
                Goa College of Engineering
              </span>
            </div>
          </div>

          {/* Center Navigation Links (Public Pages) */}
          <div className="hidden md:flex items-center gap-1 lg:gap-2 text-sm font-medium">
            <button
              onClick={() => onNavigate('home')}
              className={`px-3 py-2 rounded-lg transition ${
                currentPage === 'home'
                  ? 'text-indigo-600 font-semibold bg-indigo-50/60'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Home
            </button>
            <button
              onClick={() => onNavigate('elections')}
              className={`px-3 py-2 rounded-lg transition ${
                currentPage === 'elections' || currentPage === 'election-details'
                  ? 'text-indigo-600 font-semibold bg-indigo-50/60'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Elections
            </button>
            <button
              onClick={() => onNavigate('about')}
              className={`px-3 py-2 rounded-lg transition ${
                currentPage === 'about'
                  ? 'text-indigo-600 font-semibold bg-indigo-50/60'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              About & Architecture
            </button>
            <button
              onClick={() => onNavigate('results')}
              className={`px-3 py-2 rounded-lg transition ${
                currentPage === 'results'
                  ? 'text-indigo-600 font-semibold bg-indigo-50/60'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Live Results
            </button>
          </div>

          {/* Right Action / Auth Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {currentUserRole === 'guest' && (
              <>
                <button
                  onClick={() => onNavigate('admin-login')}
                  className="text-xs text-slate-600 hover:text-slate-900 font-medium px-3 py-2 rounded-lg hover:bg-slate-100 transition"
                >
                  Admin Portal
                </button>
                <button
                  onClick={() => onNavigate('login')}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm hover:shadow transition"
                >
                  Student Login
                </button>
              </>
            )}

            {currentUserRole === 'voter' && (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => onNavigate('voter-portal')}
                  className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 rounded-xl text-xs text-indigo-900 font-medium transition cursor-pointer"
                >
                  <div className="w-6 h-6 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-[10px]">
                    {initials}
                  </div>
                  <span>{displayName}</span>
                </button>

                <button
                  onClick={onLogout}
                  className="text-xs text-slate-500 hover:text-rose-600 font-medium px-2 py-1 transition"
                  title="Sign out to public site"
                >
                  Sign Out
                </button>
              </div>
            )}

            {currentUserRole === 'admin' && (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => onNavigate('admin-portal')}
                  className="flex items-center gap-2 px-3 py-1.5 bg-indigo-900 text-white hover:bg-indigo-800 rounded-xl text-xs font-semibold shadow-sm transition cursor-pointer"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span>Admin Console </span>
                </button>
                <button
                  onClick={onLogout}
                  className="text-xs text-slate-500 hover:text-rose-600 font-medium px-2 py-1 transition"
                  title="Sign out of Admin Console"
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/>
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"/>
                )}
              </svg>
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-5 space-y-2 text-sm font-medium">
          <button
            onClick={() => { onNavigate('home'); setMobileMenuOpen(false); }}
            className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100"
          >
            Home
          </button>
          <button
            onClick={() => { onNavigate('elections'); setMobileMenuOpen(false); }}
            className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100"
          >
            Elections
          </button>
          <button
            onClick={() => { onNavigate('about'); setMobileMenuOpen(false); }}
            className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100"
          >
            About & Architecture
          </button>
          <button
            onClick={() => { onNavigate('results'); setMobileMenuOpen(false); }}
            className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100"
          >
            Live Results
          </button>
          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            {currentUserRole === 'guest' && (
              <>
                <button
                  onClick={() => {
                    onNavigate('login');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-2 bg-indigo-600 text-white rounded-lg text-center font-semibold text-xs"
                >
                  Student Login
                </button>

                <button
                  onClick={() => {
                    onNavigate('admin-login');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-2 bg-slate-100 text-slate-800 rounded-lg text-center font-semibold text-xs"
                >
                  Admin Portal
                </button>
              </>
            )}

            {currentUserRole === 'voter' && (
              <>
                <div className="px-3 py-2 text-indigo-700 font-semibold text-xs">
                  Welcome, {displayName}
                </div>

                <button
                  onClick={() => {
                    onNavigate('voter-portal');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-2 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-semibold"
                >
                  My Dashboard
                </button>

                <button
                  onClick={() => {
                    onLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-2 bg-rose-50 text-rose-600 rounded-lg text-xs font-semibold"
                >
                  Sign Out
                </button>
              </>
            )}

            {currentUserRole === 'admin' && (
              <button
                onClick={() => {
                  onLogout();
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2 bg-rose-50 text-rose-600 rounded-lg text-xs font-semibold"
              >
                Sign Out
              </button>
            )}

          </div>
        </div>
      )}
    </nav>
  );
}
