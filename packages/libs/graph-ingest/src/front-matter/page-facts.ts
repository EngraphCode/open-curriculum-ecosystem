/**
 * What the graph is told about a plan's page: its size, and for each level-two
 * heading whether its section is empty and a digest of its text.
 *
 * One form of heading counts, a line that starts with `##` and a space, outside
 * a fenced block. A generated list, between its two markers, is not the
 * author's text: it is left out of the size and the digest, and it still fills
 * its section.
 *
 * @packageDocumentation
 */

import { createHash } from 'node:crypto';

import { err, ok, type Result } from '@oaknational/result';

import { readPageLines, type PageLine } from './page-lines.js';
import type { PlanFault } from './types.js';

export interface SectionFacts {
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

const HEADING = '## ';
const LOWER_HEADING = /^#{3,6}(?:\s|$)/u;

/**
 * Read the facts of a page, or every fault in its headings and markers.
 *
 * @param page - the text after the front matter, each line ended by one newline
 * @param headings - every level-two heading that any plan may have
 */
export function readPageFacts(
  page: string,
  headings: readonly string[],
): Result<PageFacts, readonly PlanFault[]> {
  const read = readPageLines(page);
  const sections = splitSections(read.lines);
  const names = sections.map((section) => section.heading);
  const faults = [...headingFaults(names, headings), ...read.faults];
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
  readonly lines: PageLine[];
}

function splitSections(lines: readonly PageLine[]): readonly Section[] {
  const sections: Section[] = [];
  for (const line of lines) {
    if (!line.fenced && line.text.startsWith(HEADING)) {
      sections.push({ heading: line.text.slice(HEADING.length).trim(), lines: [] });
    } else {
      sections.at(-1)?.lines.push(line);
    }
  }
  return sections;
}

function headingFaults(
  names: readonly string[],
  headings: readonly string[],
): readonly PlanFault[] {
  const known = new Set(headings);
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
  if (lines.some((line) => line.fenced)) {
    return false;
  }
  const text = lines.filter((line) => !LOWER_HEADING.test(line.text)).map((line) => line.text);
  return withoutComments(text.join('\n')).trim() === '';
}

/** A comment that is never closed runs to the end, as a browser reads it. */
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
