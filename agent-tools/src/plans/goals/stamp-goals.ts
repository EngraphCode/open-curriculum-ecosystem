/**
 * The mark of the signed text, written into a file of goals where a signature waits for it.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import { readTurtle } from '../read-turtle.js';
import { saidIn } from '../turtle-subjects.js';
import { PLAN } from '../vocabulary.js';
import { markOfSigned } from './goal-marks.js';

/** What stands in a file for a mark that is still to be written. */
const OPEN = 'new';

/** A mark that is still to be written, as it is typed: with a prefix or with the whole address. */
const OPEN_MARK = /(signedMark>?\s+)"new"/gu;

/**
 * Write the mark of the present text in the place of each `plan:signedMark "new"`. Every other mark
 * stays as it is, so that a text that has changed since it was signed is still told.
 */
export function stampGoals(text: string): Result<string, string> {
  const read = readTurtle([{ path: 'the file of goals', text }]);
  if (!read.ok) {
    return err(read.error.message);
  }
  const said = saidIn(read.value);
  // The statements stand in the order in which the file has them.
  const waiting = read.value
    .filter(
      ({ predicate, object }) => predicate.value === `${PLAN}signedMark` && object.value === OPEN,
    )
    .map(({ subject }) => markOfSigned(said, subject.value));
  const typed = text.match(OPEN_MARK)?.length ?? 0;
  if (typed !== waiting.length) {
    return err(
      `The file has ${String(waiting.length)} signatures that wait for their mark, and ${String(typed)} places typed as \`plan:signedMark "new"\`. Type each so, and once.`,
    );
  }
  const marks = waiting.values();
  return ok(
    text.replaceAll(OPEN_MARK, (all, before: string) => `${before}"${marks.next().value ?? all}"`),
  );
}
