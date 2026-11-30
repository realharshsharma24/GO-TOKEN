/**
 * Formatting and deterministic calculation utilities for GoToken.
 */

export function formatTokenNumber(prefix, seq) {
  const padded = String(seq).padStart(2, '0');
  return `${prefix}-${padded}`;
}

export function formatWaitTime(minutes) {
  if (minutes === null || minutes === undefined || Number.isNaN(minutes)) {
    return '—';
  }
  if (minutes <= 0) {
    return 'Now';
  }
  if (minutes === 1) {
    return '~1 min';
  }
  if (minutes < 60) {
    return `~${Math.round(minutes)} min`;
  }
  const hrs = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  return mins > 0 ? `~${hrs}h ${mins}m` : `~${hrs}h`;
}

export function formatRelativeTime(timestamp, now = Date.now()) {
  if (!timestamp) return '—';
  const diffSec = Math.max(0, Math.floor((now - timestamp) / 1000));
  if (diffSec < 45) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return new Date(timestamp).toLocaleDateString();
}

export function formatClockTime(timestamp) {
  if (!timestamp) return '—';
  return new Date(timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}
