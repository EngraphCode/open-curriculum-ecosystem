/**
 * What the `plans` command prints of a check, word for word, and what every print shares.
 *
 * @packageDocumentation
 */

import type { PlanningGraph } from './build-graph.js';
import type { Causes } from './causes.js';
import type { PlanCheck, PlanFault } from './check-plans.js';
import { inOrder } from './in-order.js';
import { placeName } from './places.js';

/** What breaks a line, moves the cursor, or turns the text after it round. */
const NOT_PRINTED = /[\p{Cc}\p{Zl}\p{Zp}\u202a-\u202e\u2066-\u2069]/gu;

const ESCAPES: ReadonlyMap<string, string> = new Map([
  ['\n', String.raw`\n`],
  ['\r', String.raw`\r`],
  ['\t', String.raw`\t`],
]);

/**
 * A text as one printed line, with each character that would break it escaped.
 *
 * A line that holds a text from a plan goes through here as a whole, so that no
 * plan can put a line of its own into a print.
 */
export function onOneLine(text: string): string {
  return text.replaceAll(
    NOT_PRINTED,
    (character) =>
      ESCAPES.get(character) ?? String.raw`\u{${(character.codePointAt(0) ?? 0).toString(16)}}`,
  );
}

/** One fault on one line. */
function faultLine(fault: PlanFault): string {
  const { part, title, heldBy, rule, message, field } = fault;
  const place = fault.inWords ?? fault.place;
  const named = title === undefined ? place : `${title} (${place})`;
  const inFile = part === undefined ? '' : ` at ${part}`;
  const plan = placeName({
    place: `${named}${inFile}`,
    ...(heldBy !== undefined && { heldBy }),
  });
  const at = field === undefined ? '' : ` [${field}]`;
  return onOneLine(`- ${plan}: ${rule}: ${message}${at}`);
}

/** A heading with its count, and its lines, or `none` under it. */
export function section(
  title: string,
  lines: readonly string[],
  count = String(lines.length),
): readonly string[] {
  return [`${title} (${count})`, ...(lines.length === 0 ? ['none'] : lines)];
}

const byPlace = (a: PlanFault, b: PlanFault): number =>
  inOrder(a.place, b.place) || inOrder(faultLine(a), faultLine(b));

/** Each fault that follows from nothing, the one with the most that follow first, and those under it. */
function faultLines(faults: readonly PlanFault[], causes: Causes): readonly string[] {
  const under = (cause: PlanFault): readonly PlanFault[] =>
    faults.filter((fault) => causes.get(fault) === cause).toSorted(byPlace);
  return faults
    .filter((fault) => !causes.has(fault))
    .map((cause) => ({ cause, following: under(cause) }))
    .toSorted((a, b) => b.following.length - a.following.length || byPlace(a.cause, b.cause))
    .flatMap(({ cause, following }) => [
      faultLine(cause),
      ...(following.length === 0
        ? []
        : [
            `  Mend that first. What follows from it, and ends with it (${String(following.length)}):`,
          ]),
      ...following.map((fault) => `  ${faultLine(fault)}`),
    ]);
}

/** How many facts each relation made, also where it is none, so that one which has stopped is seen. */
export const printDerived = (derived: PlanningGraph['derived']): readonly string[] =>
  derived
    .map(({ name, quads }) =>
      onOneLine(
        `derived by ${name}: ${String(quads.length)} ${quads.length === 1 ? 'fact' : 'facts'}`,
      ),
    )
    .toSorted(inOrder);

const NO_RULE_RUN = 'No rule was run, and which work is ready is not known.';

/** The errors of a check, under a heading with their count. */
export function printCheck(
  { rulesRan, faults }: PlanCheck,
  causes: Causes = new Map(),
): readonly string[] {
  const errors = section('Errors', faultLines(faults, causes), String(faults.length));
  return rulesRan ? errors : [...errors, '', NO_RULE_RUN];
}
