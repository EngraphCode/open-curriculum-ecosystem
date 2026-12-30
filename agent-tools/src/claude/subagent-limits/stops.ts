/**
 * When an agent was stopped by a call of `TaskStop`.
 *
 * @remarks
 * The host sends no notice when an agent is stopped that had ended its turn and only waited. The one
 * sign is the answer to the call, in the transcript of whoever made it. It counts only as the answer to
 * such a call, since an agent that prints a transcript has the same words in another tool's answer.
 *
 * @packageDocumentation
 */

import type { Moment } from './rows.js';

/** The tool that stops a task. */
export const STOP = 'TaskStop';

/** The end of one task, at a time in Unix milliseconds. */
export interface TaskEnd {
  readonly task: string;
  readonly at: number;
}

/** Find which tasks were stopped by the calls in one transcript, and when. */
export function stopsIn(moments: readonly Moment[]): readonly TaskEnd[] {
  const calls = new Set(
    moments
      .flatMap((moment) => (moment.kind === 'turn' ? moment.calls : []))
      .filter(({ name }) => name === STOP)
      .map(({ id }) => id),
  );
  return moments.flatMap((moment) =>
    moment.kind === 'answers'
      ? moment.answers.flatMap(({ callId, stopped }) =>
          stopped !== undefined && calls.has(callId) ? [{ task: stopped, at: moment.at }] : [],
        )
      : [],
  );
}
