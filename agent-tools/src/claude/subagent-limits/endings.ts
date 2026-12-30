/**
 * When the host said that an agent had ended.
 *
 * @remarks
 * The host sends its notice each time that an agent stops, with the status `completed` also where the
 * agent only "is waiting on its own background work". Such an agent has not ended: it may wait for
 * something that never comes, and that is the fault that this check is for. So the status alone is no
 * sign of an end. Only words that are known to mean one count, and any others leave the agent running:
 * a change of the host's words then brings a report too many, and hides no agent.
 *
 * @packageDocumentation
 */

import type { HostText } from './rows.js';

const NOTICE = /<task-notification>.*?<\/task-notification>/gsu;
const TASK = /<task-id>([^<]+)<\/task-id>/u;
const STATUS = /<status>([^<]+)<\/status>/u;
const FINISHED = /<summary>[^<]* finished<\/summary>/u;

const CUT_OFF: ReadonlySet<string> = new Set(['failed', 'killed', 'stopped']);

/**
 * Find when each task ended.
 *
 * @param texts - What the host wrote into the transcripts of a session.
 * @returns For each task's id, the times of its ends in Unix milliseconds. A notice is written again
 *   when it is delivered, which may be after the agent was started anew, so its first time counts.
 */
export function endingsOf(texts: readonly HostText[]): ReadonlyMap<string, readonly number[]> {
  const endings = new Map<string, number[]>();
  for (const [notice, at] of firstTimesOf(texts)) {
    const task = TASK.exec(notice)?.[1];
    if (task !== undefined && saysEnded(notice)) {
      endings.set(task, [...(endings.get(task) ?? []), at]);
    }
  }
  return endings;
}

/** Each notice, with the first time that it was written. */
function firstTimesOf(texts: readonly HostText[]): ReadonlyMap<string, number> {
  const firstTimes = new Map<string, number>();
  for (const { at, text } of texts) {
    for (const [notice] of text.matchAll(NOTICE)) {
      firstTimes.set(notice, Math.min(at, firstTimes.get(notice) ?? at));
    }
  }
  return firstTimes;
}

function saysEnded(notice: string): boolean {
  const status = STATUS.exec(notice)?.[1] ?? '';
  return CUT_OFF.has(status) || (status === 'completed' && FINISHED.test(notice));
}
