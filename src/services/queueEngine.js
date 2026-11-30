import { formatTokenNumber } from '../utils/formatters';

/**
 * Pure queue operations and deterministic wait calculations.
 */

export function getServiceById(state, serviceId) {
  return state.services.find((s) => s.id === serviceId) || null;
}

export function getQueueByServiceId(state, serviceId) {
  return state.queues.find((q) => q.serviceId === serviceId) || null;
}

export function getQueueMetrics(queue, service) {
  if (!queue || !service) {
    return {
      currentToken: null,
      waitingTokens: [],
      skippedTokens: [],
      servedTokens: [],
      cancelledTokens: [],
      waitingCount: 0,
      servedCount: 0,
      averageWaitMinutes: service?.avgServiceMinutes ?? 4,
      estimatedWaitForNewToken: 0,
    };
  }

  const tokens = queue.tokens || [];
  const currentToken = queue.currentTokenId
    ? tokens.find((t) => t.id === queue.currentTokenId && t.status === 'serving') || null
    : null;

  const waitingTokens = tokens.filter((t) => t.status === 'waiting');
  const skippedTokens = tokens.filter((t) => t.status === 'skipped');
  const servedTokens = tokens.filter((t) => t.status === 'served');
  const cancelledTokens = tokens.filter((t) => t.status === 'cancelled');

  // Deterministic average wait calculation from completed/called tokens,
  // falling back to the service's configured average service time.
  const measuredTokens = tokens.filter(
    (t) => (t.status === 'served' || t.status === 'serving') && t.calledAt && t.createdAt
  );

  let averageWaitMinutes = service.avgServiceMinutes || 4;
  if (measuredTokens.length > 0) {
    const totalWaitMs = measuredTokens.reduce(
      (sum, t) => sum + Math.max(60000, t.calledAt - t.createdAt),
      0
    );
    averageWaitMinutes = Math.max(1, Math.round(totalWaitMs / measuredTokens.length / 60000));
  }

  const waitingCount = waitingTokens.length;
  const serviceMinutes = service.avgServiceMinutes || 4;
  // If someone is currently serving, factor that in gently, otherwise people ahead * serviceMinutes
  const effectiveAhead = currentToken ? waitingCount + 1 : waitingCount;
  const estimatedWaitForNewToken = effectiveAhead * serviceMinutes;

  return {
    currentToken,
    waitingTokens,
    skippedTokens,
    servedTokens,
    cancelledTokens,
    waitingCount,
    servedCount: servedTokens.length,
    averageWaitMinutes,
    estimatedWaitForNewToken,
  };
}

export function getVisitorTokenDetails(state) {
  if (!state.visitorTokenId) return null;

  for (const queue of state.queues) {
    const token = queue.tokens.find((t) => t.id === state.visitorTokenId);
    if (token) {
      const service = getServiceById(state, queue.serviceId);
      if (!service) return null;

      const metrics = getQueueMetrics(queue, service);
      const waitingIndex = metrics.waitingTokens.findIndex((t) => t.id === token.id);
      const isServing = token.status === 'serving' && queue.currentTokenId === token.id;

      // People ahead = waiting tokens before visitor + 1 if another token is currently being served
      let peopleAhead = 0;
      if (token.status === 'waiting') {
        const aheadInLine = waitingIndex >= 0 ? waitingIndex : 0;
        peopleAhead = aheadInLine + (metrics.currentToken ? 1 : 0);
      }

      const estimatedWaitMinutes =
        token.status === 'waiting'
          ? peopleAhead * (service.avgServiceMinutes || 4)
          : 0;

      return {
        token,
        service,
        queue,
        currentToken: metrics.currentToken,
        waitingTokens: metrics.waitingTokens,
        peopleAhead,
        waitingIndex,
        estimatedWaitMinutes,
        isMyTurn: isServing,
      };
    }
  }

  return null;
}

export function hasActiveVisitorToken(state) {
  const details = getVisitorTokenDetails(state);
  if (!details) return false;
  return details.token.status === 'waiting' || details.token.status === 'serving';
}

