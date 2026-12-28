/**
 * What the graph is told about a plan's page: its size, how it opens, the text under each
 * level-two heading, its ticked boxes, and its comments.
 *
 * Headings and blocks are those that Markdown shows, however they are typed.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import { pageForms, type PageForms } from './page-form.js';
import { readPageTokens, type PageHeading, type PageTokens } from './page-tokens.js';
import { saysSomething } from './says-something.js';
import type { PlanFault } from './types.js';

interface SectionFacts {
  readonly heading: string;
  /** As it was typed, without its comments, or empty where no reader sees a letter or a digit. */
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
  /** What a reader sees of the page, in the one form by which two texts of it are compared. */
  readonly forms: PageForms;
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
  const { facts, faults } = readPageAsFar(page, headings, firstLine);
  return faults.length > 0 ? err(faults) : ok(facts);
}

/** Read the facts of a page beside its faults, and leave out each section that one of them names. */
export function readPageAsFar(
  page: string,
  headings: readonly string[] | undefined,
  firstLine: number,
): { readonly facts: PageFacts; readonly faults: readonly PlanFault[] } {
  const text = page === '' ? [] : page.replace(/\n$/u, '').split('\n');
  // A last line with no end would be counted as one fewer in a block that is never closed.
  const read: ReadPage = { ...readPageTokens(`${text.join('\n')}\n`), text };
  const faults = [
    ...(headings === undefined ? [] : planFaults(read, new Set(headings), firstLine)),
    ...read.unclosed.map(({ what, line }) => unclosed(what, line + firstLine)),
  ];
  return { facts: withoutSections(factsOf(read), faults), faults };
}

function withoutSections(facts: PageFacts, faults: readonly PlanFault[]): PageFacts {
  const out = new Set(faults.map(({ key }) => key));
  const isKept = ({ heading }: { readonly heading: string }): boolean => !out.has(heading);
  return {
    ...facts,
    sections: facts.sections.filter(isKept),
    forms: { ...facts.forms, sections: facts.forms.sections.filter(isKept) },
  };
}

function factsOf(read: ReadPage): PageFacts {
  const { headings, text, comments, tickedBoxes, tokens } = read;
  const heading = titleOf(read);
  const sections = headings.filter(({ level }) => level === SECTION);
  const end = sections[0]?.from ?? text.length;
  const opening = headings.filter(({ level, from }) => level === TITLE && from < end);
  return {
    lines: text.length,
    characters: Array.from(text.join('\n')).length,
    heading,
    summary: saidIn(read, { from: 0, to: end }, opening),
    sections: sections.map(({ words, to }, index) => ({
      heading: words,
      text: saidIn(read, { from: to, to: sections[index + 1]?.from ?? text.length }, []),
    })),
    forms: pageForms(
      tokens,
      sections.map(({ words }) => words),
      heading !== undefined,
    ),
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
function saidIn({ typed, shownOn }: ReadPage, { from, to }: Lines, but: readonly Lines[]): string {
  const isIn = (line: number, part: Lines): boolean => line >= part.from && line < part.to;
  if (!shownOn.some((line) => isIn(line, { from, to }))) {
    return '';
  }
  return typed
    .filter((_line, line) => isIn(line, { from, to }) && !but.some((part) => isIn(line, part)))
    .filter((line) => line !== undefined)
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
  const sections = read.headings.filter(({ level }) => level === SECTION);
  const html = new Map(read.html.map((place) => [place.line, place.isAfterComment]));
  return [
    ...nameFaults(sections, { known, title: mayBeTitle(read), firstLine }),
    ...titleFaults(read, firstLine),
    ...read.longRows.map((line) => longRow(line + firstLine)),
    ...[...html].map(([line, isAfterComment]) => rawHtml(line + firstLine, isAfterComment)),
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
  return more.map((heading) => {
    const { words, from } = heading;
    const message = `Line ${from + firstLine}: "${words}" is a second heading of the first level, and a page has one, its title. Write a section with two \`#\`, and a part of one with three.${underlineCure(heading, firstLine)}`;
    return { name: 'repeated-heading', key: words, message };
  });
}

/** What to do where a line across the page was meant, and it made a heading of the text above it. */
function underlineCure(heading: PageHeading | undefined, firstLine: number): string {
  if (heading?.isUnderlined !== true) {
    return '';
  }
  const line = heading.to - 1 + firstLine;
  return ` Line ${line} makes a heading of the text above it. If that is no heading, leave a blank line between them.`;
}

function longRow(line: number): PlanFault {
  const what = `Line ${line}: this row of a table has more cells than the first row, and a reader does not see those that are over.`;
  const cure =
    ' Take them out, or give the first row and the line of dashes under it as many. A bar that is text is typed as `\\|`.';
  return { name: 'long-row', message: `${what}${cure}` };
}

function rawHtml(line: number, isAfterComment: boolean): PlanFault {
  const what = `Line ${line}: HTML is written here, and a plan's page holds none but comments, since a reader may not see what it holds.`;
  const cure =
    ' Write it as Markdown, a section with two `#`, or put it in backticks if it is text.';
  const apart = isAfterComment
    ? ' Put the comment on a line of its own, with a blank line after it: what follows a comment on its line is HTML to Markdown, in backticks too.'
    : '';
  return { name: 'raw-html', message: `${what}${cure}${apart}` };
}

interface Naming {
  readonly known: ReadonlySet<string>;
  readonly title: string | undefined;
  readonly firstLine: number;
}

function nameFaults(
  sections: readonly PageHeading[],
  { known, title, firstLine }: Naming,
): readonly PlanFault[] {
  const names = sections.map(({ words }) => words);
  return [...new Set(names)].flatMap((key): readonly PlanFault[] => {
    const underlined = sections.find(({ words, isUnderlined }) => isUnderlined && words === key);
    const blank = underlineCure(underlined, firstLine);
    if (!known.has(key)) {
      const cure =
        key === title
          ? ' If it is the title of the plan, write it with one `#`.'
          : ' What still holds of its text goes in the field, or under the heading, that the template of its level has for it.';
      const message = `No plan has the heading "${key}".${cure}${blank}`;
      return [{ name: 'unknown-heading', key, message }];
    }
    if (names.indexOf(key) !== names.lastIndexOf(key)) {
      const message = `The heading "${key}" is repeated.${blank}`;
      return [{ name: 'repeated-heading', key, message }];
    }
    return [];
  });
}
