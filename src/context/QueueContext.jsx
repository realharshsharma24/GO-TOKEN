import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import {
  STORAGE_KEY,
  isValidState,
  loadState,
  resetToDemoState,
  saveState,
} from '../storage/queueStorage';
import {
  callNextToken,
  cancelVisitorToken,
  clearQueue,
  completeCurrentToken,
  createServiceAndQueue,
  dismissVisitorToken,
  getQueueByServiceId,
  getQueueMetrics,
  getServiceById,
  getVisitorTokenDetails,
  issueToken,
  recallToken,
  setActiveOperatorService,
  setQueueStatus,
  skipCurrentToken,
  skipWaitingToken,
} from '../services/queueEngine';

export const QueueContext = createContext(null);

export function QueueProvider({ children }) {
  const [boot] = useState(() => loadState());
  const [state, setState] = useState(boot.state);
  const [storageWarning, setStorageWarning] = useState(() => {
    if (!boot.storageAvailable) {
      return 'Browser storage is unavailable. Queue changes will stay active in memory for this session.';
    }
    if (boot.recoveredFromError) {
      return 'Previous saved queue data appeared corrupted and was safely restored to defaults.';
    }
    return null;
  });
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const commitState = useCallback((nextState) => {
    setState(nextState);
    const saved = saveState(nextState);
    if (!saved) {
      setStorageWarning('Could not persist to localStorage; running in session memory.');
    }
  }, []);

  // Cross-tab synchronization so Operator, Visitor, and TV Board tabs stay live
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key !== STORAGE_KEY || !event.newValue) return;
      try {
        const parsed = JSON.parse(event.newValue);
        if (isValidState(parsed)) {
          setState(parsed);
        }
      } catch {
        // Ignore malformed external storage events
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const runAction = useCallback(
    (result, successMessage) => {
      if (result.error) {
        addToast(result.error, 'error');
        return { ok: false, error: result.error, code: result.code };
      }
      commitState(result.nextState);
      if (successMessage) {
        addToast(successMessage, 'success');
      }
      return { ok: true, ...result };
    },
    [addToast, commitState]
  );

  const actions = useMemo(
    () => ({
      takeToken: (serviceId, options) => {
        const result = issueToken(state, serviceId, options);
        return runAction(
          result,
          result.token ? `Token ${result.token.number} issued` : null
        );
      },

      cancelToken: (tokenId) => {
        const result = cancelVisitorToken(state, tokenId);
        return runAction(result, 'Token cancelled');
      },

      dismissToken: () => {
        const result = dismissVisitorToken(state);
        commitState(result.nextState);
      },

      callNext: (serviceId) => {
        const result = callNextToken(state, serviceId);
        return runAction(
          result,
          result.calledToken ? `Now serving ${result.calledToken.number}` : null
        );
      },

      completeCurrent: (serviceId) => {
        const result = completeCurrentToken(state, serviceId);
        return runAction(
          result,
          result.completedToken ? `Token ${result.completedToken.number} marked served` : null
        );
      },

      skipCurrent: (serviceId) => {
        const result = skipCurrentToken(state, serviceId);
        return runAction(
          result,
          result.skippedToken ? `Token ${result.skippedToken.number} skipped` : null
        );
      },

      skipWaiting: (serviceId, tokenId) => {
        const result = skipWaitingToken(state, serviceId, tokenId);
        return runAction(
          result,
          result.skippedToken ? `Token ${result.skippedToken.number} skipped` : null
        );
      },

      recall: (serviceId, specificTokenId = null) => {
        const result = recallToken(state, serviceId, specificTokenId);
        const msg =
          result.recalledToken && result.mode === 're-announced'
            ? `Recalled ${result.recalledToken.number}`
            : result.recalledToken
              ? `Brought ${result.recalledToken.number} back to counter`
              : null;
        return runAction(result, msg);
      },

      togglePauseQueue: (serviceId) => {
        const queue = getQueueByServiceId(state, serviceId);
        if (!queue) return { ok: false, error: 'Queue not found.' };
        const nextStatus = queue.status === 'paused' ? 'active' : 'paused';
        const result = setQueueStatus(state, serviceId, nextStatus);
        return runAction(
          result,
          nextStatus === 'paused' ? 'Queue paused' : 'Queue resumed'
        );
      },

      setQueueStatus: (serviceId, status) => {
        const result = setQueueStatus(state, serviceId, status);
        return runAction(result, `Queue set to ${status}`);
      },

      clearServiceQueue: (serviceId) => {
        const result = clearQueue(state, serviceId);
        return runAction(result, 'Queue cleared');
      },

      createService: (payload) => {
        const result = createServiceAndQueue(state, payload);
        return runAction(
          result,
          result.service ? `Opened ${result.service.name} queue` : null
        );
      },

      selectOperatorService: (serviceId) => {
        const result = setActiveOperatorService(state, serviceId);
        commitState(result.nextState);
      },

      resetDemoData: () => {
        const fresh = resetToDemoState();
        setState(fresh);
        addToast('Demo data restored', 'info');
      },
    }),
    [state, runAction, commitState, addToast]
  );

  const visitorDetails = useMemo(() => getVisitorTokenDetails(state), [state]);

  const value = useMemo(
    () => ({
      state,
      services: state.services,
      queues: state.queues,
      visitorDetails,
      storageWarning,
      dismissStorageWarning: () => setStorageWarning(null),
      toasts,
      dismissToast,
      addToast,
      getService: (id) => getServiceById(state, id),
      getQueue: (id) => getQueueByServiceId(state, id),
      getMetrics: (serviceId) => {
        const service = getServiceById(state, serviceId);
        const queue = getQueueByServiceId(state, serviceId);
        return getQueueMetrics(queue, service);
      },
      actions,
    }),
    [state, visitorDetails, storageWarning, toasts, dismissToast, addToast, actions]
  );

  return <QueueContext.Provider value={value}>{children}</QueueContext.Provider>;
}
