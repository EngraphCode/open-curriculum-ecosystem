/**
 * From a plan file's text to its front matter, checked, and its page's facts.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import { contentMark, substanceMarks, type FileMarks } from './content-mark.js';
import { countComments } from './front-matter-comments.js';
import { readPageAsFar, type PageFacts } from './page-facts.js';
import { readFields } from './read-fields.js';
import { MARK, splitFile, type SplitFile } from './split-file.js';
import type { FrontMatterMap, PlanFault } from './types.js';

export interface PlanFileParts {
  readonly frontMatter: FrontMatterMap;
  readonly page: PageFacts;
  readonly marks: FileMarks;
  readonly frontMatterCharacters: number;
  /** Apart from the comments of the page, which the page's own facts count. */
  readonly frontMatterComments: number;
}

/** What could be read of a file, and every fault in it. */
export interface PartsAsFar {
  readonly parts: PlanFileParts;
  readonly faults: readonly PlanFault[];
  /** Those of the faults that leave it open what the file says. */
  readonly unreadable: readonly PlanFault[];
}

/**
 * Read a file that opens with front matter. Line endings are made one kind
 * first, so that one text gives the same facts however it was saved.
 *
 * @param text - the whole text of the file
 * @param headings - every heading a page may have, none of which is a field, or nothing where it
 *   may have any
 */
export function readFrontMatter(
  text: string,
  headings: readonly string[] | undefined,
): Result<PlanFileParts, readonly PlanFault[]> {
  const read = readAsFarAsItGoes(text, headings);
  if (!read.ok) {
    return read;
  }
  const { parts, faults } = read.value;
  return faults.length === 0 ? ok(parts) : err(faults);
}

/** Read a file as {@link readFrontMatter} does, and give what is without fault in it beside its faults. */
export function readAsFarAsItGoes(
  text: string,
  headings: readonly string[] | undefined,
): Result<PartsAsFar, readonly PlanFault[]> {
  const file = splitFile(text);
  if (!file.isOpened) {
    const message = `The first line must be ${MARK}, with nothing before it, not even a byte order mark.`;
    return err([{ name: 'no-front-matter', message }]);
  }
  if (file.end === -1) {
    const message = `The front matter has no closing ${MARK} line.`;
    return err([{ name: 'bad-front-matter', message }]);
  }
  return readParts(file, headings);
}

function readParts(
  file: SplitFile,
  headings: readonly string[] | undefined,
): Result<PartsAsFar, readonly PlanFault[]> {
  const { lines, end, typed } = file;
  const fields = readFields(typed.join('\n'), headings ?? []);
  const page = readPage(lines, end + 1, headings);
  if (!fields.ok) {
    return err([...fields.error, ...page.faults]);
  }
  const marks = { content: contentMark(file), substance: substanceMarks(file) };
  const yaml = typed.join('\n');
  const parts = {
    frontMatter: fields.value.fields,
    page: page.facts,
    marks,
    frontMatterCharacters: Array.from(yaml).length,
    frontMatterComments: countComments(yaml),
  };
  const { faults, unreadable } = fields.value;
  return ok({ parts, faults: [...faults, ...page.faults], unreadable });
}

/** Read the page, which starts on the line after the closing mark. */
function readPage(
  lines: readonly string[],
  start: number,
  headings: readonly string[] | undefined,
): ReturnType<typeof readPageAsFar> {
  const second = secondFrontMatter(lines, start);
  // The lines of a file are counted from 1.
  const read = readPageAsFar(lines.slice(start).join('\n'), headings, start + 1);
  // What else is wrong with such a page may be no more than what those fields look like in it.
  return second === undefined ? read : { ...read, faults: [second] };
}

/** The fields of a second front matter would be read by nothing, and be lost. */
function secondFrontMatter(lines: readonly string[], start: number): PlanFault | undefined {
  const first = lines.findIndex((line, index) => index >= start && line.trim() !== '');
  if (lines[first]?.trimEnd() !== MARK) {
    return undefined;
  }
  const what = `Line ${first + 1}: a second front matter opens here, and its fields would be lost`;
  const cure = 'Put them into the one front matter at the top';
  const rule = `If this ${MARK} is only a line across the page, take it out`;
  return { name: 'second-front-matter', message: `${what}. ${cure}. ${rule}.` };
}
