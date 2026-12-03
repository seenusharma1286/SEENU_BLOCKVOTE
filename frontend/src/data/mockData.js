export const initialMockData = {
  voterInfo: {
    name: 'Rohan Sharma',
    roll: 'AIT-2023-CS-084',
    email: 'rohan.sharma@apex.edu',
    dept: 'Computer Science & Engineering',
    semester: 'Semester 6',
    batch: 'Batch 2023',
    verified: true,
    hasVoted: false,
    votedBlock: '#1043',
    transactionHash: 'b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9'
  },
  candidates: [
    {
      id: 'c1',
      code: 'CS-01',
      name: 'Aarav Patel',
      initials: 'AP',
      dept: 'Mechanical Engg',
      semester: '6th Sem',
      symbol: 'Torch of Progress',
      manifestoSummary: '24/7 Lab Access & Industry Tie-ups.',
      fullManifesto: [
        'Establish 24/7 access to central research laboratories and high-performance computing clusters.',
        'Facilitate direct MOUs with leading tech and manufacturing companies for summer internships.',
        'Modernize campus cafeteria with student committee oversight and subsidized pricing.'
      ],
      votes: 498,
      percentage: '35.1%'
    },
    {
      id: 'c2',
      code: 'CS-02',
      name: 'Priya Sen',
      initials: 'PS',
      dept: 'Computer Science & Engineering',
      semester: '6th Sem',
      symbol: 'Book & Quill',
      motto: 'Transparency, Student Welfare, and Digital Campus Inclusion',
      manifestoSummary: 'Transparent College Grants & Mental Health Days.',
      fullManifesto: [
        'Transparent publication of all student cultural and tech festival budget allocations.',
        'Extension of college central library hours till 2 AM during mid-term and semester examinations.',
        'Anonymous digital grievance redressal cell with faculty accountability and weekly SLAs.',
        'Introduce academic mental health breaks and flexible attendance credits for extracurricular projects.'
      ],
      votes: 642,
      percentage: '45.2%'
    },
    {
      id: 'c3',
      code: 'EC-03',
      name: 'Vikramaditya Nair',
      initials: 'VN',
      dept: 'Electronics Engg',
      semester: '6th Sem',
      symbol: 'Tech Circuit',
      manifestoSummary: 'Campus Innovation Incubator & Sports Budget.',
      fullManifesto: [
        'Create a seed fund incubator with INR 10 Lakhs for student hardware and AI prototypes.',
        'Revamp sports grounds, introduce floodlit synthetic badminton and basketball courts.',
        'Inter-college hackathons and robotic battles organized every semester.'
      ],
      votes: 230,
      percentage: '16.2%'
    }
  ],
  notaVotes: 50,
  totalVotes: 1420,
  elections: [
    {
      id: 'ELEC-2026-01',
      title: 'Student Council Election 2026',
      category: 'Executive Council',
      description: 'Electing the Executive Council members: President, Vice-President, and General Secretary across all campus departments.',
      startDate: '2026-10-06 09:00',
      endDate: '2026-10-07 18:00',
      status: 'Active',
      candidatesCount: 4,
      votesCast: 1420,
      closesIn: '14h 28m',
      voterStatus: 'Eligible - Not Voted',
      eligibilityScope: 'All Campus Departments'
    },
    {
      id: 'ELEC-2026-02',
      title: 'CSE Society Representative',
      category: 'Departmental',
      description: 'Department representative election for the Computer Science & Engineering Academic Forum.',
      startDate: '2026-10-07 09:00',
      endDate: '2026-10-09 12:00',
      status: 'Active',
      candidatesCount: 3,
      votesCast: 512,
      closesIn: '2 Days',
      voterStatus: 'Voted - Block #1042',
      eligibilityScope: 'Computer Science & Engineering Only'
    },
    {
      id: 'ELEC-2025-04',
      title: 'Hostel Affairs Committee 2025',
      category: 'Hostel Board',
      description: 'Hostel mess and recreational council election. Final tally certified on blockchain ledger.',
      startDate: '2025-11-10 10:00',
      endDate: '2025-11-12 16:00',
      status: 'Concluded',
      candidatesCount: 5,
      votesCast: 890,
      closesIn: 'Sealed',
      voterStatus: 'Ledger Sealed',
      blockHeight: '#980',
      eligibilityScope: 'Resident Hostellers'
    }
  ],
  blocks: [
    {
      height: 'Block #1043',
      num: 1043,
      prevHash: '0000a3f89c642e17e33527b14d23259b661d987d65b741829e25d2b7d9b9d311',
      currentHash: '0000c149d88203f1947b198c253d81023a9d9412a81923055d7b5671c69e5d48',
      timestamp: '2026-10-06 18:54:12 UTC',
      txCount: 1,
      integrity: 'Valid ✓'
    },
    {
      height: 'Block #1042',
      num: 1042,
      prevHash: '00007b819f201e7436b69e4f509930f36f6d8923055d7b5671c69e5d4814c810',
      currentHash: '0000a3f89c642e17e33527b14d23259b661d987d65b741829e25d2b7d9b9d311',
      timestamp: '2026-10-06 18:50:00 UTC',
      txCount: 4,
      integrity: 'Valid ✓'
    },
    {
      height: 'Block #1041',
      num: 1041,
      prevHash: '00005d41b28901f4874b2190d81944a981024ba1024bc10948b819a8200194bc',
      currentHash: '00007b819f201e7436b69e4f509930f36f6d8923055d7b5671c69e5d4814c810',
      timestamp: '2026-10-06 18:45:00 UTC',
      txCount: 3,
      integrity: 'Valid ✓'
    },
    {
      height: 'Block #1040',
      num: 1040,
      prevHash: '00003a1194acbc10488f190284ab910294bc10948b819a8200194bc1024ba102',
      currentHash: '00005d41b28901f4874b2190d81944a981024ba1024bc10948b819a8200194bc',
      timestamp: '2026-10-06 18:30:00 UTC',
      txCount: 6,
      integrity: 'Valid ✓'
    }
  ],
  voterVerificationList: [
    {
      id: 'v1',
      name: 'Rohan Sharma',
      roll: 'AIT-2023-CS-084',
      email: 'rohan.sharma@apex.edu',
      dept: 'Computer Science',
      status: 'Verified'
    },
    {
      id: 'v2',
      name: 'Ananya Sen',
      roll: 'AIT-2024-EC-019',
      email: 'ananya.sen@apex.edu',
      dept: 'Electronics Engg',
      status: 'Pending Review'
    },
    {
      id: 'v3',
      name: 'Kavita Iyer',
      roll: 'AIT-2023-ME-045',
      email: 'kavita.iyer@apex.edu',
      dept: 'Mechanical Engg',
      status: 'Pending Review'
    },
    {
      id: 'v4',
      name: 'Devashish Roy',
      roll: 'AIT-2022-CS-102',
      email: 'dev.roy@apex.edu',
      dept: 'Computer Science',
      status: 'Verified'
    }
  ],
  eligibilityMatrix: [
    {
      roll: 'AIT-2023-CS-084',
      name: 'Rohan Sharma',
      batch: '2023 / Sem 6',
      state: 'Eligible',
      canVote: true
    },
    {
      roll: 'AIT-2022-ME-011',
      name: 'Karan Joshi',
      batch: '2022 / Sem 8',
      state: 'Ballot Cast (Spent)',
      canVote: false
    },
    {
      roll: 'AIT-2024-EC-019',
      name: 'Ananya Sen',
      batch: '2024 / Sem 4',
      state: 'Pending Approval',
      canVote: false
    },
    {
      roll: 'AIT-2023-CS-041',
      name: 'Tanvi Deshmukh',
      batch: '2023 / Sem 6',
      state: 'Eligible',
      canVote: true
    }
  ],
  auditLogs: [
    {
      id: 'LOG-99214',
      actor: 'Admin: Dr. Verma',
      action: 'VOTER_APPROVED [AIT-2023-CS-084]',
      ip: '192.168.1.104',
      timestamp: '18:40:22.102',
      security: 'Normal'
    },
    {
      id: 'LOG-99213',
      actor: 'Voter: Rohan S.',
      action: 'BALLOT_MINED_SHA256 [Block #1043]',
      ip: '192.168.4.88',
      timestamp: '18:54:12.841',
      security: 'Normal'
    },
    {
      id: 'LOG-99212',
      actor: 'System Engine',
      action: 'CHAIN_INTEGRITY_CHECK_OK',
      ip: '127.0.0.1',
      timestamp: '18:55:00.000',
      security: 'Normal'
    },
    {
      id: 'LOG-99211',
      actor: 'Admin: Dr. Verma',
      action: 'ELECTION_STATUS_CHANGED [ELEC-2026-01 -> ACTIVE]',
      ip: '192.168.1.104',
      timestamp: '08:59:10.420',
      security: 'Normal'
    }
  ]
};
