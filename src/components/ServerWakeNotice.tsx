import { useEffect, useState, useSyncExternalStore } from 'react';

import { oldestPendingSince, subscribeToActivity } from '../api/activity';
import styles from './ServerWakeNotice.module.css';
import { Spinner } from './ui/Spinner';

/** A warm API answers in about a second; past this, it is most likely waking up. */
export const WAKE_NOTICE_AFTER_SECONDS = 4;

/** Whole seconds since `since`, updated every second. 0 while nothing is pending. */
function useSecondsSince(since: number | null): number {
  const [tick, setTick] = useState<{ since: number; seconds: number } | null>(null);

  useEffect(() => {
    if (since === null) return;
    const id = setInterval(() => {
      setTick({ since, seconds: Math.floor((Date.now() - since) / 1000) });
    }, 1000);
    return () => clearInterval(id);
  }, [since]);

  // A reading from an earlier request doesn't count for this one.
  return tick && tick.since === since ? tick.seconds : 0;
}

/**
 * The API runs on Render's free plan, which sleeps after 15 idle minutes. The first
 * request after that takes about a minute, and without a word about it the app looks broken.
 */
export function ServerWakeNotice() {
  const since = useSyncExternalStore(subscribeToActivity, oldestPendingSince);
  const seconds = useSecondsSince(since);
  const visible = since !== null && seconds >= WAKE_NOTICE_AFTER_SECONDS;

  // The status region stays mounted so screen readers announce what appears inside it.
  return (
    <div className={styles.region} role="status">
      {visible && (
        <div className={styles.notice}>
          <Spinner className={styles.spinner} />
          <div className={styles.text}>
            <p className={styles.title}>Waking up the server…</p>
            <p className={styles.detail}>
              The API runs on a free plan that sleeps when nobody uses it. The first request can
              take up to a minute; after that, everything is fast.
            </p>
          </div>
          <span className={styles.seconds} aria-hidden="true">
            {seconds}s
          </span>
        </div>
      )}
    </div>
  );
}