function updateQueue(state, serviceId, updater) {
  return {
    ...state,
    isDemoSeed: false,
    updatedAt: Date.now(),
    queues: state.queues.map((q) => (q.serviceId === serviceId ? updater(q) : q)),
  };
}

export function issueToken(state, serviceId, { replaceExisting = false } = {}) {
  const service = getServiceById(state, serviceId);
  const queue = getQueueByServiceId(state, serviceId);

  if (!service || !queue) {
    return { nextState: state, error: 'Selected service queue does not exist.' };
  }

  if (queue.status === 'closed') {
    return { nextState: state, error: `${service.name} queue is currently closed.` };
  }

  if (queue.status === 'paused') {
    return {
      nextState: state,
      error: `${service.name} queue is temporarily paused. Please wait until it resumes.`,
    };
  }

  const activeVisitor = getVisitorTokenDetails(state);
  if (
    activeVisitor &&
    (activeVisitor.token.status === 'waiting' || activeVisitor.token.status === 'serving') &&
    !replaceExisting
  ) {
    return {
      nextState: state,
      error: `You already hold an active token (${activeVisitor.token.number} for ${activeVisitor.service.name}).`,
      code: 'DUPLICATE_TOKEN',
    };
  }

  let workingState = state;
  if (
    replaceExisting &&
    activeVisitor &&
    (activeVisitor.token.status === 'waiting' || activeVisitor.token.status === 'serving')
  ) {
    const cancelledRes = cancelVisitorToken(workingState, activeVisitor.token.id);
    workingState = cancelledRes.nextState;
  }

  const targetQueue = getQueueByServiceId(workingState, serviceId);
  const nextSeq = targetQueue.nextNumber || 1;
  const tokenNumber = formatTokenNumber(service.prefix, nextSeq);
  const newToken = {
    id: `${serviceId}-${nextSeq}-${Date.now().toString(36)}`,
    number: tokenNumber,
    serviceId,
    status: 'waiting',
    createdAt: Date.now(),
    calledAt: null,
    completedAt: null,
    recalledAt: null,
  };

  const nextState = {
    ...updateQueue(workingState, serviceId, (q) => ({
      ...q,
      nextNumber: nextSeq + 1,
      tokens: [...q.tokens, newToken],
    })),
    visitorTokenId: newToken.id,
  };

  return { nextState, token: newToken };
}

export function cancelVisitorToken(state, tokenId) {
  const targetId = tokenId || state.visitorTokenId;
  if (!targetId) {
    return { nextState: state, error: 'No active token found to cancel.' };
  }

  let found = false;
  const now = Date.now();

  const nextQueues = state.queues.map((q) => {
    const idx = q.tokens.findIndex((t) => t.id === targetId);
    if (idx === -1) return q;

    found = true;
    const targetToken = q.tokens[idx];
    if (targetToken.status === 'served' || targetToken.status === 'cancelled') {
      return q;
    }

    const updatedTokens = q.tokens.map((t) =>
      t.id === targetId ? { ...t, status: 'cancelled', completedAt: now } : t
    );

    return {
      ...q,
      currentTokenId: q.currentTokenId === targetId ? null : q.currentTokenId,
      tokens: updatedTokens,
    };
  });

  if (!found) {
    return { nextState: state, error: 'Token could not be located.' };
  }

  return {
    nextState: {
      ...state,
      isDemoSeed: false,
      updatedAt: now,
      queues: nextQueues,
    },
  };
}

export function dismissVisitorToken(state) {
  return {
    nextState: {
      ...state,
      visitorTokenId: null,
      updatedAt: Date.now(),
    },
  };
}

