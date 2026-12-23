/**
 * Expected prints: what the `plans` command has to print of a case, section by
 * section.
 *
 * To compare one more section, give its lines in {@link sectionsOf}, with the
 * heading and its count as the first.
 *
 * @packageDocumentation
 */

import type { PlanCheck, PlanFault } from './check-plans.js';
import type { TextFile } from './file-system.js';
import { printCheck } from './print.js';

/** The files that may stand beside a case of a print, one for each section of the print. */
export const PRINT_FILES: readonly string[] = [
  'errors.txt',
  'tripwires.txt',
  'ready.txt',
  'not-ready.txt',
  'nobody-acting.txt',
  'waiting.txt',
  'map.txt',
];

/** One section of a print, by the lines that it has to have. */
interface PrintedSection {
  /** None, where the command leaves the section out. */
  readonly lines: readonly string[];
  /** Whether a line ends at the name of a rule, whose message is not compared. */
  readonly endsAtRule: boolean;
}

/** Each section that the program can print, by the name of its file. */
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

/** The sections of the print of a check. */
export function sectionsOf({ rulesRan, faults }: PlanCheck): PrintedSections {
  const lines = printCheck({ rulesRan, faults: faults.map(upToRule) }).map((line) =>
    line.replace(/: $/u, ''),
  );
  const gap = lines.indexOf('');
  return new Map([
    ['errors.txt', { lines: lines.slice(0, gap), endsAtRule: true }],
    ['tripwires.txt', { lines: rulesRan ? lines.slice(gap + 1) : [], endsAtRule: true }],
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
 * its count among them. Each difference is a sentence. A print of a section that
 * the program cannot print is one too.
 */
export function comparePrints(
  expected: readonly TextFile[],
  printed: PrintedSections,
): readonly string[] {
  return expected.flatMap((file) => {
    const section = printed.get(file.path);
    return section === undefined
      ? [
          `${file.path} cannot be compared: the program does not print that section yet, so it is not built`,
        ]
      : compareOne(file, section);
  });
}
