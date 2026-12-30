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

import { z } from 'zod';

import { parseJsonLine } from '../../core/parse-json-line.js';
import { momentsOf } from './rows.js';

const STOP = 'TaskStop';
const STOPPED = 'Successfully stopped task';

const stoppedAnswer = z.object({ message: z.string().startsWith(STOPPED), task_id: z.string() });

/** The end of one task, at a time in Unix milliseconds. */
export interface TaskEnd {
  readonly task: string;
  readonly at: number;
}

/** Read which tasks were stopped by the calls in a transcript, and when. */
export function stopsIn(transcript: string): readonly TaskEnd[] {
  // A main transcript is long, and few of its rows hold such a call or its answer.
  const rows = transcript
    .split('\n')
    .filter((line) => line.includes(`"${STOP}"`) || line.includes(STOPPED));
  const moments = momentsOf(rows.join('\n'));
  const calls = new Set(
    moments
      .flatMap((moment) => (moment.kind === 'turn' ? moment.calls : []))
      .filter(({ name }) => name === STOP)
      .map(({ id }) => id),
  );
  return moments.flatMap((moment) =>
    moment.kind === 'answers'
      ? moment.answers
          .filter(({ callId }) => calls.has(callId))
          .flatMap(({ text }) => {
            const answer = stoppedAnswer.safeParse(parseJsonLine(text)).data;
            return answer === undefined ? [] : [{ task: answer.task_id, at: moment.at }];
          })
      : [],
  );
}
