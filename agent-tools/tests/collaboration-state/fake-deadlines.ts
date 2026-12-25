import { setImmediate } from 'node:timers/promises';

import { type ScheduleDeadline } from '../../src/collaboration-state/comms-watch-errors';

/**
 * A deadline scheduler the test holds: nothing falls due until the test says so.
 */
export function fakeDeadlines(): {
  readonly schedule: ScheduleDeadline;
  /** Let the steps that can settle do so, then fire the one deadline left. */
  readonly fireNext: () => Promise<number>;
} {
  const pending = new Map<() => void, number>();
  return {
    schedule: (onDue, ms) => {
      pending.set(onDue, ms);
      return () => {
        pending.delete(onDue);
      };
    },
    fireNext: async () => {
      await setImmediate();
      const [next, ...others] = pending;
      if (next === undefined || others.length > 0) {
        throw new Error(`expected one pending deadline, found ${pending.size}`);
      }
      const [onDue, ms] = next;
      pending.delete(onDue);
      onDue();
      return ms;
    },
  };
}
