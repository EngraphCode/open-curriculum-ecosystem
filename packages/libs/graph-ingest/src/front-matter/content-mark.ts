/**
 * The mark of a file's text, by which a changed text is known.
 *
 * @packageDocumentation
 */

import { createHash } from 'node:crypto';

import { splitFile } from './split-file.js';

/** The fields that say which text this is, or who agreed to it, and are no part of what it says. */
const OF_THE_TEXT = ['id', 'version', 'agreed'];
/** What an agreement is not to: `state` says where the plan stands, and not what it is. */
const OF_THE_PLAN = [...OF_THE_TEXT, 'state'];
/** What an outline does not have yet, and what a plan written out in full does. */
const WRITTEN_OUT = ['stages', 'checkpoints'];
/** A line that opens a field at the outermost level. Any other belongs to the field above it. */
const FIELD = /^[^\s#-]/u;
const DIGITS = 15;

/** The front matter and the page of a file, in lines. */
export interface MarkedText {
  /** The lines between the two marks. */
  readonly typed: readonly string[];
  /** The lines after them. */
  readonly page: readonly string[];
}

/** The mark of a text without the fields named, each run of white space counted as one space. */
function markWithout({ typed, page }: MarkedText, leftOut: readonly string[]): string {
  const said: string[] = [];
  let isLeftOut = false;
  for (const line of typed) {
    isLeftOut = FIELD.test(line)
      ? leftOut.includes(line.slice(0, Math.max(line.indexOf(':'), 0)).trimEnd())
      : isLeftOut;
    if (!isLeftOut) {
      said.push(line);
    }
  }
  return markOfText([...said, '---', ...page].join('\n'));
}

/**
 * Give fifteen hexadecimal digits of the SHA-256 of a file's text. Its own id, its version and
 * the agreement to it are left out, and white space that a formatter changes makes no other mark.
 */
export const contentMark = (text: MarkedText): string => markWithout(text, OF_THE_TEXT);

/**
 * Give the marks that an agreement to a plan may carry: that of its substance as it stands and,
 * after it, that of its substance as an outline, before it was written out in full.
 */
export const substanceMarks = (text: MarkedText): readonly [string, string] => [
  markWithout(text, OF_THE_PLAN),
  markWithout(text, [...OF_THE_PLAN, ...WRITTEN_OUT]),
];

/** Give the mark of a text exactly as it stands, its white space included. */
export const markOfExactText = (text: string): string =>
  createHash('sha256').update(text, 'utf8').digest('hex').slice(0, DIGITS);

/** Give the mark of a text as a whole, each run of white space counted as one space. */
export const markOfText = (text: string): string =>
  markOfExactText(text.replaceAll(/\s+/gu, ' ').trim());

/** What the loader marks a file with. */
export interface FileMarks {
  readonly content: string;
  readonly substance: readonly [string, string];
}

/** Give the marks that the loader gives a file, or nothing where the file has no front matter. */
export function marksOfFile(text: string): FileMarks | undefined {
  const file = splitFile(text);
  return file.isOpened && file.end !== -1
    ? { content: contentMark(file), substance: substanceMarks(file) }
    : undefined;
}
