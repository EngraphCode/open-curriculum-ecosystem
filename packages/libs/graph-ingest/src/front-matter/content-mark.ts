/**
 * The mark of a file's text, by which a changed text is known.
 *
 * @packageDocumentation
 */

import { createHash } from 'node:crypto';

/** The fields that say which text this is, or who agreed to it, and are no part of what it says. */
const OF_THE_TEXT = /^(?:id|version|agreed)\s*:/u;
/** A line that opens a field at the outermost level. Any other belongs to the field above it. */
const FIELD = /^[^\s#-]/u;
const DIGITS = 15;

/**
 * Give fifteen hexadecimal digits of the SHA-256 of a file's text. Its own id,
 * its version and the agreement to it are left out, and each run of white space counts as one space,
 * so that a formatter changes no mark.
 *
 * @param frontMatter - the lines between the two marks
 * @param page - the lines after them
 */
export function contentMark(frontMatter: readonly string[], page: readonly string[]): string {
  const said: string[] = [];
  let isLeftOut = false;
  for (const line of frontMatter) {
    isLeftOut = FIELD.test(line) ? OF_THE_TEXT.test(line) : isLeftOut;
    if (!isLeftOut) {
      said.push(line);
    }
  }
  const text = [...said, '---', ...page].join('\n').replaceAll(/\s+/gu, ' ').trim();
  return createHash('sha256').update(text, 'utf8').digest('hex').slice(0, DIGITS);
}
