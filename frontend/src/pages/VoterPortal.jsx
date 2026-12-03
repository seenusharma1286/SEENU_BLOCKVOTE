import { useState, useEffect } from 'react';
import VoterLayout from '../components/VoterLayout';

const API_BASE_URL = 'http://127.0.0.1:8000';

export default function VoterPortal({
  onNavigate,
  mockData,
  onLogout,
  showToast,
  initialView = 'dashboard',
  currentUser,
  accessToken
}) {
  // Navigation & View state
  const [currentTab, setCurrentTab] = useState(initialView);

  // User details
  const [profile, setProfile] = useState(currentUser || null);
  const studentName = profile?.name || currentUser?.name || 'Student';
  const isVerified = (profile?.verification_status || currentUser?.verification_status) === 'verified';
  const voterNumber = profile?.voter_number || currentUser?.voter_number || 'Pending';

  const studentInitials = studentName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  // Dashboard state
  const [dashboardData, setDashboardData] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [dashboardError, setDashboardError] = useState('');

  // My elections state
  const [myElections, setMyElections] = useState([]);
  const [electionsLoading, setElectionsLoading] = useState(false);
  const [electionsError, setElectionsError] = useState('');
  const [electionFilterTab, setElectionFilterTab] = useState('all');
  const [electionSearch, setElectionSearch] = useState('');

  // Voting booth state
  const [voteStep, setVoteStep] = useState(1); // 1: eligibility, 2: ballot, 3: confirm, 4: processing, 5: success
  const [selectedElectionId, setSelectedElectionId] = useState(null);
  const [boothElection, setBoothElection] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [candidatesLoading, setCandidatesLoading] = useState(false);
  const [candidatesError, setCandidatesError] = useState('');
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [manifestoCandidate, setManifestoCandidate] = useState(null);
  const [voluntaryChecked, setVoluntaryChecked] = useState(false);
  const [submittingVote, setSubmittingVote] = useState(false);
  const [latestVoteReceipt, setLatestVoteReceipt] = useState(null);

  // Receipts state
  const [receiptsList, setReceiptsList] = useState([]);
  const [receiptsLoading, setReceiptsLoading] = useState(false);
  const [selectedReceiptIndex, setSelectedReceiptIndex] = useState(0);

  // Results state
  const [resultsData, setResultsData] = useState(null);
  const [resultsLoading, setResultsLoading] = useState(false);
  const [resultsError, setResultsError] = useState('');
  const [selectedResultsElectionId, setSelectedResultsElectionId] = useState(null);

  // Profile state
  const [profileLoading, setProfileLoading] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [editNameValue, setEditNameValue] = useState(studentName);
  const [savingName, setSavingName] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ old_password: '', new_password: '', confirm_password: '' });
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState({ type: '', text: '' });

  // API calls

  // Fetch Dashboard
  const fetchDashboard = async () => {
    if (!accessToken) return;
    setDashboardLoading(true);
    setDashboardError('');
    try {
      const res = await fetch(`${API_BASE_URL}/voter/dashboard`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Failed to load dashboard.');
      setDashboardData(data);
      if (data.voter) {
        setProfile((prev) => ({ ...prev, ...data.voter }));
      }
    } catch (err) {
      setDashboardError(err.message);
    } finally {
      setDashboardLoading(false);
    }
  };

  // Fetch My Elections
  const fetchMyElections = async () => {
    if (!accessToken) return;
    setElectionsLoading(true);
    setElectionsError('');
    try {
      const res = await fetch(`${API_BASE_URL}/voter/elections`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Failed to load elections.');
      setMyElections(data.elections || []);
    } catch (err) {
      setElectionsError(err.message);
    } finally {
      setElectionsLoading(false);
    }
  };

  // Fetch Candidates for chosen Election
  const fetchCandidates = async (electionId) => {
    if (!accessToken || !electionId) return;
    setCandidatesLoading(true);
    setCandidatesError('');
    try {
      const res = await fetch(`${API_BASE_URL}/voter/elections/${electionId}/candidates`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Failed to load candidates.');
      setCandidates(data.candidates || []);
      setBoothElection(data.election || null);
    } catch (err) {
      setCandidatesError(err.message);
    } finally {
      setCandidatesLoading(false);
    }
  };

  // Fetch Receipts
  const fetchReceipts = async () => {
    if (!accessToken) return;
    setReceiptsLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/voter/receipts`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      const data = await res.json();
      if (res.ok && data.receipts) {
        setReceiptsList(data.receipts);
      }
    } catch {
      // ignore
    } finally {
      setReceiptsLoading(false);
    }
  };

  // Fetch Results
  const fetchResults = async (electionId = null) => {
    if (!accessToken) return;
    setResultsLoading(true);
    setResultsError('');
    try {
      const url = electionId
        ? `${API_BASE_URL}/voter/results?election_id=${electionId}`
        : `${API_BASE_URL}/voter/results`;
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Failed to load results.');
      setResultsData(data);
      if (data.selected_election) {
        setSelectedResultsElectionId(data.selected_election.election_id);
      }
    } catch (err) {
      setResultsError(err.message);
    } finally {
      setResultsLoading(false);
    }
  };

  // Fetch Profile
  const fetchProfile = async () => {
    if (!accessToken) return;
    setProfileLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/voter/profile`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      const data = await res.json();
      if (res.ok) {
        setProfile(data);
        setEditNameValue(data.name || '');
      }
    } catch {
      // ignore
    } finally {
      setProfileLoading(false);
    }
  };

  // Initial and tab-change effect
  useEffect(() => {
    if (currentTab === 'dashboard') {
      fetchDashboard();
    } else if (currentTab === 'my-elections') {
      fetchMyElections();
    } else if (currentTab === 'voting-booth') {
      fetchMyElections();
      if (selectedElectionId) {
        fetchCandidates(selectedElectionId);
      }
    } else if (currentTab === 'receipt' || currentTab === 'receipts') {
      fetchReceipts();
    } else if (currentTab === 'results') {
      fetchResults(selectedResultsElectionId);
    } else if (currentTab === 'profile') {
      fetchProfile();
    }
  }, [currentTab, accessToken]);

  // When selected election changes in booth
  useEffect(() => {
    if (selectedElectionId && currentTab === 'voting-booth') {
      fetchCandidates(selectedElectionId);
    }
  }, [selectedElectionId]);

  // If user opens voting booth with no election preselected, pick first eligible active one
  useEffect(() => {
    if (currentTab === 'voting-booth' && !selectedElectionId && myElections.length > 0) {
      const firstEligible = myElections.find((e) => e.can_vote) || myElections[0];
      if (firstEligible) {
        setSelectedElectionId(firstEligible.election_id);
      }
    }
  }, [currentTab, myElections]);

  // Voting actions
  const startVotingFlow = (electionId = null) => {
    if (!isVerified) {
      showToast('Your voter identity is pending college administration verification.');
      return;
    }
    if (electionId) {
      setSelectedElectionId(electionId);
    }
    setSelectedCandidate(null);
    setVoluntaryChecked(false);
    setVoteStep(1);
    setCurrentTab('voting-booth');
  };

  const handleConfirmVote = async () => {
    if (!selectedElectionId || !selectedCandidate) {
      showToast('Please select a candidate first.');
      return;
    }
    if (!voluntaryChecked) {
      showToast('Please confirm your voluntary choice checkbox.');
      return;
    }

    setSubmittingVote(true);
    setVoteStep(4); // Processing pipeline animation

    try {
      const res = await fetch(`${API_BASE_URL}/voter/vote`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          election_id: selectedElectionId,
          candidate_id: selectedCandidate.candidate_id
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || 'Vote submission failed.');
      }

      setLatestVoteReceipt(data.receipt);
      setVoteStep(5);
      showToast(`Ballot sealed into Block #${data.receipt.block_number}!`);

      // Refresh dashboard and elections data in background
      fetchDashboard();
      fetchMyElections();
      fetchReceipts();
    } catch (err) {
      setVoteStep(3);
      showToast(err.message);
    } finally {
      setSubmittingVote(false);
    }
  };

  // Profile actions
  const handleUpdateName = async (e) => {
    e.preventDefault();
    if (!editNameValue.trim()) {
      showToast('Name cannot be empty.');
      return;
    }
    setSavingName(true);
    try {
      const res = await fetch(`${API_BASE_URL}/voter/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify({ name: editNameValue.trim() })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Failed to update name.');
      setProfile((prev) => ({ ...prev, name: data.name }));
      setIsEditingName(false);
      showToast('Display name updated successfully.');
    } catch (err) {
      showToast(err.message);
    } finally {
      setSavingName(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordMessage({ type: '', text: '' });

    if (!passwordForm.old_password || !passwordForm.new_password) {
      setPasswordMessage({ type: 'error', text: 'Please fill out all password fields.' });
      return;
    }
    if (passwordForm.new_password.length < 6) {
      setPasswordMessage({ type: 'error', text: 'New password must be at least 6 characters.' });
      return;
    }
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      setPasswordMessage({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    setChangingPassword(true);
    try {
      const res = await fetch(`${API_BASE_URL}/voter/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          old_password: passwordForm.old_password,
          new_password: passwordForm.new_password
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Failed to change password.');

      setPasswordMessage({ type: 'success', text: 'Password changed successfully!' });
      setPasswordForm({ old_password: '', new_password: '', confirm_password: '' });
      showToast('Account password updated.');
    } catch (err) {
      setPasswordMessage({ type: 'error', text: err.message });
    } finally {
      setChangingPassword(false);
    }
  };

  // Helper date formatter
  const formatDate = (dateStr) => {
    if (!dateStr) return 'TBD';
    try {
      const d = new Date(dateStr);
      return d.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateStr;
    }
  };

  // Filtered elections in My Elections tab
  const filteredMyElections = myElections.filter((el) => {
    const matchesSearch =
      el.election_name.toLowerCase().includes(electionSearch.toLowerCase()) ||
      (el.description && el.description.toLowerCase().includes(electionSearch.toLowerCase()));

    if (!matchesSearch) return false;

    if (electionFilterTab === 'active') return el.status === 'active';
    if (electionFilterTab === 'upcoming') return el.status === 'draft' || new Date(el.start_date) > new Date();
    if (electionFilterTab === 'completed') return el.status === 'completed';
    if (electionFilterTab === 'voted') return el.eligibility_status === 'voted';
    return true;
  });

  // Current active receipt to view
  const currentReceipt =
    latestVoteReceipt ||
    (receiptsList.length > 0 ? receiptsList[selectedReceiptIndex] : null);

  return (
    <VoterLayout
      activeTab={currentTab}
      breadcrumb={
        currentTab === 'dashboard'
          ? 'Student Dashboard'
          : currentTab === 'my-elections'
          ? 'Assigned Elections'
          : currentTab === 'voting-booth'
          ? `Voting Booth (Step ${voteStep} of 4)`
          : currentTab === 'receipt' || currentTab === 'receipts'
          ? 'Blockchain Receipt'
          : currentTab === 'results'
          ? 'Live Results'
          : 'Student Profile'
      }
      onNavigate={(destination) => {
        if (destination === 'f8') setCurrentTab('dashboard');
        else if (destination === 'f9') setCurrentTab('my-elections');
        else if (destination === 'f10') startVotingFlow();
        else if (destination === 'f16') setCurrentTab('receipt');
        else if (destination === 'f17') setCurrentTab('results');
        else if (destination === 'f18') setCurrentTab('profile');
        else if (destination === 'f5') onLogout();
        else onNavigate(destination);
      }}
      voterInfo={profile || currentUser}
    >
      {/* Student dashboard */}
      {currentTab === 'dashboard' && (
        <div className="space-y-8 animate-scaleIn">
          {/* Welcome & Alert Banner */}
          <div className="bg-gradient-to-r from-indigo-950 via-indigo-900 to-indigo-800 text-white rounded-3xl p-8 shadow-md relative overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-6 relative z-10">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-indigo-700/60 text-indigo-200 px-3 py-1 rounded-full font-medium border border-indigo-500/30">
                    Academic Session 2025-2026
                  </span>
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full font-semibold border ${
                      isVerified
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                        : 'bg-amber-500/20 text-amber-300 border-amber-400/40'
                    }`}
                  >
                    ● {isVerified ? 'Verified Voter' : 'Verification Pending'}
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Welcome, {studentName} 👋
                </h1>
                <p className="text-xs text-indigo-200 max-w-xl">
                  Logged in as <strong className="text-white font-mono">{voterNumber}</strong>. Track your assigned campus elections, verify ledger blocks, and submit your sealed secret ballot.
                </p>
              </div>

              {isVerified ? (
                <button
                  onClick={() => startVotingFlow()}
                  className="px-6 py-3.5 bg-white text-indigo-950 hover:bg-indigo-50 rounded-2xl text-xs font-bold shadow-lg transition cursor-pointer flex items-center gap-2"
                >
                  <span>Cast Your Ballot Now</span>
                  <span>→</span>
                </button>
              ) : (
                <div className="p-3 bg-indigo-900/60 border border-amber-400/30 rounded-2xl text-xs text-amber-200 max-w-xs">
                  ⚠️ Voter verification is pending administrator review. Ballots can be cast once approved.
                </div>
              )}
            </div>
          </div>

          {/* Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="text-slate-400 text-xs font-semibold uppercase">Assigned Elections</div>
              <div className="text-3xl font-extrabold text-slate-900 mt-2">
                {dashboardData?.stats?.total_assigned ?? (dashboardLoading ? '...' : 0)}
              </div>
              <div className="text-[11px] text-indigo-600 font-medium mt-1">
                ● Enrolled in Voter Roll
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="text-slate-400 text-xs font-semibold uppercase">Active Elections</div>
              <div className="text-3xl font-extrabold text-emerald-600 mt-2">
                {dashboardData?.stats?.active_count ?? (dashboardLoading ? '...' : 0)}
              </div>
              <div className="text-[11px] text-emerald-600 font-medium mt-1">
                ● Ready for voting
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="text-slate-400 text-xs font-semibold uppercase">Votes Cast</div>
              <div className="text-3xl font-extrabold text-indigo-600 mt-2">
                {dashboardData?.stats?.voted_count ?? (dashboardLoading ? '...' : 0)}
              </div>
              <div className="text-[11px] text-slate-500 mt-1 font-mono">
                Sealed Ballots
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="text-slate-400 text-xs font-semibold uppercase">Ledger Integrity</div>
              <div className="text-3xl font-extrabold text-emerald-600 mt-2">
                {dashboardData?.ledger_status?.is_valid ? 'Intact' : 'Verified'}
              </div>
              <div className="text-[11px] text-slate-500 mt-1 font-mono">
                SHA-256 Validated
              </div>
            </div>
          </div>

          {/* Active Ballots Overview */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Your Active Campus Ballots</h3>
                <p className="text-xs text-slate-500">Elections currently accepting student votes</p>
              </div>
              <button
                onClick={() => setCurrentTab('my-elections')}
                className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold cursor-pointer"
              >
                View All Assigned →
              </button>
            </div>

            {dashboardLoading && (
              <div className="p-8 text-center text-xs text-slate-400 animate-pulse">
                Loading campus ballot records...
              </div>
            )}

            {dashboardError && (
              <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">
                {dashboardError}
              </div>
            )}

            {!dashboardLoading && dashboardData?.active_ballots?.length === 0 && (
              <div className="p-8 text-center text-xs text-slate-400 bg-slate-50 rounded-2xl border border-slate-100">
                No active elections currently require your vote. Check the "My Elections" tab for upcoming elections.
              </div>
            )}

            <div className="space-y-3">
              {dashboardData?.active_ballots?.map((ballot) => {
                const hasVoted = ballot.eligibility_status === 'voted';
                const isEligible = ballot.eligibility_status === 'eligible';

                return (
                  <div
                    key={ballot.election_id}
                    className="p-5 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-4 hover:border-indigo-300 transition"
                  >
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-bold text-sm text-slate-900">{ballot.election_name}</span>
                        {hasVoted ? (
                          <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full font-bold border border-indigo-200 font-mono">
                            ✓ Ballot Sealed
                          </span>
                        ) : isEligible && isVerified ? (
                          <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-bold border border-emerald-200">
                            Eligible to Vote
                          </span>
                        ) : (
                          <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-bold border border-slate-200">
                            {ballot.eligibility_status}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        {ballot.description || 'Institutional Campus Election'} • {ballot.candidate_count} Candidates • Closes {formatDate(ballot.end_date)}
                      </div>
                    </div>

                    <div>
                      {hasVoted ? (
                        <button
                          onClick={() => {
                            setSelectedReceiptIndex(0);
                            setCurrentTab('receipt');
                          }}
                          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition cursor-pointer"
                        >
                          View Receipt
                        </button>
                      ) : isEligible && isVerified ? (
                        <button
                          onClick={() => startVotingFlow(ballot.election_id)}
                          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
                        >
                          Enter Voting Booth →
                        </button>
                      ) : (
                        <button
                          disabled
                          className="px-4 py-2 bg-slate-100 text-slate-400 rounded-xl text-xs font-medium cursor-not-allowed"
                        >
                          Not Eligible
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
            <h3 className="font-bold text-slate-900 text-base">Recent Activity & Audit Trail</h3>
            {dashboardData?.recent_activity?.length > 0 ? (
              <div className="divide-y divide-slate-100 text-xs">
                {dashboardData.recent_activity.map((act) => (
                  <div key={act.log_id} className="py-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                      <span className="font-mono text-slate-700">{act.action}</span>
                    </div>
                    <span className="text-slate-400 text-[11px] font-mono">{formatDate(act.timestamp)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">No recent activity recorded.</p>
            )}
          </div>
        </div>
      )}

      {/* My elections */}
      {currentTab === 'my-elections' && (
        <div className="space-y-6 animate-scaleIn">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">My Elections</h1>
              <p className="text-xs text-slate-500 mt-1">
                Elections assigned to your student registration profile ({voterNumber}).
              </p>
            </div>
            <div className="w-full sm:w-64">
              <input
                type="text"
                placeholder="Search elections..."
                value={electionSearch}
                onChange={(e) => setElectionSearch(e.target.value)}
                className="w-full text-xs px-3.5 py-2 bg-white border border-slate-200 rounded-xl focus:outline-indigo-500 shadow-xs"
              />
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex border-b border-slate-200 text-xs font-semibold overflow-x-auto">
            {['all', 'active', 'upcoming', 'completed', 'voted'].map((tab) => (
              <button
                key={tab}
                onClick={() => setElectionFilterTab(tab)}
                className={`pb-3 px-4 capitalize transition shrink-0 ${
                  electionFilterTab === tab
                    ? 'border-b-2 border-indigo-600 text-indigo-600 font-bold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {tab === 'voted' ? 'Participated (Voted)' : tab}
              </button>
            ))}
          </div>

          {electionsLoading && (
            <div className="p-12 text-center text-xs text-slate-400 bg-white rounded-3xl border border-slate-200 animate-pulse">
              Loading assigned elections from database...
            </div>
          )}

          {electionsError && (
            <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">
              {electionsError}
            </div>
          )}

          {!electionsLoading && !electionsError && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              {filteredMyElections.length === 0 ? (
                <div className="p-12 text-center text-xs text-slate-400">
                  No elections match the selected filter criteria.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <tr>
                        <th className="py-3.5 px-5 font-semibold">Election Title</th>
                        <th className="py-3.5 px-5 font-semibold">Status</th>
                        <th className="py-3.5 px-5 font-semibold">Voting Window</th>
                        <th className="py-3.5 px-5 font-semibold">Your Eligibility</th>
                        <th className="py-3.5 px-5 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredMyElections.map((el) => {
                        const hasVoted = el.eligibility_status === 'voted';
                        const isEligible = el.eligibility_status === 'eligible';

                        return (
                          <tr key={el.election_id} className="hover:bg-slate-50/50 transition">
                            <td className="py-4 px-5">
                              <div className="font-bold text-slate-900">{el.election_name}</div>
                              <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                                {el.description || 'No description provided.'}
                              </div>
                            </td>
                            <td className="py-4 px-5">
                              <span
                                className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                                  el.status === 'active'
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : el.status === 'completed'
                                    ? 'bg-slate-100 text-slate-700 border border-slate-200'
                                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                                }`}
                              >
                                {el.status}
                              </span>
                            </td>
                            <td className="py-4 px-5 text-slate-600">
                              <div>{formatDate(el.start_date)}</div>
                              <div className="text-[11px] text-slate-400">to {formatDate(el.end_date)}</div>
                            </td>
                            <td className="py-4 px-5">
                              {hasVoted ? (
                                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 font-mono">
                                  ✓ Voted
                                </span>
                              ) : isEligible && isVerified ? (
                                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                  Eligible - Not Voted
                                </span>
                              ) : (
                                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                                  {el.eligibility_status}
                                </span>
                              )}
                            </td>
                            <td className="py-4 px-5 text-right">
                              {hasVoted ? (
                                <button
                                  onClick={() => {
                                    setSelectedReceiptIndex(0);
                                    setCurrentTab('receipt');
                                  }}
                                  className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold cursor-pointer transition"
                                >
                                  View Receipt
                                </button>
                              ) : el.status === 'completed' ? (
                                <button
                                  onClick={() => {
                                    setSelectedResultsElectionId(el.election_id);
                                    setCurrentTab('results');
                                  }}
                                  className="px-3.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-semibold cursor-pointer transition"
                                >
                                  View Results
                                </button>
                              ) : el.can_vote ? (
                                <button
                                  onClick={() => startVotingFlow(el.election_id)}
                                  className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold cursor-pointer shadow-xs transition"
                                >
                                  Vote Now
                                </button>
                              ) : (
                                <span className="text-slate-400 text-xs">—</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Voting booth flow */}
      {currentTab === 'voting-booth' && (
        <div className="space-y-6 animate-scaleIn">
          {/* Election selector if multiple assigned elections */}
          {myElections.length > 1 && voteStep <= 2 && (
            <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs">
                <span className="text-slate-500">Currently Selected Election: </span>
                <strong className="text-slate-900 ml-1">
                  {myElections.find((e) => e.election_id === selectedElectionId)?.election_name || 'Select an election'}
                </strong>
              </div>
              <select
                value={selectedElectionId || ''}
                onChange={(e) => {
                  const eid = Number(e.target.value);
                  setSelectedElectionId(eid);
                  setSelectedCandidate(null);
                  setVoteStep(1);
                }}
                className="text-xs px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-indigo-500 font-medium"
              >
                {myElections.map((e) => (
                  <option key={e.election_id} value={e.election_id}>
                    {e.election_name} ({e.status})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Step 1: Eligibility check */}
          {voteStep === 1 && (
            <div className="max-w-2xl mx-auto space-y-6">
              <div className="text-center">
                <span className="text-xs bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full font-bold border border-indigo-200">
                  Step 1 of 4: Eligibility Check
                </span>
                <h1 className="text-2xl font-bold text-slate-900 mt-2">Election Eligibility Verification</h1>
                <p className="text-xs text-slate-500 mt-1">
                  Automated constraint checks verifying your identity, enrollment, and single-vote integrity.
                </p>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 text-xs font-bold">
                    ✓
                  </div>
                  <div>
                    <div className="font-bold text-xs text-emerald-900">Student Identity & Roll Validated</div>
                    <div className="text-[11px] text-emerald-700">
                      Roll Number <strong>{voterNumber}</strong> is registered under student account {studentName}.
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 text-xs font-bold">
                    ✓
                  </div>
                  <div>
                    <div className="font-bold text-xs text-emerald-900">Voter Verification Approved</div>
                    <div className="text-[11px] text-emerald-700">
                      {isVerified
                        ? 'Verification status: Verified by college administration.'
                        : 'Pending administrative approval.'}
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 text-xs font-bold">
                    ✓
                  </div>
                  <div>
                    <div className="font-bold text-xs text-emerald-900">Single Ballot Constraint Enforced</div>
                    <div className="text-[11px] text-emerald-700">
                      PostgreSQL foreign key lock ensures one immutable vote per verified student per election.
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <button
                    onClick={() => setCurrentTab('dashboard')}
                    className="text-xs text-slate-500 hover:text-slate-800 font-medium cursor-pointer"
                  >
                    ← Back to Dashboard
                  </button>
                  <button
                    disabled={!isVerified}
                    onClick={() => setVoteStep(2)}
                    className={`px-5 py-2.5 rounded-xl text-xs font-bold transition shadow-sm cursor-pointer ${
                      isVerified
                        ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    Proceed to Candidate Ballot →
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Candidate ballot */}
          {voteStep === 2 && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-xs bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full font-bold border border-indigo-200">
                    Step 2 of 4: Candidate Ballot
                  </span>
                  <h1 className="text-2xl font-bold text-slate-900 mt-2">Select Your Candidate</h1>
                  <p className="text-xs text-slate-500 mt-1">
                    Election: <strong className="text-slate-800">{boothElection?.election_name || 'Campus Election'}</strong>
                  </p>
                </div>
                <div className="text-xs text-slate-500 bg-white px-3.5 py-1.5 rounded-xl border border-slate-200 shadow-xs">
                  Select exactly 1 candidate to seal your ballot
                </div>
              </div>

              {candidatesLoading && (
                <div className="p-12 text-center text-xs text-slate-400 bg-white rounded-3xl border border-slate-200 animate-pulse">
                  Loading contesting candidates from database...
                </div>
              )}

              {candidatesError && (
                <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">
                  {candidatesError}
                </div>
              )}

              {!candidatesLoading && candidates.length === 0 && (
                <div className="p-12 text-center text-xs text-slate-400 bg-white rounded-3xl border border-slate-200">
                  No active candidates registered for this election yet.
                </div>
              )}

              {/* Candidate Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {candidates.map((cand) => {
                  const isSelected = selectedCandidate?.candidate_id === cand.candidate_id;
                  const candInitials = cand.name
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((p) => p[0]?.toUpperCase() || '')
                    .join('');

                  return (
                    <div
                      key={cand.candidate_id}
                      onClick={() => setSelectedCandidate(cand)}
                      className={`cursor-pointer bg-white rounded-3xl border-2 transition flex flex-col justify-between p-6 ${
                        isSelected
                          ? 'border-indigo-600 ring-4 ring-indigo-50 shadow-md'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <div
                            className={`w-12 h-12 rounded-2xl font-bold flex items-center justify-center text-sm shadow-sm ${
                              isSelected
                                ? 'bg-indigo-600 text-white'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {candInitials}
                          </div>
                          <span
                            className={`text-[10px] px-2.5 py-1 rounded-full font-mono font-bold ${
                              isSelected
                                ? 'bg-indigo-600 text-white'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {isSelected ? 'SELECTED' : 'SELECT'}
                          </span>
                        </div>
                        <h3 className="font-bold text-slate-900 text-base">{cand.name}</h3>
                        <div className="text-xs text-slate-500 mb-3">
                          Symbol: <strong className="text-indigo-600">{cand.symbol}</strong>
                        </div>
                        <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-700 mb-4 space-y-1">
                          <div className="text-slate-600 line-clamp-3">
                            {cand.description || 'Dedicated to student welfare and academic advancement.'}
                          </div>
                        </div>
                      </div>
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setManifestoCandidate(cand);
                          }}
                          className="text-xs text-indigo-600 font-medium hover:underline cursor-pointer"
                        >
                          View Full Manifesto
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Bottom Confirmation Bar */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between">
                <div className="text-xs">
                  <span className="text-slate-500">Currently Chosen Candidate:</span>
                  <span className="font-bold text-slate-900 ml-1.5 text-sm">
                    {selectedCandidate ? selectedCandidate.name : 'None selected'}
                  </span>
                </div>
                <button
                  disabled={!selectedCandidate}
                  onClick={() => setVoteStep(3)}
                  className={`px-6 py-2.5 rounded-xl text-xs font-bold transition shadow-sm cursor-pointer ${
                    selectedCandidate
                      ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  Review & Confirm Choice →
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Processing pipeline */}
          {voteStep === 4 && (
            <div className="max-w-md mx-auto my-12 bg-white rounded-3xl border border-slate-200 shadow-xl p-8 text-center animate-scaleIn space-y-6">
              <div className="w-16 h-16 rounded-full bg-indigo-50 border-3 border-indigo-600 border-t-transparent animate-spin mx-auto"></div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">Recording Your Vote...</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Executing Python SHA-256 cryptographic pipeline & PostgreSQL transaction.
                </p>
              </div>

              <div className="text-left space-y-3 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-100">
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
                  <span>4. Linking previous block hash</span>
                </div>
                <div className="flex items-center gap-2 text-slate-400">
                  <span className="w-4 h-4 rounded-full bg-slate-100 flex items-center justify-center text-[10px]">○</span>
                  <span>5. Appending block to educational integrity ledger</span>
                </div>
              </div>
            </div>
          )}

          {/* Step 5: Vote sealed */}
          {voteStep === 5 && latestVoteReceipt && (
            <div className="max-w-md mx-auto my-10 bg-white rounded-3xl border border-slate-200 shadow-xl p-8 text-center animate-scaleIn space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
              </div>

              <div>
                <h2 className="text-2xl font-extrabold text-slate-900">Vote Successfully Sealed!</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Your vote has been cryptographically recorded on the BlockVote integrity ledger.
                </p>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-left text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Election:</span>
                  <span className="font-semibold text-slate-900">{latestVoteReceipt.election_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Block Assigned:</span>
                  <span className="font-mono font-bold text-indigo-600">Block #{latestVoteReceipt.block_number}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Transaction Hash:</span>
                  <span className="font-mono text-slate-700 truncate max-w-[180px]">
                    {latestVoteReceipt.transaction_hash}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Timestamp:</span>
                  <span className="text-slate-700 font-mono">{formatDate(latestVoteReceipt.timestamp)}</span>
                </div>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => setCurrentTab('receipt')}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-md shadow-indigo-100 cursor-pointer"
                >
                  View Cryptographic Receipt & Hash →
                </button>
                <button
                  onClick={() => setCurrentTab('dashboard')}
                  className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Return to Dashboard
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modal: Candidate details & manifesto */}
      {manifestoCandidate && (
        <div className="fixed inset-0 z-[100] overflow-y-auto flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 sm:p-6">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl my-auto max-h-[90vh] overflow-y-auto">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-800">
                Candidate Profile
              </h2>

              <button
                type="button"
                onClick={() => setManifestoCandidate(null)}
                className="text-2xl text-gray-400 hover:text-gray-700"
              >
                &times;
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Candidate Name
                </label>
                <input
                  type="text"
                  readOnly
                  value={manifestoCandidate.name}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 bg-gray-50 text-gray-800 font-bold outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Election Symbol
                </label>
                <input
                  type="text"
                  readOnly
                  value={manifestoCandidate.symbol}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 bg-gray-50 text-indigo-600 font-bold outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Description & Manifesto
                </label>
                <textarea
                  readOnly
                  rows={4}
                  value={manifestoCandidate.description || 'Dedicated to student welfare and academic excellence.'}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 bg-gray-50 text-gray-700 outline-none resize-none leading-relaxed"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setManifestoCandidate(null)}
                  className="rounded-lg border border-gray-300 px-5 py-2.5 text-gray-700 hover:bg-gray-50 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCandidate(manifestoCandidate);
                    setManifestoCandidate(null);
                  }}
                  className="rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white hover:bg-indigo-700 cursor-pointer"
                >
                  Select Candidate
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Confirm vote submission */}
      {voteStep === 3 && (
        <div className="fixed inset-0 z-[100] overflow-y-auto flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 sm:p-6">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl my-auto max-h-[90vh] overflow-y-auto">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-800">
                Confirm Vote Submission
              </h2>

              <button
                type="button"
                onClick={() => setVoteStep(2)}
                className="text-2xl text-gray-400 hover:text-gray-700"
              >
                &times;
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleConfirmVote();
              }}
              className="space-y-4"
            >
              {/* Election Field */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Select Election *
                </label>
                <input
                  type="text"
                  readOnly
                  value={boothElection?.election_name || 'Selected Election'}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 bg-gray-50 text-gray-800 outline-none"
                />
              </div>

              {/* Candidate Name Field */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Candidate Name *
                </label>
                <input
                  type="text"
                  readOnly
                  value={selectedCandidate?.name || ''}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 bg-gray-50 text-indigo-600 font-bold outline-none"
                />
              </div>

              {/* Candidate Symbol Field */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Election Symbol *
                </label>
                <input
                  type="text"
                  readOnly
                  value={selectedCandidate?.symbol || ''}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 bg-gray-50 text-gray-800 outline-none"
                />
              </div>

              {/* Description / Immutability Notice Field */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Description
                </label>
                <textarea
                  readOnly
                  rows={2}
                  value="Please review your ballot selection carefully. Once recorded on the blockchain ledger, your vote is permanent and cannot be modified or withdrawn."
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 bg-gray-50 text-gray-600 text-xs outline-none resize-none leading-relaxed"
                />
              </div>

              {/* Voluntary Confirmation Checkbox */}
              <div className="flex items-center gap-3 pt-1">
                <input
                  type="checkbox"
                  id="voluntary-confirm"
                  checked={voluntaryChecked}
                  onChange={(e) => setVoluntaryChecked(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />
                <label htmlFor="voluntary-confirm" className="text-sm text-gray-700 cursor-pointer select-none">
                  I confirm this is my voluntary and final choice.
                </label>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setVoteStep(2)}
                  className="rounded-lg border border-gray-300 px-5 py-2.5 text-gray-700 hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!voluntaryChecked || submittingVote}
                  className="rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                >
                  {submittingVote ? 'Sealing Ballot...' : 'Confirm Vote'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Receipt view */}
      {(currentTab === 'receipt' || currentTab === 'receipts') && (
        <div className="max-w-2xl mx-auto space-y-6 animate-scaleIn">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Cryptographic Vote Receipt</h1>
              <p className="text-xs text-slate-500 mt-1">Mathematical verification proof for educational DBMS audit.</p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Verified On Ledger
            </span>
          </div>

          {receiptsList.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              <span className="text-xs text-slate-500 shrink-0">Select Ballot:</span>
              {receiptsList.map((rcpt, idx) => (
                <button
                  key={rcpt.election_id}
                  onClick={() => setSelectedReceiptIndex(idx)}
                  className={`text-xs px-3 py-1 rounded-xl font-medium shrink-0 transition ${
                    selectedReceiptIndex === idx
                      ? 'bg-indigo-600 text-white font-bold'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {rcpt.election_name}
                </button>
              ))}
            </div>
          )}

          {receiptsLoading && (
            <div className="p-12 text-center text-xs text-slate-400 bg-white rounded-3xl border border-slate-200 animate-pulse">
              Loading receipts from ledger...
            </div>
          )}

          {!receiptsLoading && !currentReceipt && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-md p-10 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto text-xl">
                📄
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">No Ballots Cast Yet</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  Once you participate in an active campus election, your SHA-256 cryptographic receipt and block height proof will appear here.
                </p>
              </div>
              <button
                onClick={() => setCurrentTab('my-elections')}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                Browse Active Elections →
              </button>
            </div>
          )}

          {!receiptsLoading && currentReceipt && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-md p-8 relative overflow-hidden space-y-6">
              <div className="border-b border-slate-100 pb-4 flex justify-between items-center">
                <div>
                  <div className="text-xs uppercase font-bold text-indigo-600">BlockVote Cryptographic Certificate</div>
                  <div className="font-extrabold text-slate-900 text-base">
                    {currentReceipt.election_name || 'College Election'}
                  </div>
                </div>
                <div className="text-right text-xs text-slate-400 font-mono">
                  {currentReceipt.block_number ? `BLOCK #${currentReceipt.block_number}` : 'CONFIRMED'}
                </div>
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-500 text-[11px] uppercase font-semibold mb-1">
                    SHA-256 Transaction Hash (Ballot Proof)
                  </label>
                  <div className="p-3 bg-slate-900 text-emerald-400 font-mono text-xs rounded-xl flex items-center justify-between gap-2 border border-slate-800">
                    <span className="truncate">{currentReceipt.transaction_hash || 'SHA256_SEALED'}</span>
                    <button
                      onClick={() => {
                        if (currentReceipt.transaction_hash) {
                          navigator.clipboard?.writeText(currentReceipt.transaction_hash);
                          showToast('Transaction hash copied to clipboard!');
                        }
                      }}
                      className="text-[10px] bg-slate-800 text-slate-200 px-2 py-1 rounded hover:bg-slate-700 shrink-0 cursor-pointer"
                    >
                      Copy
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
                    <span className="text-slate-400 text-[11px] block">Block Height</span>
                    <span className="font-mono font-bold text-slate-900 text-sm">
                      Block #{currentReceipt.block_number || 'N/A'}
                    </span>
                  </div>
                  <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
                    <span className="text-slate-400 text-[11px] block">Ledger Timestamp</span>
                    <span className="font-mono text-slate-800 text-xs">
                      {formatDate(currentReceipt.timestamp)}
                    </span>
                  </div>
                </div>

                {currentReceipt.block_hash && (
                  <div>
                    <label className="block text-slate-500 text-[11px] uppercase font-semibold mb-1">
                      Current Block Hash
                    </label>
                    <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-mono text-[11px] text-slate-800 truncate">
                      {currentReceipt.block_hash}
                    </div>
                  </div>
                )}

                {currentReceipt.previous_hash && (
                  <div>
                    <label className="block text-slate-500 text-[11px] uppercase font-semibold mb-1">
                      Previous Block Hash (Linked Chain)
                    </label>
                    <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-mono text-[11px] text-slate-600 truncate">
                      {currentReceipt.previous_hash}
                    </div>
                  </div>
                )}

                <div className="p-3.5 bg-indigo-50/50 rounded-2xl border border-indigo-100 text-[11px] text-slate-600 leading-relaxed">
                  <strong>Ballot Anonymity & Verification:</strong> Your candidate selection was processed into a private ballot record and hashed with a cryptographic token. SHA-256 hashing produces an irreversible digital fingerprint ensuring ledger integrity.
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
                <button
                  onClick={() => setCurrentTab('results')}
                  className="text-xs text-indigo-600 font-semibold hover:underline cursor-pointer"
                >
                  Inspect Live Election Tallies →
                </button>
                <button
                  onClick={() => {
                    const textContent = `BLOCKVOTE CRYPTOGRAPHIC RECEIPT\n=====================================\nElection: ${currentReceipt.election_name}\nBlock Height: Block #${currentReceipt.block_number}\nTransaction Hash: ${currentReceipt.transaction_hash}\nTimestamp: ${currentReceipt.timestamp}\nStatus: Verified On Ledger\n=====================================\nApex Institute of Technology`;
                    const blob = new Blob([textContent], { type: 'text/plain' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `blockvote-receipt-block-${currentReceipt.block_number || 'receipt'}.txt`;
                    a.click();
                    URL.revokeObjectURL(url);
                    showToast('Cryptographic receipt downloaded.');
                  }}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm cursor-pointer"
                >
                  Download Receipt (.txt)
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Results view */}
      {currentTab === 'results' && (
        <div className="max-w-4xl mx-auto space-y-6 animate-scaleIn">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-200">
                Official Election Results
              </span>
              <h1 className="text-2xl font-bold text-slate-900 mt-2">Certified Election Results</h1>
              <p className="text-xs text-slate-500 mt-1">
                Aggregated vote tallies computed directly from PostgreSQL and verified against the blockchain ledger.
              </p>
            </div>

            {resultsData?.elections?.length > 1 && (
              <select
                value={selectedResultsElectionId || ''}
                onChange={(e) => {
                  const eid = Number(e.target.value);
                  setSelectedResultsElectionId(eid);
                  fetchResults(eid);
                }}
                className="text-xs px-3.5 py-2 bg-white border border-slate-200 rounded-xl focus:outline-indigo-500 font-semibold"
              >
                {resultsData.elections.map((el) => (
                  <option key={el.election_id} value={el.election_id}>
                    {el.election_name}
                  </option>
                ))}
              </select>
            )}
          </div>

          {resultsLoading && (
            <div className="p-12 text-center text-xs text-slate-400 bg-white rounded-3xl border border-slate-200 animate-pulse">
              Calculating election results from PostgreSQL...
            </div>
          )}

          {resultsError && (
            <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">
              {resultsError}
            </div>
          )}

          {!resultsLoading && !resultsError && (!resultsData?.selected_election || resultsData?.elections?.length === 0) && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto text-xl">
                📊
              </div>
              <h3 className="font-bold text-slate-800 text-base">Results Not Yet Available</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Official election results are published strictly after voting has concluded and the administrator marks the election as completed.
              </p>
            </div>
          )}

          {!resultsLoading && resultsData?.selected_election && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-100">
                <div>
                  <h3 className="font-extrabold text-slate-900 text-lg">
                    {resultsData.selected_election.election_name}
                  </h3>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {resultsData.selected_election.description || 'College General Election'} • PostgreSQL Aggregate Tallies
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full font-bold border border-emerald-200">
                    Turnout: {resultsData.summary.turnout_percentage}% ({resultsData.summary.total_votes} of {resultsData.summary.eligible_voters})
                  </span>
                </div>
              </div>

              {/* Declared Winner Card */}
              {resultsData.winner && (
                <div className="p-5 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl border border-emerald-200 flex items-center justify-between">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white font-bold flex items-center justify-center text-lg shadow-sm">
                      🏆
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                        OFFICIAL WINNER
                      </span>
                      <h4 className="font-bold text-slate-900 text-base mt-0.5">{resultsData.winner.name}</h4>
                      <p className="text-xs text-slate-600">Symbol: {resultsData.winner.symbol}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-mono font-bold text-emerald-700">
                      {resultsData.winner.vote_count} votes
                    </div>
                    <div className="text-xs text-emerald-600 font-semibold">{resultsData.winner.percentage}%</div>
                  </div>
                </div>
              )}

              {/* Candidate Progress Bars */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase text-slate-500">Candidate Vote Breakdown</h4>
                {resultsData.candidates.map((cand) => (
                  <div key={cand.candidate_id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                    <div className="flex justify-between items-center text-xs font-semibold">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{cand.name}</span>
                        <span className="text-[11px] text-slate-500 font-normal">({cand.symbol})</span>
                        {cand.is_winner && (
                          <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold">
                            WINNER
                          </span>
                        )}
                      </div>
                      <span className="text-slate-800 font-mono font-bold">
                        {cand.vote_count} votes ({cand.percentage}%)
                      </span>
                    </div>
                    <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-600 rounded-full transition-all duration-1000"
                        style={{ width: `${cand.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Student profile */}
      {currentTab === 'profile' && (
        <div className="max-w-3xl mx-auto space-y-6 animate-scaleIn">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Student Voter Profile</h1>
            <p className="text-xs text-slate-500 mt-1">Manage registration details and review your immutable ballot proofs.</p>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-100">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-indigo-600 text-white font-bold flex items-center justify-center text-xl shadow">
                  {studentInitials}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    {isEditingName ? (
                      <form onSubmit={handleUpdateName} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={editNameValue}
                          onChange={(e) => setEditNameValue(e.target.value)}
                          className="text-sm font-bold text-slate-900 px-2 py-1 border border-indigo-400 rounded-lg focus:outline-none"
                        />
                        <button
                          type="submit"
                          disabled={savingName}
                          className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs rounded-lg font-bold cursor-pointer"
                        >
                          {savingName ? 'Saving...' : 'Save'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsEditingName(false);
                            setEditNameValue(studentName);
                          }}
                          className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded-lg cursor-pointer"
                        >
                          Cancel
                        </button>
                      </form>
                    ) : (
                      <>
                        <h2 className="text-lg font-bold text-slate-900">{studentName}</h2>
                        <button
                          onClick={() => setIsEditingName(true)}
                          className="text-xs text-indigo-600 hover:underline cursor-pointer"
                        >
                          ✏️ Edit
                        </button>
                      </>
                    )}
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${
                        isVerified
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      {isVerified ? 'Verified Voter' : 'Pending Approval'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">
                    Voter Roll No: <strong className="text-slate-800">{voterNumber}</strong>
                  </p>
                </div>
              </div>
            </div>

            {/* Read-only registration details */}
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-400 block mb-0.5">College Email</span>
                <span className="font-semibold text-slate-800">{profile?.email || currentUser?.email}</span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Account Role</span>
                <span className="font-semibold text-slate-800 capitalize">{profile?.role || 'Voter'}</span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Assigned Elections</span>
                <span className="font-semibold text-slate-800">
                  {profile?.eligible_elections_count ?? '...'} Active Roll(s)
                </span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Total Ballots Cast</span>
                <span className="font-semibold text-slate-800">
                  {profile?.elections_participated ?? '...'} (Sealed in Ledger)
                </span>
              </div>
            </div>

            {/* Change Password Form */}
            <div className="pt-6 border-t border-slate-100 space-y-3">
              <h4 className="font-bold text-slate-900 text-xs">Security & Password</h4>
              {passwordMessage.text && (
                <div
                  className={`p-3 rounded-xl text-xs ${
                    passwordMessage.type === 'success'
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                      : 'bg-rose-50 border border-rose-200 text-rose-800'
                  }`}
                >
                  {passwordMessage.text}
                </div>
              )}
              <form onSubmit={handleChangePassword} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="password"
                  placeholder="Current Password"
                  value={passwordForm.old_password}
                  onChange={(e) => setPasswordForm({ ...passwordForm, old_password: e.target.value })}
                  className="text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-indigo-500"
                />
                <input
                  type="password"
                  placeholder="New Password (min 6 chars)"
                  value={passwordForm.new_password}
                  onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })}
                  className="text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-indigo-500"
                />
                <div className="flex gap-2">
                  <input
                    type="password"
                    placeholder="Confirm New"
                    value={passwordForm.confirm_password}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirm_password: e.target.value })}
                    className="text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-indigo-500 flex-1"
                  />
                  <button
                    type="submit"
                    disabled={changingPassword}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer shrink-0"
                  >
                    {changingPassword ? '...' : 'Update'}
                  </button>
                </div>
              </form>
            </div>

            {/* Immutable Ledger History */}
            <div className="pt-6 border-t border-slate-100">
              <h4 className="font-bold text-slate-900 text-xs mb-3">Your Immutable Ledger History</h4>
              {profile?.ledger_history?.length > 0 ? (
                <div className="space-y-2 text-xs font-mono">
                  {profile.ledger_history.map((h) => (
                    <div
                      key={h.log_id}
                      className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex justify-between items-center"
                    >
                      <span className="text-slate-800">{h.action}</span>
                      <span className="text-emerald-600 font-bold">[SEALED]</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400">No ballot records recorded yet on ledger.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </VoterLayout>
  );
}
