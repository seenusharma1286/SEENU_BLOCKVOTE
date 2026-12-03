import React, { useState, useEffect } from 'react';
import AdminLayout from '../components/AdminLayout';

export default function AdminPortal({
  onNavigate,
  mockData,
  onLogout,
  showToast,
  isLoggedIn = false,
  onAdminLogin,
  initialView = 'dashboard',
  currentUser,
  accessToken
}) {
  // Voter records state
  const [voterList, setVoterList] = useState([]);
  const [voterLoading, setVoterLoading] = useState(false);
  const [voterError, setVoterError] = useState('');
  const [updatingVoterId, setUpdatingVoterId] = useState(null);
  const [batchApproving, setBatchApproving] = useState(false);
  const [voterSearch, setVoterSearch] = useState('');
  const [voterFilter, setVoterFilter] = useState('all');

  // Fetch voters
  const fetchVoters = async () => {
    if (!accessToken) return;

    setVoterLoading(true);
    setVoterError('');

    try {
      const response = await fetch('http://127.0.0.1:8000/admin/voters', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Failed to fetch voters.');
      }

      setVoterList(data.voters || []);
    } catch (error) {
      setVoterError(error.message);
    } finally {
      setVoterLoading(false);
    }
  };

  // Fetch elections from API
  const fetchElections = async () => {
    if (!accessToken) return;

    setElectionLoading(true);
    setElectionError('');

    try {
      const response = await fetch('http://127.0.0.1:8000/admin/elections', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Failed to fetch elections.');
      }

      setElectionList(data.elections || []);
    } catch (error) {
      setElectionError(error.message);
    } finally {
      setElectionLoading(false);
    }
  };

  // Fetch candidates from API
  const fetchCandidates = async () => {
    try {
      setCandidateLoading(true);
      setCandidateError('');

      const response = await fetch('http://127.0.0.1:8000/admin/candidates', {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch candidates.');
      }

      const data = await response.json();
      setCandidateList(data);
    } catch (error) {
      console.error('Fetch candidates error:', error);
      setCandidateError(error.message);
    } finally {
      setCandidateLoading(false);
    }
  };

  // Update single voter verification status
  const updateVoterStatus = async (voterId, verificationStatus) => {
    setUpdatingVoterId(voterId);

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/admin/voters/${voterId}/verification`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            verification_status: verificationStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to update voter.');
      }

      setVoterList((previousList) =>
        previousList.map((voter) =>
          voter.voter_id === voterId
            ? { ...voter, ...data.voter }
            : voter
        )
      );

      showToast?.(data.message, 'success');
    } catch (error) {
      showToast?.(error.message, 'error');
    } finally {
      setUpdatingVoterId(null);
    }
  };

  // Batch approve pending voters
  const handleBatchApprove = async () => {
    const pendingVoters = voterList.filter(
      (voter) => voter.verification_status === 'pending'
    );

    if (!pendingVoters.length) {
      showToast?.('No pending voters to approve.', 'error');
      return;
    }

    setBatchApproving(true);

    let successCount = 0;
    let failedCount = 0;

    try {
      for (const voter of pendingVoters) {
        try {
          const response = await fetch(
            `http://127.0.0.1:8000/admin/voters/${voter.voter_id}/verification`,
            {
              method: 'PATCH',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${accessToken}`,
              },
              body: JSON.stringify({
                verification_status: 'verified',
              }),
            }
          );

          if (!response.ok) {
            failedCount++;
            continue;
          }

          successCount++;
        } catch {
          failedCount++;
        }
      }

      await fetchVoters();

      showToast?.(
        `${successCount} approved, ${failedCount} failed.`,
        failedCount ? 'error' : 'success'
      );
    } finally {
      setBatchApproving(false);
    }
  };

  // Auth and portal state
  const [adminEmail, setAdminEmail] = useState('');
  const [adminKey, setAdminKey] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginError, setLoginError] = useState('');
  
  // Admin dashboard navigation state
  const [currentTab, setCurrentTab] = useState(initialView);
  
  // Dashboard statistics from PostgreSQL
  const [dashboardStats, setDashboardStats] = useState({
    total_voters: 0,
    total_elections: 0,
    total_candidates: 0,
    total_votes: 0,
  });

  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState('');

  // Fetch dashboard statistics
  useEffect(() => {
    if (!isLoggedIn || !accessToken) return;

    const fetchDashboardStats = async () => {
      try {
        setStatsLoading(true);
        setStatsError('');

        const response = await fetch(
          'http://127.0.0.1:8000/admin/dashboard/stats',
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.detail || 'Failed to load dashboard statistics.');
        }

        setDashboardStats(data.stats);
      } catch (error) {
        setStatsError(error.message);
      } finally {
        setStatsLoading(false);
      }
    };

    fetchDashboardStats();
  }, [isLoggedIn, accessToken]);

  // Load elections and candidates on tab change
  useEffect(() => {
    if (currentTab === 'elections' || currentTab === 'candidates') {
      fetchElections();
    }

    if (currentTab === 'candidates') {
      fetchCandidates();
    }
  }, [currentTab]);

  // Election form and modal state
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [elecTitle, setElecTitle] = useState('');
  const [elecDesc, setElecDesc] = useState('');
  const [elecStart, setElecStart] = useState('');
  const [elecEnd, setElecEnd] = useState('');
  const [elecStatus, setElecStatus] = useState('draft');

  const [electionList, setElectionList] = useState([]);
  const [electionLoading, setElectionLoading] = useState(false);
  const [electionError, setElectionError] = useState('');
  const [editingElectionId, setEditingElectionId] = useState(null);
  const [savingElection, setSavingElection] = useState(false);

  // Candidate form and modal state
  const [candidateList, setCandidateList] = useState([]);
  const [candidateLoading, setCandidateLoading] = useState(false);
  const [candidateError, setCandidateError] = useState('');

  const [showCandidateModal, setShowCandidateModal] = useState(false);
  const [editingCandidateId, setEditingCandidateId] = useState(null);
  const [savingCandidate, setSavingCandidate] = useState(false);

  const [candidateName, setCandidateName] = useState('');
  const [candidateSymbol, setCandidateSymbol] = useState('');
  const [candidateDescription, setCandidateDescription] = useState('');
  const [candidateElectionId, setCandidateElectionId] = useState('');

  // Fetch voters when viewing dashboard or voters tab
  useEffect(() => {
    if (
      isLoggedIn &&
      accessToken &&
      (currentTab === 'dashboard' || currentTab === 'voters')
    ) {
      fetchVoters();
    }
  }, [isLoggedIn, accessToken, currentTab]);

  // Eligibility matrix state
  const [selectedEligibilityElection, setSelectedEligibilityElection] = useState('');
  const [eligibilityData, setEligibilityData] = useState(null);
  const [eligibilityLoading, setEligibilityLoading] = useState(false);
  const [eligibilityError, setEligibilityError] = useState('');
  const [eligibilitySearch, setEligibilitySearch] = useState('');
  const [eligibilityFilter, setEligibilityFilter] = useState('all');
  const [updatingEligibilityId, setUpdatingEligibilityId] = useState(null);
  const [batchAssigningEligibility, setBatchAssigningEligibility] = useState(false);

  const fetchEligibility = async (electionId) => {
    if (!accessToken || !electionId) return;

    setEligibilityLoading(true);
    setEligibilityError('');

    try {
      const response = await fetch(`http://127.0.0.1:8000/admin/elections/${electionId}/eligibility`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Failed to fetch election eligibility.');
      }

      setEligibilityData(data);
    } catch (error) {
      setEligibilityError(error.message);
    } finally {
      setEligibilityLoading(false);
    }
  };

  const assignEligibility = async (voterId, status = 'eligible') => {
    if (!selectedEligibilityElection) return;
    setUpdatingEligibilityId(voterId);

    try {
      const response = await fetch(`http://127.0.0.1:8000/admin/elections/${selectedEligibilityElection}/eligibility`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ voter_id: voterId, status }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Failed to assign eligibility.');
      }

      showToast?.(data.message, 'success');
      await fetchEligibility(selectedEligibilityElection);
    } catch (error) {
      showToast?.(error.message, 'error');
    } finally {
      setUpdatingEligibilityId(null);
    }
  };

  const removeEligibility = async (voterId) => {
    if (!selectedEligibilityElection) return;
    setUpdatingEligibilityId(voterId);

    try {
      const response = await fetch(`http://127.0.0.1:8000/admin/elections/${selectedEligibilityElection}/eligibility/${voterId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Failed to remove eligibility.');
      }

      showToast?.(data.message, 'success');
      await fetchEligibility(selectedEligibilityElection);
    } catch (error) {
      showToast?.(error.message, 'error');
    } finally {
      setUpdatingEligibilityId(null);
    }
  };

  const handleBatchAssignVerified = async () => {
    if (!selectedEligibilityElection || !eligibilityData) return;

    const unassignedVerified = eligibilityData.voters.filter(
      (v) => v.verification_status === 'verified' && v.eligibility_status !== 'eligible' && v.eligibility_status !== 'voted'
    );

    if (unassignedVerified.length === 0) {
      showToast?.('All verified voters are already eligible or voted.', 'info');
      return;
    }

    const confirmed = window.confirm(
      `Assign eligibility to all ${unassignedVerified.length} verified voter(s) for this election?`
    );
    if (!confirmed) return;

    setBatchAssigningEligibility(true);

    try {
      const response = await fetch(`http://127.0.0.1:8000/admin/elections/${selectedEligibilityElection}/eligibility/batch`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          voter_ids: unassignedVerified.map((v) => v.voter_id),
          status: 'eligible',
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Batch assignment failed.');
      }

      showToast?.(data.message, 'success');
      await fetchEligibility(selectedEligibilityElection);
    } catch (error) {
      showToast?.(error.message, 'error');
    } finally {
      setBatchAssigningEligibility(false);
    }
  };

  useEffect(() => {
    if (currentTab === 'eligibility') {
      fetchElections();
    }
  }, [currentTab]);

  useEffect(() => {
    if (electionList.length > 0 && !selectedEligibilityElection) {
      setSelectedEligibilityElection(String(electionList[0].election_id));
    }
  }, [electionList]);

  useEffect(() => {
    if (selectedEligibilityElection && currentTab === 'eligibility') {
      fetchEligibility(selectedEligibilityElection);
    }
  }, [selectedEligibilityElection, currentTab]);

  // Live vote monitoring state
  const [monitoringData, setMonitoringData] = useState(null);
  const [monitoringLoading, setMonitoringLoading] = useState(false);
  const [monitoringError, setMonitoringError] = useState('');
  const [monitoringElectionFilter, setMonitoringElectionFilter] = useState('all');
  const [monitoringSearch, setMonitoringSearch] = useState('');

  const fetchVoteMonitoring = async () => {
    if (!accessToken) return;

    setMonitoringLoading(true);
    setMonitoringError('');

    try {
      let url = 'http://127.0.0.1:8000/admin/vote-monitoring';
      const params = new URLSearchParams();
      if (monitoringElectionFilter && monitoringElectionFilter !== 'all') {
        params.append('election_id', monitoringElectionFilter);
      }
      if (monitoringSearch.trim()) {
        params.append('search', monitoringSearch.trim());
      }
      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Failed to fetch vote monitoring feed.');
      }

      setMonitoringData(data);
    } catch (error) {
      setMonitoringError(error.message);
    } finally {
      setMonitoringLoading(false);
    }
  };

  useEffect(() => {
    if (currentTab === 'monitoring') {
      fetchElections();
      fetchVoteMonitoring();
    }
  }, [currentTab, monitoringElectionFilter]);

  // Blockchain ledger state
  const [ledgerData, setLedgerData] = useState(null);
  const [ledgerLoading, setLedgerLoading] = useState(false);
  const [ledgerError, setLedgerError] = useState('');
  const [ledgerSearch, setLedgerSearch] = useState('');
  const [ledgerSortOrder, setLedgerSortOrder] = useState('desc');
  const [selectedBlockModal, setSelectedBlockModal] = useState(null);

  const fetchLedger = async () => {
    if (!accessToken) return;

    setLedgerLoading(true);
    setLedgerError('');

    try {
      let url = `http://127.0.0.1:8000/admin/blockchain/blocks?order=${ledgerSortOrder}`;
      if (ledgerSearch.trim()) {
        url += `&search=${encodeURIComponent(ledgerSearch.trim())}`;
      }

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Failed to fetch blockchain ledger.');
      }

      setLedgerData(data);
    } catch (error) {
      setLedgerError(error.message);
    } finally {
      setLedgerLoading(false);
    }
  };

  useEffect(() => {
    if (currentTab === 'ledger') {
      fetchLedger();
    }
  }, [currentTab, ledgerSortOrder]);

  // Chain verification state
  const [verificationResult, setVerificationResult] = useState(null);
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState('');
  const [isTamperSimulated, setIsTamperSimulated] = useState(false);
  const [tamperLoading, setTamperLoading] = useState(false);

  const handleVerifyChain = async () => {
    if (!accessToken) return;

    setVerifying(true);
    setVerifyError('');

    try {
      const response = await fetch('http://127.0.0.1:8000/admin/blockchain/verify', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Failed to verify blockchain integrity.');
      }

      setVerificationResult(data.verification);
      if (data.verification.is_valid) {
        showToast?.('Blockchain integrity 100% verified with Python SHA-256!', 'success');
      } else {
        showToast?.('Integrity breach detected! Check verification report.', 'error');
      }
    } catch (error) {
      setVerifyError(error.message);
      showToast?.(error.message, 'error');
    } finally {
      setVerifying(false);
    }
  };

  const handleToggleTamper = async () => {
    if (!accessToken) return;

    const nextAction = isTamperSimulated ? 'restore' : 'tamper';
    setTamperLoading(true);

    try {
      const response = await fetch('http://127.0.0.1:8000/admin/blockchain/simulate-tamper', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ action: nextAction }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Tamper simulation failed.');
      }

      setIsTamperSimulated(nextAction === 'tamper');
      showToast?.(data.message, nextAction === 'tamper' ? 'error' : 'success');

      // Re-verify immediately to demonstrate live detection
      await handleVerifyChain();
    } catch (error) {
      showToast?.(error.message, 'error');
    } finally {
      setTamperLoading(false);
    }
  };

  useEffect(() => {
    if (currentTab === 'verification') {
      handleVerifyChain();
    }
  }, [currentTab]);

  // Aggregated results state
  const [resultsData, setResultsData] = useState(null);
  const [resultsLoading, setResultsLoading] = useState(false);
  const [resultsError, setResultsError] = useState('');
  const [selectedResultsElection, setSelectedResultsElection] = useState('');

  const fetchResults = async (electionId) => {
    if (!accessToken) return;

    setResultsLoading(true);
    setResultsError('');

    try {
      let url = 'http://127.0.0.1:8000/admin/results';
      if (electionId) {
        url += `?election_id=${electionId}`;
      }

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Failed to fetch aggregated results.');
      }

      setResultsData(data);
    } catch (error) {
      setResultsError(error.message);
    } finally {
      setResultsLoading(false);
    }
  };

  useEffect(() => {
    if (currentTab === 'analytics') {
      fetchElections();
      fetchResults(selectedResultsElection);
    }
  }, [currentTab, selectedResultsElection]);

  // Audit logs state
  const [auditData, setAuditData] = useState(null);
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditError, setAuditError] = useState('');
  const [auditSearch, setAuditSearch] = useState('');
  const [auditActionFilter, setAuditActionFilter] = useState('');
  const [auditUserFilter, setAuditUserFilter] = useState('');
  const [auditSortOrder, setAuditSortOrder] = useState('desc');

  const fetchAuditLogs = async () => {
    if (!accessToken) return;

    setAuditLoading(true);
    setAuditError('');

    try {
      const params = new URLSearchParams();
      if (auditSearch.trim()) params.append('search', auditSearch.trim());
      if (auditActionFilter) params.append('action', auditActionFilter);
      if (auditUserFilter) params.append('user_id', auditUserFilter);
      params.append('sort_order', auditSortOrder);

      const response = await fetch(`http://127.0.0.1:8000/admin/audit-logs?${params.toString()}`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Failed to fetch audit logs.');
      }

      setAuditData(data);
    } catch (error) {
      setAuditError(error.message);
    } finally {
      setAuditLoading(false);
    }
  };

  useEffect(() => {
    if (currentTab === 'audit') {
      fetchAuditLogs();
    }
  }, [currentTab, auditActionFilter, auditUserFilter, auditSortOrder]);

  // Admin authentication screen
  if (!isLoggedIn) {
    return (
      <div className="flex-1 flex items-center justify-center p-6 bg-slate-900 min-h-[calc(100vh-140px)]">
        <div className="w-full max-w-md bg-[#1E1B4B] rounded-3xl border border-indigo-800 shadow-2xl p-8 text-white animate-scaleIn space-y-6">
          <div className="text-center">
            <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white font-bold mx-auto flex items-center justify-center shadow-lg shadow-indigo-500/30 mb-3">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 004 11m0 0a8 8 0 0015.172 3.132" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold tracking-tight">Admin Console Login</h2>
            <p className="text-xs text-indigo-300 mt-1">Election Commission & Faculty Returning Officers</p>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();

              setIsSubmitting(true);
              setLoginError('');

              try {
                const response = await fetch('http://127.0.0.1:8000/admin/login', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({
                    email: adminEmail,
                    password: adminKey,
                  }),
                });

                const data = await response.json();

                if (!response.ok) {
                  throw new Error(data.detail || 'Admin login failed.');
                }

                if (data.user?.role !== 'admin' || !data.access_token) {
                  throw new Error('Invalid admin login response.');
                }

                // Send authenticated admin details to App.jsx
                onAdminLogin(data.user, data.access_token);

                showToast('Admin login successful! Welcome to the Admin Portal.');
              } catch (error) {
                setLoginError(error.message);
              } finally {
                setIsSubmitting(false);
              }
            }}
            className="space-y-4 text-xs"
          >
            <div>
              <label className="block font-semibold text-indigo-200 mb-1.5">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="Enter admin email"
                className="w-full px-3.5 py-2.5 rounded-xl border border-indigo-700 bg-indigo-950 text-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>

            <div>
              <label className="block font-semibold text-indigo-200 mb-1.5">
                Admin Password
              </label>
              <input
                type="password"
                required
                value={adminKey}
                onChange={(e) => setAdminKey(e.target.value)}
                placeholder="Enter admin password"
                className="w-full px-3.5 py-2.5 rounded-xl border border-indigo-700 bg-indigo-950 text-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>

            {loginError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300">
                {loginError}
              </div>
            )}

            <div className="p-3 bg-indigo-900/60 rounded-xl text-indigo-300 text-[11px] border border-indigo-800 leading-relaxed">
              🔒 Authorized administrative access only.
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-bold transition shadow-lg cursor-pointer text-xs"
            >
              {isSubmitting
                ? 'Authenticating...'
                : 'Authorize & Enter Admin Panel →'}
            </button>
          </form>

          <div className="text-center pt-2">
            <button
              onClick={() => onNavigate('home')}
              className="text-xs text-indigo-400 hover:text-indigo-200 font-medium"
            >
              ← Return to Public Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Format datetime for input fields
  const toDateTimeLocal = (value) => {
    if (!value) return '';

    const date = new Date(value);
    const offset = date.getTimezoneOffset();

    return new Date(date.getTime() - offset * 60000)
      .toISOString()
      .slice(0, 16);
  };

  // Election modal handlers
  const openCreateElection = () => {
    setEditingElectionId(null);
    setElecTitle('');
    setElecDesc('');
    setElecStart('');
    setElecEnd('');
    setElecStatus('draft');
    setShowCreateModal(true);
  };

  const openEditElection = (election) => {
    setEditingElectionId(election.election_id);
    setElecTitle(election.election_name || '');
    setElecDesc(election.description || '');
    setElecStart(toDateTimeLocal(election.start_date));
    setElecEnd(toDateTimeLocal(election.end_date));
    setElecStatus(election.status || 'draft');
    setShowCreateModal(true);
  };

  // Candidate modal handlers
  const openCreateCandidate = () => {
    setEditingCandidateId(null);
    setCandidateName('');
    setCandidateSymbol('');
    setCandidateDescription('');
    setCandidateElectionId('');
    setShowCandidateModal(true);
  };

  const openEditCandidate = (candidate) => {
    setEditingCandidateId(candidate.candidate_id);
    setCandidateName(candidate.name);
    setCandidateSymbol(candidate.symbol);
    setCandidateDescription(candidate.description || '');
    setCandidateElectionId(String(candidate.election_id));
    setShowCandidateModal(true);
  };

  // Save candidate
  const handleSaveCandidate = async (e) => {
    e.preventDefault();

    if (!candidateElectionId || !candidateName.trim() || !candidateSymbol.trim()) {
      showToast('Please fill all required fields.', 'error');
      return;
    }

    try {
      setSavingCandidate(true);

      const response = await fetch(
        editingCandidateId
          ? `http://127.0.0.1:8000/admin/candidates/${editingCandidateId}`
          : 'http://127.0.0.1:8000/admin/candidates',
        {
          method: editingCandidateId ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            election_id: Number(candidateElectionId),
            name: candidateName.trim(),
            symbol: candidateSymbol.trim(),
            description: candidateDescription.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to create candidate.');
      }

      showToast('Candidate added successfully!');
      setShowCandidateModal(false);

      await fetchCandidates();
    } catch (error) {
      console.error('Save candidate error:', error);
      showToast(error.message, 'error');
    } finally {
      setSavingCandidate(false);
    }
  };

  // Disqualify candidate
  const handleDisqualifyCandidate = async (candidateId, currentStatus) => {
    const isDisqualified = currentStatus === 'disqualified';
    const targetStatus = isDisqualified ? 'active' : 'disqualified';
    const actionText = isDisqualified ? 'reactivate' : 'disqualify';

    const confirmed = window.confirm(
      `Are you sure you want to ${actionText} this candidate?`
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/admin/candidates/${candidateId}/status`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            status: targetStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || `Failed to ${actionText} candidate.`);
      }

      // Optimistically update candidate in local state
      setCandidateList((prev) =>
        prev.map((c) =>
          c.candidate_id === candidateId
            ? { ...c, status: targetStatus }
            : c
        )
      );

      showToast?.(data.message || `Candidate ${targetStatus} successfully.`, 'success');
    } catch (error) {
      showToast?.(error.message, 'error');
    }
  };

  // Save election
  const handleSaveElection = async (event) => {
    event.preventDefault();

    if (!accessToken) {
      showToast?.('Admin session expired. Please log in again.', 'error');
      return;
    }

    if (new Date(elecEnd) <= new Date(elecStart)) {
      showToast?.('End date must be later than start date.', 'error');
      return;
    }

    const payload = {
      election_name: elecTitle.trim(),
      description: elecDesc.trim() || null,
      start_date: elecStart,
      end_date: elecEnd,
      status: elecStatus,
    };

    setSavingElection(true);

    try {
      const isEditing = editingElectionId !== null;

      const response = await fetch(
        isEditing
          ? `http://127.0.0.1:8000/admin/elections/${editingElectionId}`
          : 'http://127.0.0.1:8000/admin/elections',
        {
          method: isEditing ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to save election.');
      }

      setShowCreateModal(false);

      showToast?.(
        data.message || 'Election saved successfully.',
        'success'
      );

      await fetchElections();
    } catch (error) {
      showToast?.(error.message, 'error');
    } finally {
      setSavingElection(false);
    }
  };

  // Main admin portal layout
  return (
    <AdminLayout
      activeTab={currentTab}
      breadcrumb={
        currentTab === 'dashboard' ? 'Overview' :
        currentTab === 'elections' ? 'Manage Elections' :
        currentTab === 'candidates' ? 'Candidate Roster' :
        currentTab === 'voters' ? 'Verify Voters' :
        currentTab === 'eligibility' ? 'Eligibility Matrix' :
        currentTab === 'monitoring' ? 'Live Vote Monitoring' :
        currentTab === 'ledger' ? 'Blockchain Ledger' :
        currentTab === 'verification' ? 'Chain Verification & Tamper Test' :
        currentTab === 'analytics' ? 'Aggregated Results' : 'Audit Logs'
      }
      onNavigate={(destination) => {
        if (destination === 'f20') setCurrentTab('dashboard');
        else if (destination === 'f21') setCurrentTab('elections');
        else if (destination === 'f22') { setCurrentTab('elections'); setShowCreateModal(true); }
        else if (destination === 'f23') setCurrentTab('candidates');
        else if (destination === 'f24') setCurrentTab('voters');
        else if (destination === 'f25') setCurrentTab('eligibility');
        else if (destination === 'f26') setCurrentTab('monitoring');
        else if (destination === 'f27') setCurrentTab('ledger');
        else if (destination === 'f28') setCurrentTab('verification');
        else if (destination === 'f29') setCurrentTab('analytics');
        else if (destination === 'f30') setCurrentTab('audit');
        else if (destination === 'f19') onLogout();
        else onNavigate(destination);
      }}
    >
      {/* Dashboard overview */}
      {currentTab === 'dashboard' && (
        <div className="space-y-8 animate-scaleIn">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Admin Operations Dashboard</h1>
            <p className="text-xs text-slate-500 mt-1">Overview of registered voters, active ballots, and SHA-256 blockchain ledger status.</p>
          </div>

          {/* 5 KPI Cards: Dashboard Statistics from PostgreSQL */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {/* KPI Card: Total Voters */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div className="text-[11px] font-semibold text-slate-400 uppercase">
                Total Voters
              </div>
              <div className="text-2xl font-extrabold text-slate-900 mt-1">
                {statsLoading ? '...' : dashboardStats.total_voters.toLocaleString()}
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">
                Registered voters
              </div>
            </div>

            {/* KPI Card: Total Elections */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div className="text-[11px] font-semibold text-slate-400 uppercase">
                Total Elections
              </div>
              <div className="text-2xl font-extrabold text-indigo-600 mt-1">
                {statsLoading ? '...' : dashboardStats.total_elections.toLocaleString()}
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">
                Created elections
              </div>
            </div>

            {/* KPI Card: Total Candidates */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div className="text-[11px] font-semibold text-slate-400 uppercase">
                Candidates
              </div>
              <div className="text-2xl font-extrabold text-slate-900 mt-1">
                {statsLoading ? '...' : dashboardStats.total_candidates.toLocaleString()}
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">
                Registered candidates
              </div>
            </div>

            {/* KPI Card: Total Votes */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div className="text-[11px] font-semibold text-slate-400 uppercase">
                Votes In Database
              </div>
              <div className="text-2xl font-extrabold text-indigo-600 font-mono mt-1">
                {statsLoading ? '...' : dashboardStats.total_votes.toLocaleString()}
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">
                Recorded votes
              </div>
            </div>
          </div>

          {/* Dashboard API Error Alert */}
          {statsError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              Unable to load dashboard statistics: {statsError}
            </div>
          )}

          {/* Real-time Activity & Quick Actions Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Real-time Velocity Activity Chart */}
            <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-900 text-sm">Voting Velocity (Ballots per Hour)</h3>
                <span className="text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-mono">Live PostgreSQL Stream</span>
              </div>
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
                  onClick={() => setCurrentTab('monitoring')}
                  className="text-indigo-600 font-semibold hover:underline cursor-pointer"
                >
                  Monitor Votes Live →
                </button>
              </div>
            </div>

            {/* Quick Administrative Shortcuts */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
              <h3 className="font-bold text-slate-900 text-sm mb-1">Administrative Shortcuts</h3>
              <button
                onClick={() => {
                  setCurrentTab('elections');
                  openCreateElection();
                }}
                className="w-full p-3 text-left rounded-xl border border-slate-200 hover:border-indigo-400 transition bg-slate-50 flex items-center justify-between cursor-pointer"
              >
                <div>
                  <div className="font-bold text-xs text-slate-900">Create New Election</div>
                  <div className="text-[11px] text-slate-500">Configure schedule & seats</div>
                </div>
                <span className="text-indigo-600 font-bold">+</span>
              </button>
              
              <button
                onClick={() => setCurrentTab('voters')}
                className="w-full p-3 text-left rounded-xl border border-slate-200 hover:border-indigo-400 transition bg-slate-50 flex items-center justify-between cursor-pointer"
              >
                <div>
                  <div className="font-bold text-xs text-slate-900">
                    Approve Pending Voters
                  </div>
                  <div className="text-[11px] text-amber-600">
                    {voterLoading
                      ? 'Checking pending voters...'
                      : `${voterList.filter(
                          (voter) => voter.verification_status === 'pending'
                        ).length} students awaiting check`}
                  </div>
                </div>
                <span className="text-amber-600 font-bold">→</span>
              </button>

              <button
                onClick={() => setCurrentTab('verification')}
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

      {/* Manage elections */}
      {currentTab === 'elections' && (
        <div className="space-y-6 animate-scaleIn">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Manage Elections</h1>
              <p className="text-xs text-slate-500 mt-1">Configure campus voting ballots and lifecycle statuses.</p>
            </div>
            <button
              onClick={openCreateElection}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm cursor-pointer"
            >
              + Add Election
            </button>
          </div>

          {/* Elections Table */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            {electionLoading && (
              <p className="py-4 text-center text-gray-500">
                Loading elections...
              </p>
            )}

            {electionError && (
              <p className="py-4 text-center text-rose-600">
                {electionError}
              </p>
            )}

            {!electionLoading && !electionError && electionList.length === 0 && (
              <p className="py-4 text-center text-gray-500">
                No elections added yet.
              </p>
            )}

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
                {electionList.map((election) => (
                  <tr key={election.election_id}>
                    <td className="py-3.5 px-4 font-bold text-slate-900 flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px]">
                        {election.election_name?.slice(0, 2).toUpperCase()}
                      </span>
                      <div>
                        <div>{election.election_name}</div>
                        {election.description && (
                          <div className="text-[11px] text-slate-400 font-normal line-clamp-1">
                            {election.description}
                          </div>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-slate-600">
                      {new Date(election.start_date).toLocaleString()}
                    </td>

                    <td className="py-3.5 px-4 text-slate-600">
                      {new Date(election.end_date).toLocaleString()}
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          election.status === 'active'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : election.status === 'completed'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : election.status === 'cancelled'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {election.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-indigo-600 font-medium">
                      {election.candidate_count ?? 0} Contesting
                    </td>

                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => openEditElection(election)}
                        className="text-indigo-600 hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => {
                          setMonitoringElectionFilter(String(election.election_id));
                          setCurrentTab('monitoring');
                        }}
                        className="text-slate-500 hover:text-indigo-600 hover:underline cursor-pointer"
                      >
                        Monitor
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: Add / edit election */}
      {showCreateModal && (
        <div className="fixed inset-0 z-[100] overflow-y-auto flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 sm:p-6">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl my-auto max-h-[90vh] overflow-y-auto">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-800">
                {editingElectionId ? 'Edit Election' : 'Add New Election'}
              </h2>

              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-2xl text-gray-400 hover:text-gray-700"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSaveElection} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Election Title *
                </label>
                <input
                  type="text"
                  value={elecTitle}
                  onChange={(e) => setElecTitle(e.target.value)}
                  placeholder="Enter election title"
                  maxLength={150}
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Description
                </label>
                <textarea
                  value={elecDesc}
                  onChange={(e) => setElecDesc(e.target.value)}
                  placeholder="Enter election description"
                  rows={3}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Start Date & Time *
                </label>
                <input
                  type="datetime-local"
                  value={elecStart}
                  onChange={(e) => setElecStart(e.target.value)}
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  End Date & Time *
                </label>
                <input
                  type="datetime-local"
                  value={elecEnd}
                  onChange={(e) => setElecEnd(e.target.value)}
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Election Status *
                </label>
                <select
                  value={elecStatus}
                  onChange={(e) => setElecStatus(e.target.value)}
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
                >
                  <option value="draft">Draft</option>
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-lg border border-gray-300 px-5 py-2.5 text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingElection}
                  className="rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {savingElection
                    ? 'Saving...'
                    : editingElectionId
                    ? 'Update Election'
                    : 'Add Election'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add / edit candidate */}
      {showCandidateModal && (
        <div className="fixed inset-0 z-[100] overflow-y-auto flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 sm:p-6">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl my-auto max-h-[90vh] overflow-y-auto">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-800">
                {editingCandidateId ? 'Edit Candidate' : 'Add New Candidate'}
              </h2>

              <button
                type="button"
                onClick={() => setShowCandidateModal(false)}
                className="text-2xl text-gray-400 hover:text-gray-700"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSaveCandidate} className="space-y-4">
              {/* Election Selection Field */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Select Election *
                </label>
                <select
                  value={candidateElectionId}
                  onChange={(e) => setCandidateElectionId(e.target.value)}
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
                >
                  <option value="">Choose an election</option>
                  {electionList.map((election) => (
                    <option
                      key={election.election_id}
                      value={election.election_id}
                    >
                      {election.election_name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Candidate Name Input */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Candidate Name *
                </label>
                <input
                  type="text"
                  value={candidateName}
                  onChange={(e) => setCandidateName(e.target.value)}
                  placeholder="Enter candidate name"
                  maxLength={100}
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
                />
              </div>

              {/* Candidate Symbol Input */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Election Symbol *
                </label>
                <input
                  type="text"
                  value={candidateSymbol}
                  onChange={(e) => setCandidateSymbol(e.target.value)}
                  placeholder="Enter candidate symbol"
                  maxLength={100}
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
                />
              </div>

              {/* Candidate Description Input */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Description
                </label>
                <textarea
                  value={candidateDescription}
                  onChange={(e) => setCandidateDescription(e.target.value)}
                  placeholder="Enter candidate description"
                  rows={3}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
                />
              </div>

              {/* Candidate Modal Action Buttons */}
              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCandidateModal(false)}
                  className="rounded-lg border border-gray-300 px-5 py-2.5 text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingCandidate}
                  className="rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {savingCandidate
                    ? 'Saving...'
                    : editingCandidateId
                    ? 'Update Candidate'
                    : 'Add Candidate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manage candidates */}
      {currentTab === 'candidates' && (
        <div className="space-y-6 animate-scaleIn">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Manage Candidates</h1>
              <p className="text-xs text-slate-500 mt-1">Review nominated candidates, assigned symbols, and approval status.</p>
            </div>
            <button
              onClick={openCreateCandidate}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm cursor-pointer"
            >
              + Add Candidate
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            {candidateLoading && (
              <p className="py-4 text-center text-gray-500">
                Loading candidates...
              </p>
            )}

            {candidateError && (
              <p className="py-4 text-center text-rose-600">
                {candidateError}
              </p>
            )}

            {!candidateLoading && !candidateError && candidateList.length === 0 && (
              <p className="py-4 text-center text-gray-500">
                No candidates added yet.
              </p>
            )}

            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-3 px-4 font-semibold">Candidate</th>
                  <th className="py-3 px-4 font-semibold">Contesting Election</th>
                  <th className="py-3 px-4 font-semibold">Symbol</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {candidateList.map((cand) => {
                  const isDisqualified = cand.status === 'disqualified';

                  return (
                    <tr
                      key={cand.candidate_id}
                      className={isDisqualified ? 'bg-slate-50/60 opacity-80' : ''}
                    >
                      <td className="py-3.5 px-4 font-bold text-slate-900 flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px]">
                          {cand.initials || cand.name?.slice(0, 2).toUpperCase()}
                        </span>
                        {cand.name}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        {cand.election_name || 'Student Council 2026'}
                      </td>
                      <td className="py-3.5 px-4 text-indigo-600 font-medium">
                        {cand.symbol}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            isDisqualified
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          }`}
                        >
                          {isDisqualified ? 'Disqualified' : 'Approved'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-2">
                        <button
                          onClick={() => openEditCandidate(cand)}
                          className="text-indigo-600 hover:underline cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDisqualifyCandidate(cand.candidate_id, cand.status)}
                          className={`text-xs font-semibold cursor-pointer transition ${
                            isDisqualified
                              ? 'text-rose-600 font-bold hover:underline'
                              : 'text-slate-500 hover:text-rose-600'
                          }`}
                        >
                          {isDisqualified ? 'Disqualified' : 'Disqualify'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Verify voters */}
      {currentTab === 'voters' && (
        <div className="space-y-6 animate-scaleIn">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Verify Voters</h1>
              <p className="text-xs text-slate-500 mt-1">Cross-check student registration submissions against College Registrar records.</p>
            </div>
            <button
              onClick={handleBatchApprove}
              disabled={batchApproving || voterLoading}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-sm cursor-pointer"
            >
              {batchApproving ? 'Approving...' : '✓ Batch Approve Pending Records'}
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            {/* Search and Filters Toolbar */}
            <div className="p-4 flex flex-wrap gap-3 justify-between items-center">
              <input
                type="text"
                placeholder="Search name, email or voter number..."
                value={voterSearch}
                onChange={(e) => setVoterSearch(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-xl text-xs w-full sm:w-72"
              />

              <div className="flex gap-2">
                <select
                  value={voterFilter}
                  onChange={(e) => setVoterFilter(e.target.value)}
                  className="px-3 py-2 border border-slate-300 rounded-xl text-xs bg-white"
                >
                  <option value="all">All Voters</option>
                  <option value="pending">Pending</option>
                  <option value="verified">Verified</option>
                  <option value="rejected">Rejected</option>
                </select>

                <button
                  onClick={fetchVoters}
                  disabled={voterLoading}
                  className="px-3 py-2 bg-indigo-50 text-indigo-700 rounded-xl text-xs font-semibold disabled:opacity-50"
                >
                  {voterLoading ? 'Loading...' : '↻ Refresh'}
                </button>
              </div>
            </div>

            {/* Voter Verification Error Alert */}
            {voterError && (
              <div className="mx-4 mb-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {voterError}
              </div>
            )}

            {/* Voter Verification Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-y border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-3 px-4">Student Name</th>
                    <th className="py-3 px-4">Voter Number</th>
                    <th className="py-3 px-4">Institutional Email</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {voterLoading ? (
                    <tr>
                      <td colSpan="5" className="py-10 text-center text-slate-500">
                        Loading registered voters...
                      </td>
                    </tr>
                  ) : voterList
                    .filter((voter) => {
                      const search = voterSearch.toLowerCase();
                      const matchesSearch =
                        voter.name?.toLowerCase().includes(search) ||
                        voter.email?.toLowerCase().includes(search) ||
                        voter.voter_number?.toLowerCase().includes(search);

                      const matchesFilter =
                        voterFilter === 'all' ||
                        voter.verification_status === voterFilter;

                      return matchesSearch && matchesFilter;
                    }).length === 0 ? (
                    <tr>
                      <td colSpan="5" className="py-10 text-center text-slate-400">
                        No registered voters found.
                      </td>
                    </tr>
                  ) : (
                    voterList
                      .filter((voter) => {
                        const search = voterSearch.toLowerCase();
                        const matchesSearch =
                          voter.name?.toLowerCase().includes(search) ||
                          voter.email?.toLowerCase().includes(search) ||
                          voter.voter_number?.toLowerCase().includes(search);

                        const matchesFilter =
                          voterFilter === 'all' ||
                          voter.verification_status === voterFilter;

                        return matchesSearch && matchesFilter;
                      })
                      .map((voter) => (
                        <tr key={voter.voter_id}>
                          <td className="py-3.5 px-4 font-bold text-slate-900">
                            {voter.name}
                          </td>

                          <td className="py-3.5 px-4 font-mono text-slate-700">
                            {voter.voter_number}
                          </td>

                          <td className="py-3.5 px-4 text-slate-600">
                            {voter.email}
                          </td>

                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2 py-1 rounded-full text-[10px] font-semibold ${
                                voter.verification_status === 'verified'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : voter.verification_status === 'rejected'
                                  ? 'bg-rose-50 text-rose-700'
                                  : 'bg-amber-50 text-amber-700'
                              }`}
                            >
                              {voter.verification_status}
                            </span>
                          </td>

                          <td className="py-3.5 px-4 text-right">
                            {voter.verification_status === 'pending' ? (
                              <div className="flex justify-end gap-2">
                                <button
                                  onClick={() => updateVoterStatus(voter.voter_id, 'verified')}
                                  disabled={updatingVoterId === voter.voter_id || batchApproving}
                                  className="px-2.5 py-1 bg-emerald-600 text-white rounded-lg disabled:opacity-50"
                                >
                                  Approve
                                </button>

                                <button
                                  onClick={() => updateVoterStatus(voter.voter_id, 'rejected')}
                                  disabled={updatingVoterId === voter.voter_id || batchApproving}
                                  className="px-2.5 py-1 bg-rose-50 text-rose-700 rounded-lg disabled:opacity-50"
                                >
                                  Reject
                                </button>
                              </div>
                            ) : (
                              <span className="text-slate-400 text-[11px]">
                                No action required
                              </span>
                            )}
                          </td>
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Manage eligibility matrix */}
      {currentTab === 'eligibility' && (
        <div className="space-y-6 animate-scaleIn">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Manage Election Eligibility</h1>
              <p className="text-xs text-slate-500 mt-1">
                Control which verified voters are eligible to participate in specific elections using the <code className="bg-slate-100 px-1 py-0.5 rounded text-indigo-600 font-mono">election_voters</code> junction table.
              </p>
            </div>

            {/* Election Selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-700">Election:</span>
              <select
                value={selectedEligibilityElection}
                onChange={(e) => setSelectedEligibilityElection(e.target.value)}
                className="text-xs px-3.5 py-2 rounded-xl border border-slate-300 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
              >
                {electionList.length === 0 ? (
                  <option value="">No elections available</option>
                ) : (
                  electionList.map((elec) => (
                    <option key={elec.election_id} value={elec.election_id}>
                      {elec.election_name} ({elec.status})
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          {/* Eligibility KPI Summary Cards */}
          {eligibilityData?.summary && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                <div className="text-[10px] font-semibold text-slate-400 uppercase">Total Voters</div>
                <div className="text-xl font-extrabold text-slate-900 mt-1">
                  {eligibilityData.summary.total_voters}
                </div>
                <div className="text-[10px] text-slate-500">Registered on portal</div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                <div className="text-[10px] font-semibold text-slate-400 uppercase">Verified Voters</div>
                <div className="text-xl font-extrabold text-indigo-600 mt-1">
                  {eligibilityData.summary.verified_voters}
                </div>
                <div className="text-[10px] text-indigo-600">Eligible candidate pool</div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-emerald-200 bg-emerald-50/20 shadow-xs">
                <div className="text-[10px] font-semibold text-emerald-700 uppercase">Eligible Assigned</div>
                <div className="text-xl font-extrabold text-emerald-700 mt-1">
                  {eligibilityData.summary.eligible_voters}
                </div>
                <div className="text-[10px] text-emerald-600">Can cast ballot</div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                <div className="text-[10px] font-semibold text-slate-400 uppercase">Not Assigned</div>
                <div className="text-xl font-extrabold text-slate-600 mt-1">
                  {eligibilityData.summary.not_assigned_voters}
                </div>
                <div className="text-[10px] text-slate-500">Ineligible / Pending</div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                <div className="text-[10px] font-semibold text-slate-400 uppercase">Ballots Cast</div>
                <div className="text-xl font-extrabold text-indigo-700 mt-1 font-mono">
                  {eligibilityData.summary.voted_voters}
                </div>
                <div className="text-[10px] text-indigo-500">Sealed in ledger</div>
              </div>
            </div>
          )}

          {/* Search, Filter & Action Toolbar */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 flex flex-wrap gap-3 justify-between items-center border-b border-slate-100">
              <input
                type="text"
                placeholder="Search by voter name, email or roll number..."
                value={eligibilitySearch}
                onChange={(e) => setEligibilitySearch(e.target.value)}
                className="px-3.5 py-2 border border-slate-300 rounded-xl text-xs w-full sm:w-80 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
              />

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={eligibilityFilter}
                  onChange={(e) => setEligibilityFilter(e.target.value)}
                  className="px-3 py-2 border border-slate-300 rounded-xl text-xs bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
                >
                  <option value="all">All Voters</option>
                  <option value="eligible">Eligible Only</option>
                  <option value="ineligible">Ineligible / Unassigned</option>
                  <option value="suspended">Suspended Only</option>
                  <option value="voted">Voted Only</option>
                </select>

                <button
                  onClick={handleBatchAssignVerified}
                  disabled={batchAssigningEligibility || eligibilityLoading || !selectedEligibilityElection}
                  className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                  title="Assign eligibility to all verified voters for this election"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/></svg>
                  {batchAssigningEligibility ? 'Assigning...' : 'Assign All Verified'}
                </button>

                <button
                  onClick={() => fetchEligibility(selectedEligibilityElection)}
                  disabled={eligibilityLoading || !selectedEligibilityElection}
                  className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
                >
                  {eligibilityLoading ? 'Loading...' : '↻ Refresh'}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {eligibilityError && (
              <div className="m-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-between">
                <span>{eligibilityError}</span>
                <button
                  onClick={() => fetchEligibility(selectedEligibilityElection)}
                  className="text-xs font-bold underline ml-2 cursor-pointer"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Eligibility Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Voter Number</th>
                    <th className="py-3 px-4 font-semibold">Student Name</th>
                    <th className="py-3 px-4 font-semibold">Institutional Email</th>
                    <th className="py-3 px-4 font-semibold">Verification</th>
                    <th className="py-3 px-4 font-semibold">Election Eligibility</th>
                    <th className="py-3 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {eligibilityLoading ? (
                    <tr>
                      <td colSpan="6" className="py-12 text-center text-slate-400">
                        <div className="inline-block animate-spin rounded-full h-5 w-5 border-2 border-indigo-600 border-t-transparent mr-2 align-middle"></div>
                        Fetching voter eligibility matrix...
                      </td>
                    </tr>
                  ) : !eligibilityData || !eligibilityData.voters || eligibilityData.voters.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="py-10 text-center text-slate-400">
                        No voters found in database.
                      </td>
                    </tr>
                  ) : (
                    eligibilityData.voters
                      .filter((voter) => {
                        const search = eligibilitySearch.toLowerCase();
                        const matchesSearch =
                          voter.name?.toLowerCase().includes(search) ||
                          voter.email?.toLowerCase().includes(search) ||
                          voter.voter_number?.toLowerCase().includes(search);

                        let matchesFilter = true;
                        if (eligibilityFilter === 'eligible') {
                          matchesFilter = voter.eligibility_status === 'eligible';
                        } else if (eligibilityFilter === 'ineligible') {
                          matchesFilter = voter.eligibility_status === 'not_assigned' || voter.eligibility_status === 'suspended';
                        } else if (eligibilityFilter === 'suspended') {
                          matchesFilter = voter.eligibility_status === 'suspended';
                        } else if (eligibilityFilter === 'voted') {
                          matchesFilter = voter.eligibility_status === 'voted';
                        }

                        return matchesSearch && matchesFilter;
                      })
                      .map((voter) => {
                        const isVerified = voter.verification_status === 'verified';
                        const isUpdating = updatingEligibilityId === voter.voter_id;

                        return (
                          <tr key={voter.voter_id} className="hover:bg-slate-50/50 transition">
                            <td className="py-3 px-4 font-mono font-semibold text-slate-700">
                              {voter.voter_number}
                            </td>

                            <td className="py-3 px-4 font-bold text-slate-900 flex items-center gap-2">
                              <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-[10px]">
                                {voter.name?.slice(0, 2).toUpperCase()}
                              </span>
                              {voter.name}
                            </td>

                            <td className="py-3 px-4 text-slate-600">
                              {voter.email}
                            </td>

                            <td className="py-3 px-4">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                  voter.verification_status === 'verified'
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : voter.verification_status === 'rejected'
                                    ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                                }`}
                              >
                                {voter.verification_status}
                              </span>
                            </td>

                            <td className="py-3 px-4">
                              <span
                                className={`px-2.5 py-1 rounded-full text-[10px] font-semibold inline-flex items-center gap-1 ${
                                  voter.eligibility_status === 'eligible'
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : voter.eligibility_status === 'voted'
                                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-200 font-mono'
                                    : voter.eligibility_status === 'suspended'
                                    ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                    : 'bg-slate-100 text-slate-600 border border-slate-200'
                                }`}
                              >
                                {voter.eligibility_status === 'eligible' && '✓ Eligible'}
                                {voter.eligibility_status === 'voted' && '🔒 Ballot Cast'}
                                {voter.eligibility_status === 'suspended' && '⚠ Suspended'}
                                {voter.eligibility_status === 'not_assigned' && 'Not Assigned'}
                              </span>
                            </td>

                            <td className="py-3 px-4 text-right">
                              {!isVerified ? (
                                <button
                                  onClick={() => setCurrentTab('voters')}
                                  className="text-amber-600 hover:text-amber-700 text-[11px] font-semibold cursor-pointer"
                                  title="Approve this voter first"
                                >
                                  Requires Verification →
                                </button>
                              ) : voter.eligibility_status === 'voted' ? (
                                <span className="text-slate-400 text-[11px] font-mono">
                                  Vote Sealed
                                </span>
                              ) : voter.eligibility_status === 'eligible' ? (
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    onClick={() => assignEligibility(voter.voter_id, 'suspended')}
                                    disabled={isUpdating}
                                    className="px-2 py-1 text-[11px] font-semibold text-amber-700 hover:bg-amber-50 rounded-lg transition cursor-pointer disabled:opacity-50"
                                  >
                                    Suspend
                                  </button>
                                  <button
                                    onClick={() => removeEligibility(voter.voter_id)}
                                    disabled={isUpdating}
                                    className="px-2 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer disabled:opacity-50"
                                  >
                                    Revoke
                                  </button>
                                </div>
                              ) : voter.eligibility_status === 'suspended' ? (
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    onClick={() => assignEligibility(voter.voter_id, 'eligible')}
                                    disabled={isUpdating}
                                    className="px-2.5 py-1 text-[11px] font-semibold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition cursor-pointer disabled:opacity-50"
                                  >
                                    Reactivate
                                  </button>
                                  <button
                                    onClick={() => removeEligibility(voter.voter_id)}
                                    disabled={isUpdating}
                                    className="px-2 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer disabled:opacity-50"
                                  >
                                    Remove
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => assignEligibility(voter.voter_id, 'eligible')}
                                  disabled={isUpdating}
                                  className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[11px] font-semibold shadow-xs transition cursor-pointer disabled:opacity-50"
                                >
                                  + Grant Eligibility
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Live vote monitoring */}
      {currentTab === 'monitoring' && (
        <div className="space-y-6 animate-scaleIn">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Live Vote Monitoring (Anonymized)</h1>
              <p className="text-xs text-slate-500 mt-1">
                Real-time cryptographic voting stream from PostgreSQL and SHA-256 ledger. Voter identity is permanently decoupled.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                LIVE POSTGRESQL STREAM
              </span>
              <button
                onClick={fetchVoteMonitoring}
                disabled={monitoringLoading}
                className="px-3.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-semibold transition cursor-pointer disabled:opacity-50"
              >
                {monitoringLoading ? 'Refreshing...' : '↻ Refresh Stream'}
              </button>
            </div>
          </div>

          {/* Privacy Notice Banner */}
          <div className="p-3.5 bg-indigo-900/10 border border-indigo-200 rounded-2xl flex items-center gap-3 text-xs text-indigo-950">
            <span className="text-base">🔒</span>
            <div>
              <span className="font-bold">Secret Ballot Architecture: </span>
              In strict compliance with institutional voting regulations, the system never stores or displays voter identities alongside their selected candidate. Votes are authenticated through encrypted tokens and sealed on the private blockchain.
            </div>
          </div>

          {/* KPI Metrics Summary */}
          {monitoringData?.summary && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                <div className="text-[10px] font-semibold text-slate-400 uppercase">Total Votes Cast</div>
                <div className="text-2xl font-extrabold text-indigo-600 mt-1 font-mono">
                  {monitoringData.summary.total_votes_cast}
                </div>
                <div className="text-[10px] text-slate-500">Sealed in database</div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                <div className="text-[10px] font-semibold text-slate-400 uppercase">Eligible Voters</div>
                <div className="text-2xl font-extrabold text-slate-900 mt-1">
                  {monitoringData.summary.total_eligible_voters}
                </div>
                <div className="text-[10px] text-slate-500">Authorized students</div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                <div className="text-[10px] font-semibold text-slate-400 uppercase">Overall Turnout</div>
                <div className="text-2xl font-extrabold text-emerald-600 mt-1">
                  {monitoringData.summary.overall_turnout_percentage}%
                </div>
                <div className="text-[10px] text-emerald-600">Participation rate</div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                <div className="text-[10px] font-semibold text-slate-400 uppercase">Tracked Elections</div>
                <div className="text-2xl font-extrabold text-slate-900 mt-1">
                  {monitoringData.summary.total_elections}
                </div>
                <div className="text-[10px] text-slate-500">Campus ballots</div>
              </div>
            </div>
          )}

          {/* Voting Progress by Election */}
          {monitoringData?.elections_progress && monitoringData.elections_progress.length > 0 && (
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-900 text-sm">Voting Progress by Election</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {monitoringData.elections_progress.map((elec) => (
                  <div
                    key={elec.election_id}
                    className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-xs text-slate-900">{elec.election_name}</div>
                        <div className="text-[10px] text-slate-500">ID: #{elec.election_id}</div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                          elec.status === 'active'
                            ? 'bg-emerald-100 text-emerald-700'
                            : elec.status === 'completed'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {elec.status}
                      </span>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-slate-600">
                          {elec.votes_cast} / {elec.eligible_voters} Votes Cast
                        </span>
                        <span className="font-bold text-indigo-700 font-mono">
                          {elec.turnout_percentage}%
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(elec.turnout_percentage, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Anonymized Live Transactions Stream Table */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            {/* Toolbar */}
            <div className="p-4 flex flex-wrap gap-3 justify-between items-center border-b border-slate-100">
              <input
                type="text"
                placeholder="Search candidate, election, or tx hash..."
                value={monitoringSearch}
                onChange={(e) => setMonitoringSearch(e.target.value)}
                className="px-3.5 py-2 border border-slate-300 rounded-xl text-xs w-full sm:w-72 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
              />

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-600 font-medium">Filter Election:</span>
                <select
                  value={monitoringElectionFilter}
                  onChange={(e) => setMonitoringElectionFilter(e.target.value)}
                  className="px-3 py-2 border border-slate-300 rounded-xl text-xs bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
                >
                  <option value="all">All Elections</option>
                  {electionList.map((elec) => (
                    <option key={elec.election_id} value={elec.election_id}>
                      {elec.election_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Error State */}
            {monitoringError && (
              <div className="m-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {monitoringError}
              </div>
            )}

            {/* Stream Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-sans">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Vote Ref</th>
                    <th className="py-3 px-4 font-semibold">Election</th>
                    <th className="py-3 px-4 font-semibold">Candidate Selected</th>
                    <th className="py-3 px-4 font-semibold">Block #</th>
                    <th className="py-3 px-4 font-semibold">SHA-256 Transaction Hash</th>
                    <th className="py-3 px-4 font-semibold">Timestamp (UTC)</th>
                    <th className="py-3 px-4 font-semibold text-right">Blockchain Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[11px]">
                  {monitoringLoading ? (
                    <tr>
                      <td colSpan="7" className="py-12 text-center text-slate-400 font-sans">
                        <div className="inline-block animate-spin rounded-full h-5 w-5 border-2 border-indigo-600 border-t-transparent mr-2 align-middle"></div>
                        Connecting to PostgreSQL stream...
                      </td>
                    </tr>
                  ) : !monitoringData || !monitoringData.votes || monitoringData.votes.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="py-12 text-center text-slate-400 font-sans">
                        No vote records found in the database. When eligible voters submit ballots, they will appear here in real time.
                      </td>
                    </tr>
                  ) : (
                    monitoringData.votes
                      .filter((v) => {
                        if (!monitoringSearch) return true;
                        const s = monitoringSearch.toLowerCase();
                        return (
                          v.candidate_name?.toLowerCase().includes(s) ||
                          v.election_name?.toLowerCase().includes(s) ||
                          v.transaction_hash?.toLowerCase().includes(s) ||
                          v.vote_id?.toLowerCase().includes(s)
                        );
                      })
                      .map((vote) => (
                        <tr key={vote.raw_vote_id} className="hover:bg-slate-50/60 transition">
                          <td className="py-3.5 px-4 font-bold text-slate-900 font-mono">
                            {vote.vote_id}
                          </td>

                          <td className="py-3.5 px-4 font-sans text-slate-800 font-medium">
                            {vote.election_name}
                          </td>

                          <td className="py-3.5 px-4 font-sans">
                            <span className="font-semibold text-slate-900">
                              {vote.candidate_name}
                            </span>
                            {vote.candidate_symbol && (
                              <span className="ml-1.5 px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[10px] font-medium">
                                {vote.candidate_symbol}
                              </span>
                            )}
                          </td>

                          <td className="py-3.5 px-4">
                            <button
                              onClick={() => setCurrentTab('ledger')}
                              className="text-indigo-600 font-bold hover:underline cursor-pointer"
                              title="Inspect block in Ledger Explorer"
                            >
                              #{vote.block_number}
                            </button>
                          </td>

                          <td className="py-3.5 px-4 text-slate-600 truncate max-w-xs" title={vote.transaction_hash}>
                            {vote.transaction_hash}
                          </td>

                          <td className="py-3.5 px-4 text-slate-500 font-sans">
                            {new Date(vote.vote_timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                          </td>

                          <td className="py-3.5 px-4 text-right">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 font-sans inline-flex items-center gap-1">
                              <span>✓</span> {vote.tx_status || 'Confirmed'}
                            </span>
                          </td>
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Blockchain ledger explorer */}
      {currentTab === 'ledger' && (
        <div className="space-y-6 animate-scaleIn">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Blockchain Ledger Explorer</h1>
              <p className="text-xs text-slate-500 mt-1">
                Sequential SHA-256 blocks stored in PostgreSQL tables <code className="bg-slate-100 px-1 py-0.5 rounded text-indigo-600 font-mono">blocks</code> and <code className="bg-slate-100 px-1 py-0.5 rounded text-indigo-600 font-mono">blockchain_transactions</code>.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={fetchLedger}
                disabled={ledgerLoading}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition cursor-pointer disabled:opacity-50"
              >
                {ledgerLoading ? 'Loading...' : '↻ Refresh Ledger'}
              </button>
              <button
                onClick={() => setCurrentTab('verification')}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition cursor-pointer"
              >
                Verify Entire Chain Integrity →
              </button>
            </div>
          </div>

          {/* Visual Block Linkage Diagram */}
          <div className="bg-slate-900 text-white p-6 rounded-3xl border border-slate-800 shadow-md">
            <div className="flex items-center justify-between mb-4">
              <div className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                Sequential Block Hash Continuity
              </div>
              <span className="text-[10px] font-mono bg-indigo-950 text-indigo-300 px-2.5 py-0.5 rounded-full border border-indigo-800">
                {ledgerData?.total_blocks || 0} Blocks Seeded
              </span>
            </div>

            {ledgerLoading ? (
              <div className="py-8 text-center text-slate-400 text-xs">
                Loading cryptographic block links...
              </div>
            ) : !ledgerData?.blocks || ledgerData.blocks.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-xs">
                Ledger is empty. No blocks created yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                {ledgerData.blocks.slice(0, 3).map((b, idx) => (
                  <div
                    key={b.block_number}
                    onClick={() => setSelectedBlockModal(b)}
                    className="p-4 bg-slate-800/80 hover:bg-slate-800 rounded-2xl border border-slate-700 font-mono text-[11px] space-y-1.5 cursor-pointer transition"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-indigo-300 text-xs">
                        Block #{b.block_number} {b.block_number === 0 && '(Genesis)'}
                      </span>
                      <span className="text-[10px] bg-slate-700 text-slate-300 px-1.5 py-0.5 rounded">
                        {b.tx_count} tx
                      </span>
                    </div>
                    <div className="text-slate-400 text-[10px] truncate" title={b.previous_hash}>
                      Prev: {b.previous_hash.slice(0, 16)}...
                    </div>
                    <div className="text-emerald-400 text-[10px] truncate font-bold" title={b.current_hash}>
                      Curr: {b.current_hash.slice(0, 16)}...
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Ledger Blocks Table */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            {/* Toolbar */}
            <div className="p-4 flex flex-wrap gap-3 justify-between items-center border-b border-slate-100">
              <input
                type="text"
                placeholder="Search block # or hash..."
                value={ledgerSearch}
                onChange={(e) => setLedgerSearch(e.target.value)}
                className="px-3.5 py-2 border border-slate-300 rounded-xl text-xs w-full sm:w-72 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
              />

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-600 font-medium">Order:</span>
                <select
                  value={ledgerSortOrder}
                  onChange={(e) => setLedgerSortOrder(e.target.value)}
                  className="px-3 py-2 border border-slate-300 rounded-xl text-xs bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
                >
                  <option value="desc">Latest Blocks First (Desc)</option>
                  <option value="asc">Chronological (Asc)</option>
                </select>
              </div>
            </div>

            {/* Error Banner */}
            {ledgerError && (
              <div className="m-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {ledgerError}
              </div>
            )}

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-sans">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Block Height</th>
                    <th className="py-3 px-4 font-semibold">Previous Hash</th>
                    <th className="py-3 px-4 font-semibold">Current Block Hash</th>
                    <th className="py-3 px-4 font-semibold">Timestamp (UTC)</th>
                    <th className="py-3 px-4 font-semibold">Tx Count</th>
                    <th className="py-3 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[11px]">
                  {ledgerLoading ? (
                    <tr>
                      <td colSpan="6" className="py-12 text-center text-slate-400 font-sans">
                        <div className="inline-block animate-spin rounded-full h-5 w-5 border-2 border-indigo-600 border-t-transparent mr-2 align-middle"></div>
                        Fetching blockchain ledger from database...
                      </td>
                    </tr>
                  ) : !ledgerData?.blocks || ledgerData.blocks.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="py-12 text-center text-slate-400 font-sans">
                        No blocks found in the blockchain ledger.
                      </td>
                    </tr>
                  ) : (
                    ledgerData.blocks
                      .filter((b) => {
                        if (!ledgerSearch) return true;
                        const s = ledgerSearch.toLowerCase();
                        return (
                          String(b.block_number).includes(s) ||
                          b.current_hash?.toLowerCase().includes(s) ||
                          b.previous_hash?.toLowerCase().includes(s)
                        );
                      })
                      .map((block) => (
                        <tr key={block.block_number} className="hover:bg-slate-50/60 transition">
                          <td className="py-3.5 px-4 font-bold text-indigo-600">
                            Block #{block.block_number}
                            {block.block_number === 0 && (
                              <span className="ml-1.5 px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[10px] font-sans">
                                Genesis
                              </span>
                            )}
                          </td>

                          <td className="py-3.5 px-4 text-slate-500 truncate max-w-[150px]" title={block.previous_hash}>
                            {block.previous_hash}
                          </td>

                          <td className="py-3.5 px-4 text-emerald-600 font-bold truncate max-w-[150px]" title={block.current_hash}>
                            {block.current_hash}
                          </td>

                          <td className="py-3.5 px-4 text-slate-500 font-sans">
                            {new Date(block.timestamp).toLocaleString()}
                          </td>

                          <td className="py-3.5 px-4 font-sans text-slate-800">
                            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold text-[10px]">
                              {block.tx_count} tx
                            </span>
                          </td>

                          <td className="py-3.5 px-4 text-right font-sans">
                            <button
                              onClick={() => setSelectedBlockModal(block)}
                              className="text-indigo-600 hover:text-indigo-800 font-semibold cursor-pointer"
                            >
                              Inspect Details →
                            </button>
                          </td>
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Modal: Block Inspector */}
          {selectedBlockModal && (
            <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-[100] overflow-y-auto flex items-center justify-center p-4 sm:p-6">
              <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full p-6 animate-scaleIn space-y-4 my-auto max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 font-sans">
                      Block #{selectedBlockModal.block_number} Cryptographic Inspection
                    </h3>
                    <p className="text-[11px] text-slate-500 font-sans">
                      Raw SHA-256 header parameters and sealed transactions.
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedBlockModal(null)}
                    className="text-slate-400 hover:text-slate-600 font-bold p-1 cursor-pointer"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-2 text-xs font-mono bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <div>
                    <span className="text-slate-500">Block Number: </span>
                    <span className="font-bold text-indigo-700">{selectedBlockModal.block_number}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Previous Hash: </span>
                    <span className="break-all text-slate-800">{selectedBlockModal.previous_hash}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Current Hash: </span>
                    <span className="break-all font-bold text-emerald-700">{selectedBlockModal.current_hash}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Timestamp: </span>
                    <span className="text-slate-800">{new Date(selectedBlockModal.timestamp).toUTCString()}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Nonce: </span>
                    <span className="text-slate-800">{selectedBlockModal.nonce}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-900 font-sans">
                    Associated Transactions ({selectedBlockModal.transactions?.length || 0})
                  </h4>
                  {(!selectedBlockModal.transactions || selectedBlockModal.transactions.length === 0) ? (
                    <div className="p-3 text-center text-slate-400 text-xs bg-slate-50 rounded-xl">
                      {selectedBlockModal.block_number === 0 ? 'Genesis block (initialized without transactions)' : 'No transactions recorded.'}
                    </div>
                  ) : (
                    <div className="max-h-48 overflow-y-auto space-y-2">
                      {selectedBlockModal.transactions.map((tx) => (
                        <div key={tx.transaction_id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs font-mono space-y-1">
                          <div className="flex justify-between items-center font-sans">
                            <span className="font-bold text-slate-900">
                              {tx.election_name}: {tx.candidate_name} ({tx.candidate_symbol})
                            </span>
                            <span className="text-emerald-600 font-semibold text-[10px]">
                              {tx.status || 'confirmed'} ✓
                            </span>
                          </div>
                          <div className="text-slate-500 text-[10px] break-all">
                            Hash: {tx.transaction_hash}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex justify-end">
                  <button
                    onClick={() => setSelectedBlockModal(null)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Chain verification & audit */}
      {currentTab === 'verification' && (
        <div className="space-y-6 animate-scaleIn">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Blockchain Chain Verification & Audit</h1>
              <p className="text-xs text-slate-500 mt-1">
                Mathematical verification algorithm executed in Python that re-hashes every block from Genesis using SHA-256.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleVerifyChain}
                disabled={verifying}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
                {verifying ? 'Verifying Entire Chain...' : 'Verify Entire Chain'}
              </button>

              <button
                onClick={handleToggleTamper}
                disabled={tamperLoading || verifying}
                className={`px-4 py-2.5 rounded-xl text-xs font-semibold shadow-xs transition cursor-pointer disabled:opacity-50 ${
                  isTamperSimulated
                    ? 'bg-rose-600 text-white hover:bg-rose-700'
                    : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
              >
                {tamperLoading
                  ? 'Processing...'
                  : isTamperSimulated
                  ? 'Reset Clean Ledger'
                  : 'Simulate Database Tamper Attack (Viva Demo)'}
              </button>
            </div>
          </div>

          {/* Conditional Status Banner: Breach vs Verified */}
          {verifying ? (
            <div className="bg-indigo-50 border border-indigo-200 rounded-3xl p-6 text-indigo-950 shadow-xs flex items-center gap-4">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-3 border-indigo-600 border-t-transparent shrink-0"></div>
              <div>
                <h2 className="text-base font-bold text-indigo-900">Executing Cryptographic Verification...</h2>
                <p className="text-xs text-indigo-700 mt-0.5">
                  Scanning blocks, verifying previous hash links, and recalculating SHA-256 digests.
                </p>
              </div>
            </div>
          ) : verificationResult?.is_valid === false ? (
            /* Tamper Detected Error State */
            <div className="bg-rose-50 border-2 border-rose-500 rounded-3xl p-6 text-rose-950 shadow-md animate-scaleIn">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-2xl bg-rose-600 text-white flex items-center justify-center font-bold text-lg shrink-0 shadow">
                  ⚠️
                </div>
                <div className="space-y-3 flex-1">
                  <div>
                    <h2 className="text-lg font-bold text-rose-900">LEDGER INTEGRITY BREACH DETECTED!</h2>
                    <p className="text-xs text-rose-700 mt-1 leading-relaxed">
                      {verificationResult.message}
                    </p>
                  </div>

                  <div className="p-4 bg-white rounded-2xl border border-rose-200 font-mono text-xs space-y-1.5">
                    {verificationResult.broken_block !== null && (
                      <div className="text-slate-800 font-bold">
                        Tampered Location: <span className="text-rose-600">Block #{verificationResult.broken_block}</span>
                      </div>
                    )}
                    {verificationResult.expected_hash && (
                      <div className="text-slate-600 break-all">
                        Expected Hash: <span className="text-emerald-700 font-bold">{verificationResult.expected_hash}</span>
                      </div>
                    )}
                    {verificationResult.recomputed_hash && (
                      <div className="text-rose-600 font-bold break-all">
                        Recomputed SHA-256: {verificationResult.recomputed_hash} [MISMATCH]
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Verified Success State */
            <div className="bg-emerald-50 border border-emerald-300 rounded-3xl p-6 text-emerald-950 shadow-xs animate-scaleIn">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-bold text-lg shrink-0 shadow">
                  ✓
                </div>
                <div>
                  <h2 className="text-lg font-bold text-emerald-900">
                    Blockchain Integrity 100% Mathematically Verified
                  </h2>
                  <p className="text-xs text-emerald-700 mt-1">
                    {verificationResult?.message ||
                      'All sequential blocks from Genesis (#0) to current verified without alteration.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Cryptographic Diagnostic Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[11px] text-slate-400 block uppercase font-semibold">Blocks Scanned</span>
              <span className="text-xl font-bold font-mono text-slate-900">
                {verificationResult?.total_blocks ?? 0} Blocks
              </span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[11px] text-slate-400 block uppercase font-semibold">Transactions Checked</span>
              <span className="text-xl font-bold font-mono text-indigo-600">
                {verificationResult?.total_transactions ?? 0} Hashes
              </span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[11px] text-slate-400 block uppercase font-semibold">Hash Continuity</span>
              <span
                className={`text-xl font-bold font-mono ${
                  verificationResult?.is_valid === false ? 'text-rose-600' : 'text-emerald-600'
                }`}
              >
                {verificationResult?.is_valid === false
                  ? `BROKEN AT #${verificationResult.broken_block}`
                  : '100% CONTINUOUS'}
              </span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[11px] text-slate-400 block uppercase font-semibold">Verification Engine</span>
              <span className="text-xl font-bold font-mono text-slate-900">
                Python SHA-256
              </span>
            </div>
          </div>

          {/* Verification Algorithm Explanation Card */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3 text-xs text-slate-600">
            <h3 className="font-bold text-slate-900 text-sm">How Cryptographic Verification Works</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="font-bold text-slate-900">1. Genesis Seed Check</div>
                <p className="text-[11px] text-slate-500">
                  Verifies Block #0 contains the standard 64-zero precursor hash and matching initial seed.
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="font-bold text-slate-900">2. Hash Link Continuity</div>
                <p className="text-[11px] text-slate-500">
                  Confirms <code className="text-indigo-600 font-mono">block[n].previous_hash</code> matches exactly <code className="text-indigo-600 font-mono">block[n-1].current_hash</code>.
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="font-bold text-slate-900">3. Vote Data Recalculation</div>
                <p className="text-[11px] text-slate-500">
                  Re-hashes underlying PostgreSQL vote records to detect any direct database modifications.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Aggregated results & analytics */}
      {currentTab === 'analytics' && (
        <div className="space-y-6 animate-scaleIn">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Aggregated Results & Analytics</h1>
              <p className="text-xs text-slate-500 mt-1">
                Certified tallies computed dynamically from PostgreSQL aggregate queries (<code className="bg-slate-100 px-1 py-0.5 rounded text-indigo-600 font-mono">COUNT</code>, <code className="bg-slate-100 px-1 py-0.5 rounded text-indigo-600 font-mono">GROUP BY</code>).
              </p>
            </div>

            {/* Election Selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-700">Election:</span>
              <select
                value={selectedResultsElection}
                onChange={(e) => setSelectedResultsElection(e.target.value)}
                className="text-xs px-3.5 py-2 rounded-xl border border-slate-300 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
              >
                {electionList.map((elec) => (
                  <option key={elec.election_id} value={elec.election_id}>
                    {elec.election_name} ({elec.status})
                  </option>
                ))}
              </select>
              <button
                onClick={() => fetchResults(selectedResultsElection)}
                disabled={resultsLoading}
                className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition cursor-pointer disabled:opacity-50"
              >
                {resultsLoading ? '...' : '↻'}
              </button>
            </div>
          </div>

          {/* Results Summary Metrics */}
          {resultsData?.summary && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                <div className="text-[10px] font-semibold text-slate-400 uppercase">Total Votes Cast</div>
                <div className="text-2xl font-extrabold text-indigo-600 mt-1 font-mono">
                  {resultsData.summary.total_votes}
                </div>
                <div className="text-[10px] text-slate-500">PostgreSQL COUNT()</div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                <div className="text-[10px] font-semibold text-slate-400 uppercase">Eligible Voters</div>
                <div className="text-2xl font-extrabold text-slate-900 mt-1">
                  {resultsData.summary.eligible_voters}
                </div>
                <div className="text-[10px] text-slate-500">Authorized students</div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                <div className="text-[10px] font-semibold text-slate-400 uppercase">Voter Turnout</div>
                <div className="text-2xl font-extrabold text-emerald-600 mt-1">
                  {resultsData.summary.turnout_percentage}%
                </div>
                <div className="text-[10px] text-emerald-600">Calculated percentage</div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                <div className="text-[10px] font-semibold text-slate-400 uppercase">Election Status</div>
                <div className="text-2xl font-extrabold text-slate-900 mt-1 uppercase text-sm font-sans pt-1">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      resultsData.selected_election?.status === 'active'
                        ? 'bg-emerald-100 text-emerald-700'
                        : resultsData.selected_election?.status === 'completed'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {resultsData.selected_election?.status || 'Draft'}
                  </span>
                </div>
                <div className="text-[10px] text-slate-500 mt-1">Official state</div>
              </div>
            </div>
          )}

          {/* Winner Declaration or Live Leader Banner */}
          {resultsData?.winner ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-[10px] text-emerald-700 font-bold uppercase tracking-wider">
                  {resultsData.selected_election?.status === 'completed' ? '🏆 Certified Winner Declaration' : '⭐ Current Leading Candidate'}
                </span>
                <div className="text-xl font-extrabold text-emerald-950 mt-1">
                  {resultsData.winner.name} ({resultsData.winner.percentage}% - {resultsData.winner.vote_count} Votes)
                </div>
                <div className="text-xs text-emerald-800 mt-0.5">
                  Election Symbol: <span className="font-semibold">{resultsData.winner.symbol}</span>
                  {resultsData.winner.description && ` • ${resultsData.winner.description}`}
                </div>
              </div>
              <span
                className={`px-4 py-1.5 rounded-xl text-xs font-bold shadow-xs ${
                  resultsData.selected_election?.status === 'completed'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-indigo-600 text-white'
                }`}
              >
                {resultsData.selected_election?.status === 'completed' ? 'ELECTED WINNER' : 'LEADING TALLY'}
              </span>
            </div>
          ) : resultsData?.summary?.total_votes === 0 ? (
            <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 text-center text-slate-500 text-xs">
              No votes have been cast yet for this election. Candidates and percentages will display once ballots are sealed in PostgreSQL.
            </div>
          ) : null}

          {/* Candidate Vote Shares & Certified Standings Table */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-6">
            <h3 className="font-bold text-slate-900 text-sm">Candidate Standings & Vote Shares</h3>

            {resultsLoading ? (
              <div className="py-12 text-center text-slate-400 text-xs">
                <div className="inline-block animate-spin rounded-full h-5 w-5 border-2 border-indigo-600 border-t-transparent mr-2 align-middle"></div>
                Aggregating certified vote counts from PostgreSQL...
              </div>
            ) : !resultsData?.candidates || resultsData.candidates.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-xs">
                No candidates registered for this election.
              </div>
            ) : (
              <div className="space-y-4">
                {resultsData.candidates.map((cand) => (
                  <div key={cand.candidate_id} className="p-4 rounded-2xl border border-slate-100 bg-slate-50/60 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{cand.name}</span>
                        <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[10px] font-medium">
                          {cand.symbol}
                        </span>
                        {cand.is_winner && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                            Winner
                          </span>
                        )}
                      </div>
                      <div className="font-mono text-slate-700">
                        <span className="font-bold text-indigo-700">{cand.vote_count} votes</span> ({cand.percentage}%)
                      </div>
                    </div>

                    <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                        style={{ width: `${cand.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* System audit logs */}
      {currentTab === 'audit' && (
        <div className="space-y-6 animate-scaleIn">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">System Audit Logs</h1>
              <p className="text-xs text-slate-500 mt-1">
                Immutable administrative and cryptographic action trail in PostgreSQL table <code className="bg-slate-100 px-1 py-0.5 rounded text-indigo-600 font-mono">audit_logs</code>. Read-only.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-mono bg-slate-100 text-slate-700 px-3 py-1 rounded-full border border-slate-200">
                {auditData?.total_logs || 0} Total Logs Recorded
              </span>
              <button
                onClick={fetchAuditLogs}
                disabled={auditLoading}
                className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition cursor-pointer disabled:opacity-50"
              >
                {auditLoading ? 'Loading...' : '↻ Refresh'}
              </button>
            </div>
          </div>

          {/* Audit Logs Filter Toolbar */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 flex flex-wrap gap-3 justify-between items-center border-b border-slate-100">
              <input
                type="text"
                placeholder="Filter by action, user or client IP..."
                value={auditSearch}
                onChange={(e) => setAuditSearch(e.target.value)}
                className="text-xs px-3.5 py-2 rounded-xl border border-slate-300 bg-white w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
              />

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={auditActionFilter}
                  onChange={(e) => setAuditActionFilter(e.target.value)}
                  className="px-3 py-2 border border-slate-300 rounded-xl text-xs bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
                >
                  <option value="">All Action Types</option>
                  {auditData?.available_actions?.map((act) => (
                    <option key={act} value={act}>
                      {act}
                    </option>
                  ))}
                </select>

                <select
                  value={auditSortOrder}
                  onChange={(e) => setAuditSortOrder(e.target.value)}
                  className="px-3 py-2 border border-slate-300 rounded-xl text-xs bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
                >
                  <option value="desc">Newest First (Desc)</option>
                  <option value="asc">Oldest First (Asc)</option>
                </select>
              </div>
            </div>

            {/* Error banner */}
            {auditError && (
              <div className="m-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {auditError}
              </div>
            )}

            {/* Audit Logs Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-sans">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Log ID</th>
                    <th className="py-3 px-4 font-semibold">Actor / User</th>
                    <th className="py-3 px-4 font-semibold">Action Executed</th>
                    <th className="py-3 px-4 font-semibold">Client IP</th>
                    <th className="py-3 px-4 font-semibold">Timestamp</th>
                    <th className="py-3 px-4 font-semibold text-right">Integrity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[11px]">
                  {auditLoading ? (
                    <tr>
                      <td colSpan="6" className="py-12 text-center text-slate-400 font-sans">
                        <div className="inline-block animate-spin rounded-full h-5 w-5 border-2 border-indigo-600 border-t-transparent mr-2 align-middle"></div>
                        Loading immutable audit logs...
                      </td>
                    </tr>
                  ) : !auditData?.logs || auditData.logs.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="py-12 text-center text-slate-400 font-sans">
                        No audit log records match the filter criteria.
                      </td>
                    </tr>
                  ) : (
                    auditData.logs.map((log) => (
                      <tr key={log.raw_id} className="hover:bg-slate-50/60 transition">
                        <td className="py-3.5 px-4 text-slate-500 font-semibold">{log.log_id}</td>
                        <td className="py-3.5 px-4 font-sans font-bold text-slate-900">
                          {log.actor}
                        </td>
                        <td className="py-3.5 px-4 text-indigo-600 font-bold break-all">
                          {log.action}
                        </td>
                        <td className="py-3.5 px-4 text-slate-500">{log.ip_address}</td>
                        <td className="py-3.5 px-4 text-slate-500 font-sans">
                          {new Date(log.timestamp).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 text-right text-emerald-600 font-sans font-semibold">
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px]">
                            ✓ Immutable
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}