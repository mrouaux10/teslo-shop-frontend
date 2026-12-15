/**
 * Requests waiting for an answer, with the time each one started.
 *
 * It counts at the transport level, so every request is covered, whether it comes from a
 * query, a mutation or an upload. The "waking up the server" notice reads it.
 */
type Listener = () => void;

const pending = new Map<number, number>();
const listeners = new Set<Listener>();
let nextId = 0;

const notify = () => listeners.forEach((listener) => listener());

/** Registers a request that just started. Call the returned function when it settles. */
export function trackRequest(now = Date.now()): () => void {
  const id = nextId++;
  pending.set(id, now);
  notify();
  return () => {
    if (pending.delete(id)) notify();
  };
}

/** When the oldest request still waiting started, or null when nothing is pending. */
export function oldestPendingSince(): number | null {
  let oldest: number | null = null;
  for (const startedAt of pending.values()) {
    if (oldest === null || startedAt < oldest) oldest = startedAt;
  }
  return oldest;
}

export function subscribeToActivity(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
