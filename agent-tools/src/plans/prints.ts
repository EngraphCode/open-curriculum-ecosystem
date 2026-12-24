/**
 * Expected prints: what the `plans` command has to print of a case, section by
 * section.
 *
 * The lines of a section have its heading, with its count, as the first.
 *
 * @packageDocumentation
 */

import type { PlanCheck, PlanFault } from './check-plans.js';
import type { TextFile } from './file-system.js';
import type { AnswerSections } from './print-answers.js';
import { printCheck } from './print.js';

/** The files of what is wrong. */
const FAULT_FILES: ReadonlySet<string> = new Set(['errors.txt', 'tripwires.txt']);

/** The files that may stand beside a case of a print, one for each section of the print. */
export const PRINT_FILES: readonly string[] = [
  ...FAULT_FILES,
  'in-progress.txt',
  'taken-long-ago.txt',
  'ready.txt',
  'not-ready.txt',
  'nobody-acting.txt',
  'map.txt',
];

/** Whether a print of an answer is among these, for which the answer queries are asked. */
export const expectsAnswer = (prints: readonly TextFile[]): boolean =>
  prints.some(({ path }) => !FAULT_FILES.has(path));

/** One section of a print, by the lines that it has to have. */
interface PrintedSection {
  readonly lines: readonly string[];
  /** Whether a line ends at the name of a rule, whose message is not compared. */
  readonly endsAtRule: boolean;
}

/** Each section that is printed, by the name of its file. One that the command leaves out is not here. */
type PrintedSections = ReadonlyMap<string, PrintedSection>;

/** A fault without what stands after its rule in the print. */
function upToRule({ place, part, title, heldBy, rule, severity }: PlanFault): PlanFault {
  return {
    place,
    rule,
    severity,
    message: '',
    ...(part !== undefined && { part }),
    ...(title !== undefined && { title }),
    ...(heldBy !== undefined && { heldBy }),
  };
}

/** The sections of the answers, whose lines are compared whole. */
function answerSections({
  inProgress,
  takenLongAgo,
  ready,
  notReady,
  nobodyActing,
  map,
}: AnswerSections): readonly (readonly [string, PrintedSection])[] {
  return [
    ['in-progress.txt', { lines: inProgress, endsAtRule: false }],
    ['taken-long-ago.txt', { lines: takenLongAgo, endsAtRule: false }],
    ['ready.txt', { lines: ready, endsAtRule: false }],
    ['not-ready.txt', { lines: notReady, endsAtRule: false }],
    ['nobody-acting.txt', { lines: nobodyActing, endsAtRule: false }],
    ['map.txt', { lines: map, endsAtRule: false }],
  ];
}

/** The sections of the print of a check, and of the answers where any was given. */
export function sectionsOf(
  { rulesRan, faults }: PlanCheck,
  answers?: AnswerSections,
): PrintedSections {
  const lines = printCheck({ rulesRan, faults: faults.map(upToRule) }).map((line) =>
    line.replace(/: $/u, ''),
  );
  const gap = lines.indexOf('');
  return new Map([
    ['errors.txt', { lines: lines.slice(0, gap), endsAtRule: true }],
    ...(rulesRan
      ? [['tripwires.txt', { lines: lines.slice(gap + 1), endsAtRule: true }] as const]
      : []),
    ...(answers === undefined ? [] : answerSections(answers)),
  ]);
}

function isSame(
  wanted: string | undefined,
  line: string | undefined,
  endsAtRule: boolean,
): boolean {
  const mayGoOn = endsAtRule && line?.startsWith('- ') === true;
  return wanted === line || (mayGoOn && wanted?.startsWith(`${line}: `) === true);
}

const quoted = (line: string | undefined): string =>
  line === undefined ? 'nothing' : JSON.stringify(line);

function compareOne(
  { path, text }: TextFile,
  { lines, endsAtRule }: PrintedSection,
): readonly string[] {
  const wanted = text.replace(/\r?\n$/u, '').split(/\r?\n/u);
  const length = Math.max(wanted.length, lines.length);
  return Array.from({ length }, (_, index) => index).flatMap((index) =>
    isSame(wanted[index], lines[index], endsAtRule)
      ? []
      : [
          `${path} line ${String(index + 1)}: expected ${quoted(wanted[index])}, and ${quoted(lines[index])} is printed`,
        ],
  );
}

/**
 * Compare expected prints with what is printed, line by line, the heading with
 * its count among them. Each difference is a sentence. Every line of a section
 * that is not printed is one.
 */
export function comparePrints(
  expected: readonly TextFile[],
  printed: PrintedSections,
): readonly string[] {
  return expected.flatMap((file) =>
    compareOne(file, printed.get(file.path) ?? { lines: [], endsAtRule: false }),
  );
}
