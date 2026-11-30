import { createDemoState } from '../data/demoData';

export const STORAGE_KEY = 'gotoken_app_state_v1';

/**
 * Checks whether localStorage can be read and written safely.
 */
export function isStorageAvailable() {
  try {
    const testKey = '__gotoken_storage_test__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

/**
 * Validates the shape of persisted state to protect against corrupted storage.
 */
export function isValidState(candidate) {
  if (!candidate || typeof candidate !== 'object') return false;
  if (!Array.isArray(candidate.services) || !Array.isArray(candidate.queues)) {
    return false;
  }
  const hasValidQueues = candidate.queues.every(
    (q) =>
      q &&
      typeof q.id === 'string' &&
      typeof q.serviceId === 'string' &&
      Array.isArray(q.tokens) &&
      typeof q.nextNumber === 'number'
  );
  const hasValidServices = candidate.services.every(
    (s) => s && typeof s.id === 'string' && typeof s.name === 'string' && typeof s.prefix === 'string'
  );
  return hasValidQueues && hasValidServices;
}

/**
 * Loads application state from localStorage, falling back to demo seed data
 * if empty or corrupted.
 */
export function loadState() {
  const storageAvailable = isStorageAvailable();
  if (!storageAvailable) {
    return {
      state: createDemoState(),
      storageAvailable: false,
      recoveredFromError: false,
    };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createDemoState();
      saveState(initial);
      return {
        state: initial,
        storageAvailable: true,
        recoveredFromError: false,
      };
    }

    const parsed = JSON.parse(raw);
    if (!isValidState(parsed)) {
      const fallback = createDemoState();
      saveState(fallback);
      return {
        state: fallback,
        storageAvailable: true,
        recoveredFromError: true,
      };
    }

    return {
      state: parsed,
      storageAvailable: true,
      recoveredFromError: false,
    };
  } catch {
    const fallback = createDemoState();
    saveState(fallback);
    return {
      state: fallback,
      storageAvailable: true,
      recoveredFromError: true,
    };
  }
}

/**
 * Persists application state to localStorage.
 */
export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

/**
 * Resets persisted state back to the initial sample/demo state.
 */
export function resetToDemoState() {
  const freshDemo = createDemoState();
  saveState(freshDemo);
  return freshDemo;
}

/**
 * Removes persisted GoToken state from localStorage.
 */
export function clearStoredState() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
