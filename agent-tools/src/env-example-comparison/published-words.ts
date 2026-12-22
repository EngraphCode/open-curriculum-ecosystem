/**
 * The words the repository already publishes, and the rule that nothing else is shown.
 *
 * @remarks
 * What a secret looks like cannot be listed, so this does not try. A word taken from a real env file
 * is shown only when a tracked file already holds it. What that can miss is a secret made only of
 * published words: a passphrase of ordinary words, a person's or a place's name, or a short number
 * that some tracked file also holds.
 */

/** Stands in place of a word that no tracked file holds. */
export const MASK = '[masked]';

/** A word without the punctuation prose puts round it. */
function bare(word: string): string {
  return word.replace(/^[("'`<[]{1,2}/, '').replace(/[)"'`>\].,;:!?]{1,3}$/, '');
}

/**
 * Every word of the tracked text: as written, without its punctuation, and each variable name in it.
 *
 * @param text - The text of the repository's tracked files
 */
export function publishedWords(text: string): ReadonlySet<string> {
  const written = text.split(/\s+/);
  return new Set([...written, ...written.map(bare), ...(text.match(/\b[A-Z][A-Z0-9_]+\b/g) ?? [])]);
}

/** The text with {@link MASK} in place of each word that is not published. */
export function maskUnpublished(text: string, published: ReadonlySet<string>): string {
  return text
    .split(/\s+/)
    .map((word) => (published.has(word) || published.has(bare(word)) ? word : MASK))
    .join(' ');
}
