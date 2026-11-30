import { formatTokenNumber } from '../utils/formatters';

/**
 * Initial sample services & realistic demo queue data.
 * Kept strictly separate from persistent storage logic so demo data
 * can be initialized or reset cleanly at any time.
 */

export const INITIAL_SERVICES = [
  {
    id: 'student-help-desk',
    name: 'Student Help Desk',
    prefix: 'H',
    description: 'ID cards, bonafide certificates, and general campus inquiries',
    avgServiceMinutes: 3,
    deskLabel: 'Desk 01',
    icon: 'life-buoy',
  },
  {
    id: 'accounts',
    name: 'Accounts',
    prefix: 'A',
    description: 'Tuition fees, receipts, scholarships, and refund verification',
    avgServiceMinutes: 4,
    deskLabel: 'Counter 02',
    icon: 'wallet',
  },
  {
    id: 'examination-cell',
    name: 'Examination Cell',
    prefix: 'E',
    description: 'Hall tickets, grade transcripts, and revaluation requests',
    avgServiceMinutes: 5,
    deskLabel: 'Window 03',
    icon: 'file-check',
  },
  {
    id: 'library',
    name: 'Library',
    prefix: 'L',
    description: 'Book clearance, thesis submission, and digital access passes',
    avgServiceMinutes: 2,
    deskLabel: 'Desk 04',
    icon: 'book-open',
  },
  {
    id: 'lab-support',
    name: 'Lab Support',
    prefix: 'T',
    description: 'Equipment checkout, workstation access, and Wi-Fi credentials',
    avgServiceMinutes: 4,
    deskLabel: 'Bay 05',
    icon: 'cpu',
  },
];

function createToken(serviceId, prefix, seq, status, offsets) {
  const now = Date.now();
  const min = 60 * 1000;
  return {
    id: `${serviceId}-${seq}-${Math.random().toString(36).slice(2, 7)}`,
    number: formatTokenNumber(prefix, seq),
    serviceId,
    status,
    createdAt: now - offsets.createdMinAgo * min,
    calledAt: offsets.calledMinAgo != null ? now - offsets.calledMinAgo * min : null,
    completedAt: offsets.completedMinAgo != null ? now - offsets.completedMinAgo * min : null,
    recalledAt: null,
  };
}

export function createDemoState() {
  const accountsTokens = [
    createToken('accounts', 'A', 21, 'served', { createdMinAgo: 38, calledMinAgo: 30, completedMinAgo: 26 }),
    createToken('accounts', 'A', 22, 'served', { createdMinAgo: 32, calledMinAgo: 25, completedMinAgo: 21 }),
    createToken('accounts', 'A', 23, 'served', { createdMinAgo: 27, calledMinAgo: 20, completedMinAgo: 15 }),
    createToken('accounts', 'A', 24, 'serving', { createdMinAgo: 22, calledMinAgo: 2, completedMinAgo: null }),
    createToken('accounts', 'A', 25, 'waiting', { createdMinAgo: 18 }),
    createToken('accounts', 'A', 26, 'waiting', { createdMinAgo: 15 }),
    createToken('accounts', 'A', 27, 'waiting', { createdMinAgo: 12 }),
    createToken('accounts', 'A', 28, 'waiting', { createdMinAgo: 9 }),
    createToken('accounts', 'A', 29, 'waiting', { createdMinAgo: 6 }),
    createToken('accounts', 'A', 30, 'waiting', { createdMinAgo: 3 }),
  ];

  const helpDeskTokens = [
    createToken('student-help-desk', 'H', 10, 'served', { createdMinAgo: 25, calledMinAgo: 20, completedMinAgo: 17 }),
    createToken('student-help-desk', 'H', 11, 'served', { createdMinAgo: 21, calledMinAgo: 16, completedMinAgo: 13 }),
    createToken('student-help-desk', 'H', 12, 'serving', { createdMinAgo: 14, calledMinAgo: 1, completedMinAgo: null }),
    createToken('student-help-desk', 'H', 13, 'waiting', { createdMinAgo: 10 }),
    createToken('student-help-desk', 'H', 14, 'waiting', { createdMinAgo: 7 }),
    createToken('student-help-desk', 'H', 15, 'waiting', { createdMinAgo: 2 }),
  ];

  const examTokens = [
    createToken('examination-cell', 'E', 6, 'served', { createdMinAgo: 30, calledMinAgo: 22, completedMinAgo: 17 }),
    createToken('examination-cell', 'E', 7, 'skipped', { createdMinAgo: 24, calledMinAgo: 16, completedMinAgo: null }),
    createToken('examination-cell', 'E', 8, 'serving', { createdMinAgo: 18, calledMinAgo: 3, completedMinAgo: null }),
    createToken('examination-cell', 'E', 9, 'waiting', { createdMinAgo: 11 }),
    createToken('examination-cell', 'E', 10, 'waiting', { createdMinAgo: 8 }),
    createToken('examination-cell', 'E', 11, 'waiting', { createdMinAgo: 4 }),
  ];

  const libraryTokens = [
    createToken('library', 'L', 14, 'served', { createdMinAgo: 16, calledMinAgo: 13, completedMinAgo: 11 }),
    createToken('library', 'L', 15, 'served', { createdMinAgo: 11, calledMinAgo: 8, completedMinAgo: 6 }),
  ];

  const labTokens = [
    createToken('lab-support', 'T', 3, 'served', { createdMinAgo: 22, calledMinAgo: 17, completedMinAgo: 13 }),
    createToken('lab-support', 'T', 4, 'serving', { createdMinAgo: 15, calledMinAgo: 4, completedMinAgo: null }),
    createToken('lab-support', 'T', 5, 'waiting', { createdMinAgo: 9 }),
    createToken('lab-support', 'T', 6, 'waiting', { createdMinAgo: 5 }),
  ];

  return {
    version: 1,
    isDemoSeed: true,
    visitorTokenId: null,
    activeOperatorServiceId: 'accounts',
    services: INITIAL_SERVICES.map((s) => ({ ...s })),
    queues: [
      {
        id: 'queue-student-help-desk',
        serviceId: 'student-help-desk',
        status: 'active',
        currentTokenId: helpDeskTokens[2].id,
        nextNumber: 16,
        tokens: helpDeskTokens,
      },
      {
        id: 'queue-accounts',
        serviceId: 'accounts',
        status: 'active',
        currentTokenId: accountsTokens[3].id,
        nextNumber: 31,
        tokens: accountsTokens,
      },
      {
        id: 'queue-examination-cell',
        serviceId: 'examination-cell',
        status: 'active',
        currentTokenId: examTokens[2].id,
        nextNumber: 12,
        tokens: examTokens,
      },
      {
        id: 'queue-library',
        serviceId: 'library',
        status: 'active',
        currentTokenId: null,
        nextNumber: 16,
        tokens: libraryTokens,
      },
      {
        id: 'queue-lab-support',
        serviceId: 'lab-support',
        status: 'paused',
        currentTokenId: labTokens[1].id,
        nextNumber: 7,
        tokens: labTokens,
      },
    ],
    updatedAt: Date.now(),
  };
}
