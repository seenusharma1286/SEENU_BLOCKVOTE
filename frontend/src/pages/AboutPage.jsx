import React from 'react';

export default function AboutPage({ onNavigate }) {
  return (
    <div className="max-w-5xl mx-auto px-6 py-12 space-y-12">
      
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="text-xs font-bold tracking-wider uppercase text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-200">
          DBMS Capstone Architecture
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          How BlockVote Ensures Voting Integrity
        </h1>
        <p className="text-slate-600 text-sm leading-relaxed">
          Standard voting web apps store votes as plain mutable rows. If an administrator edits a database cell, no trace is left. BlockVote solves this by building a cryptographically linked SHA-256 chain inside a relational DBMS.
        </p>
      </div>

      {/* 4 Step Process Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-700 font-bold flex items-center justify-center text-sm mb-3">
            01
          </div>
          <h3 className="font-bold text-slate-900 text-sm mb-1.5">Student Verification</h3>
          <p className="text-slate-500 text-xs leading-relaxed">
            Students authenticate via university SSO or password. PostgreSQL constraints (<code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-[11px] text-indigo-600">UNIQUE roll_number</code>) ensure only eligible students can access active ballots.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-700 font-bold flex items-center justify-center text-sm mb-3">
            02
          </div>
          <h3 className="font-bold text-slate-900 text-sm mb-1.5">Blinded Vote Store</h3>
          <p className="text-slate-500 text-xs leading-relaxed">
            The voter's identity is decoupled from their vote choice using cryptographic blinding. The eligibility record is marked <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-[11px] text-indigo-600">has_voted = TRUE</code> within an ACID transaction.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-700 font-bold flex items-center justify-center text-sm mb-3">
            03
          </div>
          <h3 className="font-bold text-slate-900 text-sm mb-1.5">SHA-256 Block Seal</h3>
          <p className="text-slate-500 text-xs leading-relaxed">
            Python's <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-[11px] text-indigo-600">hashlib.sha256</code> seals sets of cast ballots into sequential blocks. Each block embeds the previous block's hash, forming an immutable chain.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-700 font-bold flex items-center justify-center text-sm mb-3">
            04
          </div>
          <h3 className="font-bold text-slate-900 text-sm mb-1.5">Public Auditability</h3>
          <p className="text-slate-500 text-xs leading-relaxed">
            The hash ledger is publicly auditable. Any student or faculty returning officer can recompute hashes from the Genesis block to the latest block to verify zero alterations.
          </p>
        </div>
      </div>

      {/* Relational Schema Design (DBMS Core) */}
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-indigo-600">Relational Database Model</div>
          <h3 className="text-xl font-bold text-slate-900 mt-1">PostgreSQL Table Architecture</h3>
          <p className="text-xs text-slate-500 mt-1">Normalized 3NF relational schema designed for strict atomicity and tamper detection.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <div className="font-bold text-slate-900 font-sans text-sm text-indigo-600">TABLE voters</div>
            <div className="text-slate-600 space-y-1 text-[11px]">
              <div>• id (UUID, PK)</div>
              <div>• roll_number (VARCHAR, UNIQUE)</div>
              <div>• institutional_email (VARCHAR)</div>
              <div>• department_id (FK)</div>
              <div>• verified_status (BOOLEAN)</div>
              <div>• created_at (TIMESTAMP)</div>
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <div className="font-bold text-slate-900 font-sans text-sm text-indigo-600">TABLE blocks</div>
            <div className="text-slate-600 space-y-1 text-[11px]">
              <div>• block_height (INT, PK)</div>
              <div>• prev_block_hash (CHAR(64))</div>
              <div>• block_hash (CHAR(64))</div>
              <div>• merkle_root (CHAR(64))</div>
              <div>• tx_count (INT)</div>
              <div>• sealed_at (TIMESTAMP)</div>
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <div className="font-bold text-slate-900 font-sans text-sm text-indigo-600">TABLE votes (Anonymized)</div>
            <div className="text-slate-600 space-y-1 text-[11px]">
              <div>• tx_id (UUID, PK)</div>
              <div>• election_id (FK)</div>
              <div>• candidate_id (FK)</div>
              <div>• block_height (FK)</div>
              <div>• tx_hash (CHAR(64))</div>
              <div>• timestamp (TIMESTAMP)</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tech Stack Matrix */}
      <div className="bg-indigo-950 text-white p-8 rounded-3xl border border-indigo-900 shadow-xl space-y-6">
        <div>
          <h3 className="font-bold text-lg text-white">Full Stack Engineering Specifications</h3>
          <p className="text-xs text-indigo-300 mt-1">High-performance components designed for college and university deployment.</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div className="p-4 bg-indigo-900/40 rounded-xl border border-indigo-800">
            <div className="font-bold text-indigo-300">Frontend Layer</div>
            <div className="text-slate-200 mt-1 font-medium">React 19 + Tailwind CSS</div>
            <div className="text-[11px] text-indigo-400 mt-0.5">High-fidelity responsive UI</div>
          </div>
          <div className="p-4 bg-indigo-900/40 rounded-xl border border-indigo-800">
            <div className="font-bold text-indigo-300">Backend API</div>
            <div className="text-slate-200 mt-1 font-medium">Python FastAPI</div>
            <div className="text-[11px] text-indigo-400 mt-0.5">Async RESTful endpoints</div>
          </div>
          <div className="p-4 bg-indigo-900/40 rounded-xl border border-indigo-800">
            <div className="font-bold text-indigo-300">Relational DBMS</div>
            <div className="text-slate-200 mt-1 font-medium">PostgreSQL 15</div>
            <div className="text-[11px] text-indigo-400 mt-0.5">ACID compliance & integrity</div>
          </div>
          <div className="p-4 bg-indigo-900/40 rounded-xl border border-indigo-800">
            <div className="font-bold text-indigo-300">Hashing Engine</div>
            <div className="text-slate-200 mt-1 font-medium">Python hashlib SHA-256</div>
            <div className="text-[11px] text-indigo-400 mt-0.5">Sequential linked block seals</div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between pt-4">
        <button
          onClick={() => onNavigate('home')}
          className="text-xs text-slate-500 hover:text-slate-800 font-semibold cursor-pointer"
        >
          ← Back to Home
        </button>
        <button
          onClick={() => onNavigate('elections')}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-sm cursor-pointer"
        >
          View Active Elections →
        </button>
      </div>

    </div>
  );
}
