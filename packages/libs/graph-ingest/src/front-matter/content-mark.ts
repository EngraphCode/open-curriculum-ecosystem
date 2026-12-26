/**
 * The mark of a text, by which a changed one is known.
 *
 * @packageDocumentation
 */

import { createHash } from 'node:crypto';

const DIGITS = 15;

/** Give fifteen hexadecimal digits of the SHA-256 of a text exactly as it stands, its white space included. */
export const markOfExactText = (text: string): string =>
  createHash('sha256').update(text, 'utf8').digest('hex').slice(0, DIGITS);

/** Give the mark of a text as a whole, each run of white space counted as one space. */
export const markOfText = (text: string): string =>
  markOfExactText(text.replaceAll(/\s+/gu, ' ').trim());
