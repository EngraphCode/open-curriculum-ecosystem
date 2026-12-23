import type { ShellWord } from '../shell/shell-words.js';

/**
 * The variables a command substitution gave their value, and whether the line
 * has read their length since. A mint can fail and leave its variable empty,
 * so a token passed from one counts only once its length has been read.
 *
 * @packageDocumentation
 */

/** How a line is read: as the shell reads it, or as text with its quoting blanked (`given-text.ts`). */
export type LineReading = 'line' | 'text';

/** The names assigned at one shell level, each with whether it holds an unread mint, over those of the level around it. */
export interface MintedNames {
  readonly own: Map<string, boolean>;
  readonly outer: MintedNames | null;
}

/** The names of a new shell level inside `outer`: it sees that level's, and changes none of them. */
export function namesWithin(outer: MintedNames | null): MintedNames {
  return { own: new Map(), outer };
}

const ASSIGNED = /^([A-Za-z_]\w*)\+?=/u;

/** Whether the assignment `word` gives its name an unread mint: a substitution, or a variable that holds one. */
function givesUnreadMint(
  names: MintedNames,
  word: ShellWord,
  next: ShellWord | undefined,
  reading: LineReading,
): boolean {
  const value = word.text.slice(word.text.indexOf('=') + 1);
  if (reading === 'line' || value !== '') {
    return word.nested.length > 0 || isUnreadMint(names, value, reading);
  }
  // Read as text, a quoted value is the next word, and a substitution's parenthesis has ended the segment.
  return next === undefined || isUnreadMint(names, next.text, reading);
}

/** Follow the assignment at `at`, if one stands there. */
export function followAssignment(
  names: MintedNames,
  words: readonly ShellWord[],
  at: number,
  reading: LineReading,
): void {
  const word = words[at];
  const name = ASSIGNED.exec(word?.text ?? '')?.[1];
  if (word !== undefined && name !== undefined) {
    names.own.set(name, givesUnreadMint(names, word, words[at + 1], reading));
  }
}

/** Whether a value is one variable that holds an unread mint. */
export function isUnreadMint(names: MintedNames, value: string, reading: LineReading): boolean {
  const pattern = reading === 'text' ? /^\{?(\w+)\}?$/u : /^\$\{?(\w+)\}?$/u;
  const name = pattern.exec(value)?.[1] ?? '';
  for (let level: MintedNames | null = names; level !== null; level = level.outer) {
    const unread = level.own.get(name);
    if (unread !== undefined) {
      return unread;
    }
  }
  return false;
}

/** Follow the lengths a segment reads (`${#name}`); a name's own assignment does not vouch for it. */
export function followLengths(
  names: MintedNames,
  words: readonly ShellWord[],
  reading: LineReading,
): void {
  // Read as text, `${#name}` has been parted into `{` and `name}`.
  const text = words.map((word) => word.text);
  const lengths = reading === 'text' ? /\{ (\w+)\}/gu : /\$\{#(\w+)\}/gu;
  const parts = reading === 'text' ? [text.join(' ')] : text;
  for (const part of parts) {
    const assigned = ASSIGNED.exec(part)?.[1];
    for (const [, name = ''] of part.matchAll(lengths)) {
      if (name !== assigned) {
        names.own.set(name, false);
      }
    }
  }
}
