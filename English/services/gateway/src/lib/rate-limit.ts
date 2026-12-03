/**
 * Minimal in-process fixed-window rate limiter.
 *
 * This is intentionally simple: it protects a single gateway process. When the
 * gateway is scaled horizontally, replace it with a shared Redis-backed limiter.
 */

/** Per-key counter state for the current window. */
type WindowState = {
  /** Epoch milliseconds when the current window started. */
  startedAt: number;
  /** Number of requests observed inside the current window. */
  count: number;
};

/** Upper bound of tracked keys before the map is pruned. */
const MAX_TRACKED_KEYS = 10_000;

/** Counters keyed by `route:clientIp`. */
const windows = new Map<string, WindowState>();

/**
 * Records a request and reports whether it is still inside the allowance.
 *
 * @param key Unique bucket identifier, usually `route:clientIp`.
 * @param now Current epoch milliseconds.
 * @param limit Maximum requests allowed per window.
 * @param windowMs Window length in milliseconds.
 * @returns `true` when the request may proceed.
 */
export function isRequestAllowed(
  key: string,
  now: number,
  limit: number,
  windowMs: number,
): boolean {
  if (windows.size > MAX_TRACKED_KEYS) {
    for (const [id, entry] of windows) {
      if (now - entry.startedAt > windowMs) windows.delete(id);
    }
    if (windows.size > MAX_TRACKED_KEYS) windows.clear();
  }

  const current = windows.get(key);
  if (!current || now - current.startedAt >= windowMs) {
    windows.set(key, { startedAt: now, count: 1 });
    return true;
  }

  current.count += 1;
  return current.count <= limit;
}

/** Clears all counters; used by tests to isolate cases. */
export function resetRateLimiter(): void {
  windows.clear();
}
