/**
 * What the graph is told about a plan's page: its size, and for each level-two
 * heading whether its section is empty and a digest of its text.
 *
 * One form of heading counts, a line that starts with `##`, outside a fenced
 * block and a comment. A generated list, between its two markers, is not the
 * author's text: it is left out of the size and the digest, and it still fills
 * its section.
 *
 * @packageDocumentation
 */

import { createHash } from 'node:crypto';

import { err, ok, type Result } from '@oaknational/result';

import { readPageLines, type PageLine } from './page-lines.js';
import type { PlanFault } from './types.js';

interface SectionFacts {
  readonly heading: string;
  /** True when it holds only blank lines, lower headings and comments. */
  readonly empty: boolean;
  /** SHA-256 of its text, with each run of white space made one space. */
  readonly digest: string;
}

export interface PageFacts {
  readonly lines: number;
  /** Code points, a line's end counted between two lines and not after the last. */
  readonly characters: number;
  readonly sections: readonly SectionFacts[];
}

/** As Markdown has it: up to three spaces before, and a space, a tab or nothing after. */
const HEADING = /^ {0,3}##(?=[ \t]|$)/u;
/** Hashes may close a heading too, after a space: `## Job ##` is "Job". */
const CLOSING_HASHES = /(?:^|\s)#+$/u;
const LOWER_HEADING = /^ {0,3}#{3,6}(?=[ \t]|$)/u;

/**
 * Read the facts of a page, or every fault in its headings and markers.
 *
 * @param page - the text after the front matter, each line ended by one newline
 * @param headings - every level-two heading that any plan may have
 * @param firstLine - the line of the file on which the page starts
 */
export function readPageFacts(
  page: string,
  headings: readonly string[],
  firstLine = 1,
): Result<PageFacts, readonly PlanFault[]> {
  const read = readPageLines(page, firstLine);
  const sections = splitSections(read.lines);
  const faults = [...headingFaults(sections, headings, read.faults), ...read.faults];
  if (faults.length > 0) {
    return err(faults);
  }
  const own = read.lines.filter((line) => !line.generated).map((line) => line.text);
  return ok({
    lines: own.length,
    characters: Array.from(own.join('\n')).length,
    sections: sections.map(({ heading, lines }) => ({
      heading,
      empty: isEmpty(lines),
      digest: digestOf(lines),
    })),
  });
}

interface Section {
  readonly heading: string;
  /** The line that holds the heading. */
  readonly start: PageLine;
  readonly lines: PageLine[];
}

function splitSections(lines: readonly PageLine[]): readonly Section[] {
  const sections: Section[] = [];
  for (const line of lines) {
    if (line.block === undefined && HEADING.test(line.text)) {
      const heading = line.text.replace(HEADING, '').trim().replace(CLOSING_HASHES, '').trim();
      sections.push({ heading, start: line, lines: [] });
    } else {
      sections.at(-1)?.lines.push(line);
    }
  }
  return sections;
}

/**
 * The faults of the headings. Where a marker or a block has no end, no heading is
 * said to be in a generated list, since where the list ends is not known.
 */
function headingFaults(
  sections: readonly Section[],
  headings: readonly string[],
  lineFaults: readonly PlanFault[],
): readonly PlanFault[] {
  const generated = sections.filter(({ start }) => start.generated && lineFaults.length === 0);
  const names = sections.filter((section) => !generated.includes(section)).map(nameOf);
  return [...generated.map(inGeneratedList), ...nameFaults(names, new Set(headings))];
}

function nameOf({ heading }: Section): string {
  return heading;
}

function inGeneratedList({ heading, start }: Section): PlanFault {
  const rule = 'A generated list holds no headings: look at where its start marker is';
  const message = `Line ${start.number}: the heading "${heading}" is in a generated list. ${rule}.`;
  return { name: 'unknown-heading', key: heading, message };
}

function nameFaults(names: readonly string[], known: ReadonlySet<string>): readonly PlanFault[] {
  return [...new Set(names)].flatMap((key): readonly PlanFault[] => {
    if (!known.has(key)) {
      return [{ name: 'unknown-heading', key, message: `No plan has the heading "${key}".` }];
    }
    if (names.indexOf(key) !== names.lastIndexOf(key)) {
      return [{ name: 'repeated-heading', key, message: `The heading "${key}" is repeated.` }];
    }
    return [];
  });
}

function isEmpty(lines: readonly PageLine[]): boolean {
  if (lines.some((line) => line.block === 'fence')) {
    return false;
  }
  const kept = lines.filter((line) => line.block === 'comment' || !LOWER_HEADING.test(line.text));
  return withoutComments(kept.map((line) => line.text).join('\n')).trim() === '';
}

/** A comment that is never closed can only have opened after other text, which still counts. */
function withoutComments(text: string): string {
  const [before = '', ...rest] = text.split('<!--');
  const after = rest.map((part) => {
    const end = part.indexOf('-->');
    return end === -1 ? '' : part.slice(end + '-->'.length);
  });
  return [before, ...after].join('');
}

function digestOf(lines: readonly PageLine[]): string {
  const own = lines.filter((line) => !line.generated).map((line) => line.text);
  const text = own.join('\n').replaceAll(/\s+/gu, ' ').trim();
  return createHash('sha256').update(text, 'utf8').digest('hex');
}
