/**
 * Writes the joined findings out for the agents that read them.
 *
 * @packageDocumentation
 */

import type { JoinedFinding } from './join-findings.js';
import { linesOf } from './split-text.js';
import { headingsAbove, paragraphRound } from './text-context.js';

/** One finding with its id and the name of the text that it is from. */
export interface NamedFinding extends Omit<JoinedFinding, 'overlaps'> {
  readonly id: string;
  readonly text: string;
  /** The ids of the findings whose quotations overlap with this one's. */
  readonly mayMatch: readonly string[];
}

/** Quotations further apart than this are shown at the first of them. */
const MOST_LINES = 40;

const flat = (text: string): string => text.replaceAll(/\s+/g, ' ').trim();

function seen({ seenBy, couldSee }: NamedFinding): string {
  return couldSee === null
    ? `seen by ${seenBy.length}`
    : `seen by ${seenBy.length} of ${Math.max(couldSee, seenBy.length)}`;
}

function quotationNote({ quotation, differs, leftOut }: NamedFinding): string {
  if (quotation !== 'altered') {
    return `quotation ${quotation}`;
  }
  const notes = [
    ...(differs.length === 0 ? [] : [`not in the text: ${differs.join(', ')}`]),
    ...(leftOut.length === 0 ? [] : [`left out of the quotation: ${leftOut.join(', ')}`]),
  ];
  return `quotation altered, ${notes.join('; ') || 'in the order of the words'}`;
}

const stepsOf = (steps: readonly string[] | undefined): readonly string[] =>
  steps === undefined ? [] : [`steps: ${steps.map(flat).join(' / ')}`];

type Wording = Pick<NamedFinding, 'appliesWhen' | 'changedLater'>;

/** The parts that only a duty or only a decision has. */
const partsOfKind = ({ appliesWhen, changedLater }: Wording): readonly string[] => [
  ...(appliesWhen === undefined ? [] : [`applies when: ${flat(appliesWhen)}`]),
  ...(changedLater === undefined ? [] : [`changed later: ${flat(changedLater)}`]),
];

type FullWording = Wording & Pick<NamedFinding, 'finding' | 'limit' | 'steps'>;

const said = (wording: FullWording): string =>
  [
    `${flat(wording.finding)} (limit: ${flat(wording.limit)})`,
    ...stepsOf(wording.steps),
    ...partsOfKind(wording),
  ].join('; ');

/** The wordings of the other scans that found it, each one once, where they differ. */
function otherWordings({ alsoSaid, ...one }: NamedFinding): readonly string[] {
  return [...new Set(alsoSaid.map(said))]
    .filter((wording) => wording !== said(one))
    .map((wording) => `also worded: ${wording}`);
}

/** One finding on one line, with its other wordings where more than one scan found it. */
export function findingLine(one: NamedFinding): string {
  const quoted = one.quotes.map((quote) => `«${flat(quote)}»`).join(' + ');
  return [
    one.id,
    one.text,
    one.kind,
    flat(one.finding),
    ...stepsOf(one.steps),
    `limit: ${flat(one.limit)}`,
    ...partsOfKind(one),
    `under: ${flat(one.leadIn)}`,
    `${seen(one)}, ${quotationNote(one)}`,
    `quoted: ${quoted}`,
    ...(one.mayMatch.length === 0 ? [] : [`may match: ${one.mayMatch.join(', ')}`]),
    ...otherWordings(one),
  ].join(' | ');
}

/** The findings of one text, each group under the paragraph that it was taken from. */
export function findingsInPlace(
  name: string,
  text: string,
  findings: readonly NamedFinding[],
): readonly string[] {
  const lines = linesOf(text).map((line) => line.trimEnd());
  const blocks: { first: number; last: number; findings: NamedFinding[] }[] = [];
  for (const one of findings) {
    const open = blocks.at(-1);
    if (one.firstLine !== null && one.lastLine !== null) {
      const near = one.lastLine - one.firstLine <= MOST_LINES;
      const round = paragraphRound(lines, one.firstLine, near ? one.lastLine : one.firstLine);
      if (open !== undefined && round.first <= open.last) {
        open.last = Math.max(open.last, round.last);
        open.findings.push(one);
      } else {
        blocks.push({ ...round, findings: [one] });
      }
    }
  }
  const homeless = findings.filter((one) => one.firstLine === null).map(findingLine);
  return [
    ...blocks.map(({ first, last, findings: held }) =>
      [
        `## ${name}, lines ${first} to ${last}`,
        `Under: ${headingsAbove(lines, first - 1).join(' > ') || 'no heading'}`,
        ...lines.slice(first - 1, last).map((line) => `> ${line}`),
        'Findings:',
        ...held.map(findingLine),
      ].join('\n'),
    ),
    ...(homeless.length === 0
      ? []
      : [[`## ${name}, words quoted that are not in the text`, ...homeless].join('\n')]),
  ];
}

/** Share blocks out over files, in their order, none over the size unless one block is. */
export function intoFiles(blocks: readonly string[], size: number): readonly string[] {
  const files: string[] = [];
  for (const block of blocks) {
    const open = files.at(-1);
    if (open !== undefined && open.length + block.length + 2 <= size) {
      files[files.length - 1] = `${open}\n${block}\n`;
    } else {
      files.push(`${block}\n`);
    }
  }
  return files;
}
