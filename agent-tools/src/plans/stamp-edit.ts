/**
 * What the stamp puts into a text, wherever a plan is held, and why it cannot: a page or Turtle.
 *
 * @packageDocumentation
 */

import type { CouldNotRunError } from './command-result.js';

/** What an author writes in the place of an id or a version that the program is to give. */
export const TO_BE_GIVEN = 'new';

/** Why a plan cannot be stamped. */
export type Fault = Pick<CouldNotRunError, 'name' | 'message'>;

/** A place in a text, and what is to stand there. */
export interface Edit {
  readonly from: number;
  readonly to: number;
  readonly text: string;
}

/** Put each text in its place, and leave everything between them as it is. */
export const edited = (text: string, edits: readonly Edit[]): string =>
  edits
    .toSorted((a, b) => b.from - a.from)
    .reduce((now, { from, to, text: put }) => now.slice(0, from) + put + now.slice(to), text);