export function callNextToken(state, serviceId) {
  const queue = getQueueByServiceId(state, serviceId);
  const service = getServiceById(state, serviceId);
  if (!queue || !service) {
    return { nextState: state, error: 'Queue not found.' };
  }

  if (queue.status === 'paused') {
    return { nextState: state, error: 'Resume the queue before calling the next token.' };
  }

  if (queue.status === 'closed') {
    return { nextState: state, error: 'Open the queue before calling tokens.' };
  }

  const waiting = queue.tokens.filter((t) => t.status === 'waiting');
  if (waiting.length === 0) {
    return { nextState: state, error: 'No waiting tokens in this queue.' };
  }

  const nextToken = waiting[0];
  const now = Date.now();

  const nextState = updateQueue(state, serviceId, (q) => ({
    ...q,
    currentTokenId: nextToken.id,
    tokens: q.tokens.map((t) => {
      if (t.id === q.currentTokenId && t.status === 'serving') {
        return { ...t, status: 'served', completedAt: now };
      }
      if (t.id === nextToken.id) {
        return { ...t, status: 'serving', calledAt: now, recalledAt: null };
      }
      return t;
    }),
  }));

  return { nextState, calledToken: nextToken };
}

export function completeCurrentToken(state, serviceId) {
  const queue = getQueueByServiceId(state, serviceId);
  if (!queue) return { nextState: state, error: 'Queue not found.' };

  if (!queue.currentTokenId) {
    return { nextState: state, error: 'No token is currently being served.' };
  }

  const now = Date.now();
  const completed = queue.tokens.find((t) => t.id === queue.currentTokenId);

  const nextState = updateQueue(state, serviceId, (q) => ({
    ...q,
    currentTokenId: null,
    tokens: q.tokens.map((t) =>
      t.id === q.currentTokenId ? { ...t, status: 'served', completedAt: now } : t
    ),
  }));

  return { nextState, completedToken: completed };
}

export function skipCurrentToken(state, serviceId) {
  const queue = getQueueByServiceId(state, serviceId);
  if (!queue) return { nextState: state, error: 'Queue not found.' };

  if (!queue.currentTokenId) {
    return { nextState: state, error: 'No token is currently being served.' };
  }

  const now = Date.now();
  const skipped = queue.tokens.find((t) => t.id === queue.currentTokenId);

  const nextState = updateQueue(state, serviceId, (q) => ({
    ...q,
    currentTokenId: null,
    tokens: q.tokens.map((t) =>
      t.id === q.currentTokenId ? { ...t, status: 'skipped', completedAt: now } : t
    ),
  }));

  return { nextState, skippedToken: skipped };
}

export function skipWaitingToken(state, serviceId, tokenId) {
  const queue = getQueueByServiceId(state, serviceId);
  if (!queue) return { nextState: state, error: 'Queue not found.' };

  const target = queue.tokens.find((t) => t.id === tokenId && t.status === 'waiting');
  if (!target) return { nextState: state, error: 'Waiting token not found.' };

  const now = Date.now();
  const nextState = updateQueue(state, serviceId, (q) => ({
    ...q,
    tokens: q.tokens.map((t) =>
      t.id === tokenId ? { ...t, status: 'skipped', completedAt: now } : t
    ),
  }));

  return { nextState, skippedToken: target };
}

