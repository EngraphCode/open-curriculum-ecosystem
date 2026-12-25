/*
 * Bounded probes for the dev-server lifecycle: one HTTP reachability probe
 * and a deadline-bounded poll loop that its caller can stop early
 * (no-unbounded-host-load: every wait is bounded). Split from dev-server.ts
 * for module size.
 */
const POLL_MS = 1000;

/** The clock and timer the poll loop runs on. */
interface PollTiming {
  /** Epoch ms now. */
  readonly now: () => number;
  /** Run `wake` once `ms` have passed; the returned function cancels it. */
  readonly scheduleWake: (wake: () => void, ms: number) => () => void;
}

const REAL_TIMING: PollTiming = {
  now: () => Date.now(),
  scheduleWake: (wake, ms) => {
    const timer = setTimeout(wake, ms);
    return () => {
      clearTimeout(timer);
    };
  },
};

/** Whether anything answers HTTP on `base` within 2s. */
export async function responds(base: string): Promise<boolean> {
  try {
    await fetch(base, { signal: AbortSignal.timeout(2000) });
    return true;
  } catch {
    return false;
  }
}

/** Sleep `ms`, waking early when `signal` aborts. It never rejects, so
 *  there is no failure to catch: the abort is a wake-up, not an error. */
function wait(
  ms: number,
  signal: AbortSignal | undefined,
  scheduleWake: PollTiming['scheduleWake'],
): Promise<void> {
  return new Promise<void>((resolve) => {
    if (signal?.aborted === true) {
      resolve();
      return;
    }
    const wake = (): void => {
      cancel();
      signal?.removeEventListener('abort', wake);
      resolve();
    };
    const cancel = scheduleWake(wake, ms);
    signal?.addEventListener('abort', wake, { once: true });
  });
}

/** Poll `predicate` every POLL_MS until true, the bounded deadline passes,
 *  or `signal` aborts. `timing` defaults to the real clock and timer. */
export async function pollUntil(
  predicate: () => Promise<boolean>,
  deadlineMs: number,
  signal?: AbortSignal,
  timing: PollTiming = REAL_TIMING,
): Promise<boolean> {
  const start = timing.now();
  while (timing.now() - start < deadlineMs && signal?.aborted !== true) {
    if (await predicate()) {
      return true;
    }
    await wait(POLL_MS, signal, timing.scheduleWake);
  }
  return false;
}
