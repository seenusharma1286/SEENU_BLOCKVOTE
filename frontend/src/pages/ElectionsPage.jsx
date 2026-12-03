import React, { useState } from 'react';

export default function ElectionsPage({ onNavigate, mockData, currentUserRole }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Statuses');

  const filteredElections = mockData.elections.filter((elec) => {
    const matchesSearch =
      elec.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      elec.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'All Statuses' || elec.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-8">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Active Elections Explorer
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Browse live campus ballots, inspect eligibility restrictions, and review historical ledger archives.
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex items-center gap-2 flex-wrap">
          <input
            type="text"
            placeholder="Search election title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="text-xs px-3.5 py-2 rounded-xl border border-slate-300 bg-white w-56 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 shadow-xs cursor-pointer"
          >
            <option>All Statuses</option>
            <option>Active</option>
            <option>Upcoming</option>
            <option>Concluded</option>
          </select>
        </div>
      </div>

      {/* Elections Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {filteredElections.map((elec) => (
          <div
            key={elec.id}
            className="bg-white rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition p-6 flex flex-col justify-between"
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
                  ></span>
                  {elec.status}
                </span>
                <span className="text-[11px] font-mono text-slate-400">#{elec.id}</span>
              </div>

              <h3 className="font-bold text-slate-900 text-base mb-1.5">{elec.title}</h3>
              <p className="text-xs text-slate-500 mb-4 line-clamp-2 leading-relaxed">
                {elec.description}
              </p>

              <div className="space-y-2 text-xs text-slate-600 border-t border-slate-100 pt-3 mb-5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Candidates:</span>
                  <span className="font-semibold text-slate-900">{elec.candidatesCount} Nominated</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Votes Cast:</span>
                  <span className="font-semibold text-indigo-600 font-mono">{elec.votesCast} Cast</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Voting Window:</span>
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

            <div>
              {elec.status === 'Active' ? (
                <button
                  onClick={() => onNavigate('election-details')}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
                >
                  View Election & Roster →
                </button>
              ) : (
                <button
                  onClick={() => onNavigate('results')}
                  className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  View Certified Tallies
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