export function recallToken(state, serviceId, specificTokenId = null) {
  const queue = getQueueByServiceId(state, serviceId);
  if (!queue) return { nextState: state, error: 'Queue not found.' };

  if (queue.status === 'paused' || queue.status === 'closed') {
    return { nextState: state, error: 'Queue must be active to recall a token.' };
  }

  const now = Date.now();

  // Case 1: Recalling a specific skipped token (brings it to current serving)
  if (specificTokenId) {
    const skipped = queue.tokens.find(
      (t) => t.id === specificTokenId && t.status === 'skipped'
    );
    if (!skipped) {
      return { nextState: state, error: 'Skipped token not found.' };
    }

    const nextState = updateQueue(state, serviceId, (q) => ({
      ...q,
      currentTokenId: skipped.id,
      tokens: q.tokens.map((t) => {
        if (t.id === q.currentTokenId && t.status === 'serving') {
          return { ...t, status: 'served', completedAt: now };
        }
        if (t.id === skipped.id) {
          return {
            ...t,
            status: 'serving',
            calledAt: t.calledAt || now,
            completedAt: null,
            recalledAt: now,
          };
        }
        return t;
      }),
    }));

    return { nextState, recalledToken: skipped, mode: 'skipped-recalled' };
  }

  // Case 2: Re-announcing currently serving token
  if (queue.currentTokenId) {
    const current = queue.tokens.find(
      (t) => t.id === queue.currentTokenId && t.status === 'serving'
    );
    if (current) {
      const nextState = updateQueue(state, serviceId, (q) => ({
        ...q,
        tokens: q.tokens.map((t) =>
          t.id === current.id ? { ...t, recalledAt: now } : t
        ),
      }));
      return { nextState, recalledToken: current, mode: 're-announced' };
    }
  }

  // Case 3: No current token, recall most recently skipped token
  const skippedList = queue.tokens.filter((t) => t.status === 'skipped');
  if (skippedList.length > 0) {
    const lastSkipped = skippedList[skippedList.length - 1];
    return recallToken(state, serviceId, lastSkipped.id);
  }

  return { nextState: state, error: 'No active or skipped token to recall.' };
}

export function setQueueStatus(state, serviceId, status) {
  const queue = getQueueByServiceId(state, serviceId);
  if (!queue) return { nextState: state, error: 'Queue not found.' };

  if (!['active', 'paused', 'closed'].includes(status)) {
    return { nextState: state, error: 'Invalid queue status.' };
  }

  const nextState = updateQueue(state, serviceId, (q) => ({
    ...q,
    status,
  }));

  return { nextState };
}

export function clearQueue(state, serviceId) {
  const queue = getQueueByServiceId(state, serviceId);
  if (!queue) return { nextState: state, error: 'Queue not found.' };

  const visitorStillInClearedQueue = queue.tokens.some(
    (t) => t.id === state.visitorTokenId
  );

  const nextState = {
    ...updateQueue(state, serviceId, (q) => ({
      ...q,
      currentTokenId: null,
      nextNumber: 1,
      tokens: [],
    })),
    visitorTokenId: visitorStillInClearedQueue ? null : state.visitorTokenId,
  };

  return { nextState };
}

export function createServiceAndQueue(
  state,
  { name, prefix, description, avgServiceMinutes, deskLabel }
) {
  const cleanName = (name || '').trim();
  const cleanPrefix = (prefix || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3);

  if (!cleanName) {
    return { nextState: state, error: 'Service name is required.' };
  }
  if (!cleanPrefix) {
    return { nextState: state, error: 'Token prefix (e.g. C, R, S) is required.' };
  }

  const duplicatePrefix = state.services.some(
    (s) => s.prefix.toUpperCase() === cleanPrefix
  );
  if (duplicatePrefix) {
    return {
      nextState: state,
      error: `Prefix "${cleanPrefix}" is already used by another service.`,
    };
  }

  const slugBase = cleanName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const id = `${slugBase || 'service'}-${Date.now().toString(36).slice(-4)}`;

  const newService = {
    id,
    name: cleanName,
    prefix: cleanPrefix,
    description: (description || 'General counter queue and assistance').trim(),
    avgServiceMinutes: Math.max(1, Math.min(60, Number(avgServiceMinutes) || 4)),
    deskLabel: (deskLabel || `Counter ${state.services.length + 1}`).trim(),
    icon: 'layers',
  };

  const newQueue = {
    id: `queue-${id}`,
    serviceId: id,
    status: 'active',
    currentTokenId: null,
    nextNumber: 1,
    tokens: [],
  };

  return {
    nextState: {
      ...state,
      isDemoSeed: false,
      activeOperatorServiceId: id,
      services: [...state.services, newService],
      queues: [...state.queues, newQueue],
      updatedAt: Date.now(),
    },
    service: newService,
  };
}

export function setActiveOperatorService(state, serviceId) {
  if (!getServiceById(state, serviceId)) return { nextState: state };
  return {
    nextState: {
      ...state,
      activeOperatorServiceId: serviceId,
    },
  };
}
