/**
 * When an agent ended: the host said so, or a call stopped it.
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

import { createHash } from 'node:crypto';

import { ownString } from './own-string.js';
import type { HostText } from './rows.js';
import type { TaskEnd } from './stops.js';

/** Words by which a row that holds a notice is known. */
export const NOTICE_MARK = '<task-notification>';

const NOTICE = /<task-notification>.*?<\/task-notification>/gsu;
const TASK = /<task-id>([^<]+)<\/task-id>/u;
const STATUS = /<status>([^<]+)<\/status>/u;
const FINISHED = /<summary>[^<]* finished<\/summary>/u;

const CUT_OFF: ReadonlySet<string> = new Set(['failed', 'killed', 'stopped']);

/** The end of a task by one notice of the host. */
export interface NoticedEnd extends TaskEnd {
  /** The same for each copy of the same notice. It stands for the notice, whose text may be long. */
  readonly notice: string;
}

/** The ends that one text of the host tells. */
export function noticedEndsIn({ at, text }: HostText): readonly NoticedEnd[] {
  return [...text.matchAll(NOTICE)].flatMap(([notice]) => {
    const task = TASK.exec(notice)?.[1];
    return task !== undefined && saysEnded(notice)
      ? [{ task: ownString(task), at, notice: createHash('sha256').update(notice).digest('hex') }]
      : [];
  });
}

/**
 * Find when each task ended.
 *
 * @param noticed - The ends that the host told, in all transcripts of a session, its own and those of
 *   its agents: an end is told to whoever started or stopped the task, and that may be another agent.
 * @param stops - The ends by a call, in the same transcripts.
 * @returns For each task's id, the times of its ends in Unix milliseconds. A notice is written again
 *   when it is delivered, which may be after the agent was started anew, so its first time counts.
 */
export function endingsOf(
  noticed: readonly NoticedEnd[],
  stops: readonly TaskEnd[],
): ReadonlyMap<string, readonly number[]> {
  const first = new Map<string, NoticedEnd>();
  for (const end of noticed) {
    if (end.at < (first.get(end.notice)?.at ?? Number.POSITIVE_INFINITY)) {
      first.set(end.notice, end);
    }
  }
  const endings = new Map<string, number[]>();
  for (const { task, at } of [...first.values(), ...stops]) {
    endings.set(task, [...(endings.get(task) ?? []), at]);
  }
  return endings;
}

function saysEnded(notice: string): boolean {
  const status = STATUS.exec(notice)?.[1] ?? '';
  return CUT_OFF.has(status) || (status === 'completed' && FINISHED.test(notice));
}
