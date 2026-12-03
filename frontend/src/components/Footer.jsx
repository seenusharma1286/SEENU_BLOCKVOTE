import React from 'react';

export default function Footer({ onNavigate }) {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          
          {/* Brand & Project Info */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white shadow">
                BV
              </div>
              <span className="font-extrabold text-white text-lg tracking-tight">
                BLOCK<span className="text-indigo-400">VOTE</span>
              </span>
            </div>
            {/* <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              An educational blockchain-inspired college voting system. Uses sequential SHA-256 cryptographic block seals over PostgreSQL ACID transactions to ensure 100% auditable and tamper-proof student elections.
            </p> */}
            {/* <div className="flex items-center gap-2 pt-2">
              <span className="text-[11px] font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 px-2 py-0.5 rounded">
                ● Python FastAPI + PostgreSQL
              </span>
              <span className="text-[11px] font-mono text-indigo-300 bg-indigo-950/60 border border-indigo-800/60 px-2 py-0.5 rounded">
                hashlib.sha256
              </span>
            </div> */}
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Campus Portals</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <button onClick={() => onNavigate('home')} className="hover:text-white transition">
                  Home Overview
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('elections')} className="hover:text-white transition">
                  Active Elections
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('results')} className="hover:text-white transition">
                  Certified Tallies & Results
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('about')} className="hover:text-white transition">
                  Cryptographic Architecture
                </button>
              </li>
            </ul>
          </div>

          {/* Security & Access */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Institutional Access</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <button onClick={() => onNavigate('login')} className="hover:text-white transition">
                  Student Voter Authentication
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('register')} className="hover:text-white transition">
                  Enroll Student Identity
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('admin-login')} className="hover:text-white transition">
                  Chief Returning Officer Console
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="font-mono text-[11px] text-slate-400">
          <div>
            © 2026 Goa College of Engineering • Department of Computer Engineering.
          </div>
          {/* <div className="font-mono text-[11px] text-slate-400">
            DBMS Capstone Project • Zero Third-Party Web3 / Pure Relational Ledger
          </div> */}
        </div>
      </div>
    </footer>
  );
}
