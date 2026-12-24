/**
 * What the graph is told about a plan's page: its size, how it opens, and for
 * each level-two heading whether its section is empty and a digest of its text.
 *
 * One form of heading counts, a line that starts with `#` or `##`, outside a
 * fenced block and a comment.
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
  /** The words of the level-one heading that is the first text of the page, comments passed over. */
  readonly heading: string | undefined;
  /** True when text stands above the first section, other than headings and comments. */
  readonly summary: boolean;
  readonly sections: readonly SectionFacts[];
}

/** As Markdown has it: up to three spaces before, and a space, a tab or nothing after. */
const TITLE_HEADING = /^ {0,3}#(?=[ \t]|$)/u;
const SECTION_HEADING = /^ {0,3}##(?=[ \t]|$)/u;
/** Hashes may close a heading too, after a space: `## Job ##` is "Job". */
const CLOSING_HASHES = /(?:^|\s)#+$/u;
const LOWER_HEADING = /^ {0,3}#{3,6}(?=[ \t]|$)/u;

/**
 * Read the facts of a page, or every fault in its headings and blocks.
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
  const names = sections.map(({ heading }) => heading);
  const opening = openingOf(read.lines);
  const mayBeTitle = isEmpty(opening) ? names[0] : undefined;
  const faults = [...nameFaults(names, new Set(headings), mayBeTitle), ...read.faults];
  if (faults.length > 0) {
    return err(faults);
  }
  return ok({
    lines: read.lines.length,
    characters: Array.from(textOf(read.lines)).length,
    ...readOpening(opening),
    sections: sections.map(({ heading, lines }) => ({
      heading,
      empty: isEmpty(lines),
      digest: digestOf(lines),
    })),
  });
}

/** What stands above the first section. */
function openingOf(lines: readonly PageLine[]): readonly PageLine[] {
  const end = lines.findIndex((line) => isHeading(line, SECTION_HEADING));
  return end === -1 ? lines : lines.slice(0, end);
}

function readOpening(opening: readonly PageLine[]): Pick<PageFacts, 'heading' | 'summary'> {
  return {
    heading: titleOf(opening),
    summary: !isEmpty(opening.filter((line) => !isHeading(line, TITLE_HEADING))),
  };
}

function titleOf(opening: readonly PageLine[]): string | undefined {
  const title = opening.find((line) => isHeading(line, TITLE_HEADING));
  if (title === undefined) {
    return undefined;
  }
  const above = withoutComments(textOf(opening.slice(0, opening.indexOf(title)))).trim();
  const words = wordsOf(title, TITLE_HEADING);
  return above === '' && words !== '' ? words : undefined;
}

function isHeading({ text, block }: PageLine, mark: RegExp): boolean {
  return block === undefined && mark.test(text);
}

function wordsOf({ text }: PageLine, mark: RegExp): string {
  return text.replace(mark, '').trim().replace(CLOSING_HASHES, '').trim();
}

interface Section {
  readonly heading: string;
  readonly lines: PageLine[];
}

function splitSections(lines: readonly PageLine[]): readonly Section[] {
  const sections: Section[] = [];
  for (const line of lines) {
    if (isHeading(line, SECTION_HEADING)) {
      sections.push({ heading: wordsOf(line, SECTION_HEADING), lines: [] });
    } else {
      sections.at(-1)?.lines.push(line);
    }
  }
  return sections;
}

/** @param mayBeTitle - the heading with nothing above it, perhaps the title with a `#` too many */
function nameFaults(
  names: readonly string[],
  known: ReadonlySet<string>,
  mayBeTitle: string | undefined,
): readonly PlanFault[] {
  return [...new Set(names)].flatMap((key): readonly PlanFault[] => {
    if (!known.has(key)) {
      const cure =
        key === mayBeTitle ? ' If it is the title of the plan, write it with one `#`.' : '';
      return [
        { name: 'unknown-heading', key, message: `No plan has the heading "${key}".${cure}` },
      ];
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
  return withoutComments(textOf(kept)).trim() === '';
}

function textOf(lines: readonly PageLine[]): string {
  return lines.map((line) => line.text).join('\n');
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
  const text = textOf(lines).replaceAll(/\s+/gu, ' ').trim();
  return createHash('sha256').update(text, 'utf8').digest('hex');
}
