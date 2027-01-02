/**
 * What the `plans` command prints of a check, word for word, and what every print shares.
 *
 * @packageDocumentation
 */

import type { PlanningGraph } from './build-graph.js';
import type { PlanCheck, PlanFault } from './check-plans.js';
import { inOrder } from './in-order.js';
import { placeName, type Place } from './places.js';
import { inPrintOrder } from './print-order.js';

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

/** A file by the title of its plan, where it has one. */
const titled = (title: string | undefined, place: string): string =>
  title === undefined ? place : `${title} (${place})`;

/** One fault on one line. */
function faultLine(fault: PlanFault): string {
  const { part, title, heldBy, rule, message, field } = fault;
  const place = fault.inWords ?? fault.place;
  const named = titled(title, place);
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

/** How many facts each relation made, also where it is none, so that one which has stopped is seen. */
export const printDerived = (derived: PlanningGraph['derived']): readonly string[] =>
  derived
    .map(({ name, quads }) =>
      onOneLine(
        `derived by ${name}: ${String(quads.length)} ${quads.length === 1 ? 'fact' : 'facts'}`,
      ),
    )
    .toSorted(inOrder);

const NO_RULE_RUN = 'No rule was run, and what waits for what is not known.';

/** The name of each rule that told of these, once, or nothing where there are none. */
const rulesOf = (faults: readonly PlanFault[]): string =>
  [...new Set(faults.map(({ rule }) => rule))].toSorted(inOrder).join(', ');

/**
 * Say under the errors which to mend first, where some are of files that could not be read whole. What is wrong on
 * main alone is told apart, since a mend here need not end it.
 */
function mendFirst(ofReading: readonly PlanFault[]): readonly string[] {
  const here = rulesOf(ofReading.filter(({ isOnMain }) => isOnMain !== true));
  const onMain = rulesOf(ofReading.filter(({ isOnMain }) => isOnMain === true));
  const lines = [
    here === ''
      ? ''
      : `Mend first what is told by ${here}. No rule sees what could not be read, so an error of another plan may follow from it.`,
    onMain === ''
      ? ''
      : `What is told by ${onMain} is wrong on main, and each such error says what ends it. No rule sees what could not be read there, so an error of another plan may follow from it.`,
  ].filter((line) => line !== '');
  return lines.length === 0 ? [] : ['', ...lines.map(onOneLine)];
}

/** Name each file that was read in part, since nothing more that is wrong in it is told. */
const inPartLines = (inPart: readonly Place[]): readonly string[] =>
  inPart.length === 0
    ? []
    : [
        'Each of these has a fault, and was read as far as it goes, so that the other plans are judged with what it says. Nothing else that is wrong in it is told until it is mended:',
        ...inPart
          .map(({ title, place }) => onOneLine(`- ${titled(title, place)}`))
          .toSorted(inOrder),
      ];

/** Name each file that the rules were given nothing of, so that it is not taken for one in which they found nothing. */
const outWholeLines = (out: readonly Place[]): readonly string[] =>
  out.length === 0
    ? []
    : [
        'Each of these has a fault, and was left out whole, so no rule has judged it:',
        ...out.map(({ title, place }) => onOneLine(`- ${titled(title, place)}`)).toSorted(inOrder),
      ];

/** Name what is linked with a file that could not be read whole, since what is found in it may follow from that. */
const linkedLines = (linked: readonly Place[]): readonly string[] =>
  linked.length === 0
    ? []
    : [
        'Each of these is linked with a file that could not be read whole, so it may have errors that are not its own, and may lack some that are:',
        ...linked.map(({ title, place }) => onOneLine(`- ${titled(title, place)}`)),
      ];

/**
 * The errors of a check, and under them what asks for a review, each under a heading with their
 * count. With no graph no plan is known to be above another. With no rule run nothing is known to
 * ask for a review.
 */
export function printCheck({
  rulesRan,
  faults,
  ofReading = [],
  readInPart = [],
  leftOutWhole = [],
  linkedWithUnread = [],
  toReview,
  graph,
}: PlanCheck): readonly string[] {
  const linesOf = (found: readonly PlanFault[]): readonly string[] =>
    (graph === undefined ? found.toSorted(byPlace) : inPrintOrder(found, graph, faultLine)).map(
      faultLine,
    );
  const errors = section('Errors', linesOf(faults));
  return rulesRan
    ? [
        ...errors,
        ...mendFirst(ofReading),
        ...inPartLines(readInPart),
        ...outWholeLines(leftOutWhole),
        ...linkedLines(linkedWithUnread),
        '',
        ...section('To review', linesOf(toReview)),
      ]
    : [...errors, '', NO_RULE_RUN];
}
