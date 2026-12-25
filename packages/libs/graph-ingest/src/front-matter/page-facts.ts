/**
 * What the graph is told about a plan's page: its size, how it opens, the text under each
 * level-two heading, its ticked boxes, and its comments.
 *
 * Headings and blocks are those that Markdown shows, however they are typed.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import { readPageTokens, type PageHeading, type PageTokens } from './page-tokens.js';
import { saysSomething } from './says-something.js';
import type { PlanFault } from './types.js';

interface SectionFacts {
  readonly heading: string;
  /** As it was typed, without blocks of comment, or empty where no reader sees a letter or a digit. */
  readonly text: string;
}

export interface PageFacts {
  readonly lines: number;
  /** Code points, a line's end counted between two lines and not after the last. */
  readonly characters: number;
  /** The words of the level-one heading that is the first thing shown on the page. */
  readonly heading: string | undefined;
  /** What stands above the first section, without the title, or empty as a section's text is. */
  readonly summary: string;
  readonly sections: readonly SectionFacts[];
  /** How many comments the page holds. Those of the front matter are no part of the page. */
  readonly comments: number;
  readonly tickedBoxes: number;
}

const TITLE = 1;
const SECTION = 2;

/** A page in lines, with what Markdown makes of it. */
interface ReadPage extends PageTokens {
  readonly text: readonly string[];
}

/**
 * Read the facts of a page, or every fault in its headings and blocks.
 *
 * @param page - the text after the front matter, each line ended by one newline
 * @param headings - every level-two heading that any plan may have, or nothing where a page may have any
 * @param firstLine - the line of the file on which the page starts
 */
export function readPageFacts(
  page: string,
  headings: readonly string[] | undefined,
  firstLine = 1,
): Result<PageFacts, readonly PlanFault[]> {
  const text = page === '' ? [] : page.replace(/\n$/u, '').split('\n');
  // A last line with no end would be counted as one fewer in a block that is never closed.
  const read: ReadPage = { ...readPageTokens(`${text.join('\n')}\n`), text };
  const faults = [
    ...(headings === undefined ? [] : planFaults(read, new Set(headings), firstLine)),
    ...read.unclosed.map(({ what, line }) => unclosed(what, line + firstLine)),
  ];
  return faults.length > 0 ? err(faults) : ok(factsOf(read));
}

function factsOf(read: ReadPage): PageFacts {
  const { headings, text, comments, tickedBoxes } = read;
  const sections = headings.filter(({ level }) => level === SECTION);
  const end = sections[0]?.from ?? text.length;
  const opening = headings.filter(({ level, from }) => level === TITLE && from < end);
  return {
    lines: text.length,
    characters: Array.from(text.join('\n')).length,
    heading: titleOf(read),
    summary: saidIn(read, { from: 0, to: end }, opening),
    sections: sections.map(({ words, to }, index) => ({
      heading: words,
      text: saidIn(read, { from: to, to: sections[index + 1]?.from ?? text.length }, []),
    })),
    comments,
    tickedBoxes,
  };
}

/** The words of the page's first heading, where that is a title and nothing is shown above it. */
function titleOf({ headings, shownOn }: ReadPage): string | undefined {
  const [first] = headings;
  return first?.level !== TITLE ||
    !saysSomething(first.words) ||
    shownOn.some((line) => line < first.from)
    ? undefined
    : first.words;
}

type Lines = Pick<PageHeading, 'from' | 'to'>;

/** The lines between two places as they were typed, without some headings, or nothing where nothing is shown. */
function saidIn(
  { text, shownOn, withoutComments }: ReadPage,
  { from, to }: Lines,
  but: readonly Lines[],
): string {
  const isIn = (line: number, part: Lines): boolean => line >= part.from && line < part.to;
  if (!shownOn.some((line) => isIn(line, { from, to }))) {
    return '';
  }
  return text
    .map((typed, line) => withoutComments.get(line) ?? typed)
    .filter((_line, line) => isIn(line, { from, to }) && !but.some((part) => isIn(line, part)))
    .join('\n')
    .trim();
}

function unclosed(what: string, line: number): PlanFault {
  const message = `Line ${line}: the ${what} that opens here is never closed. One in a list is closed at the indent of its item.`;
  return { name: 'unclosed-block', message };
}

/** What a plan's page may not have, and the page of another file may. */
function planFaults(
  read: ReadPage,
  known: ReadonlySet<string>,
  firstLine: number,
): readonly PlanFault[] {
  const names = read.headings.filter(({ level }) => level === SECTION).map(({ words }) => words);
  return [
    ...nameFaults(names, known, mayBeTitle(read)),
    ...titleFaults(read, firstLine),
    ...read.htmlHeadingsOn.map((line) => htmlHeading(line + firstLine)),
  ];
}

/** The heading that opens the page, which may be the title with a `#` too many. */
function mayBeTitle({ headings: [first], shownOn }: ReadPage): string | undefined {
  return first?.level === SECTION && !shownOn.some((line) => line < first.from)
    ? first.words
    : undefined;
}

function titleFaults({ headings }: ReadPage, firstLine: number): readonly PlanFault[] {
  const [, ...more] = headings.filter(({ level }) => level === TITLE);
  return more.map(({ words, from }) => {
    const message = `Line ${from + firstLine}: "${words}" is a second heading of the first level, and a page has one, its title. Write a section with two \`#\`, and a part of one with three.`;
    return { name: 'repeated-heading', key: words, message };
  });
}

function htmlHeading(line: number): PlanFault {
  const message = `Line ${line}: a heading is written in HTML here. Write it as Markdown, a section with two \`#\`, or put it in backticks if it is text.`;
  return { name: 'unknown-heading', message };
}

function nameFaults(
  names: readonly string[],
  known: ReadonlySet<string>,
  title: string | undefined,
): readonly PlanFault[] {
  return [...new Set(names)].flatMap((key): readonly PlanFault[] => {
    if (!known.has(key)) {
      const cure = key === title ? ' If it is the title of the plan, write it with one `#`.' : '';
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
