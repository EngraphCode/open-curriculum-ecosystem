/**
 * What a page calls a term that the context has no word for: as somebody would type it there, by
 * the last part of its address. So the loader judges it by the same words as on a page. In today's
 * files it is refused, and in a file of main, where it may be a term that was renamed since, it is
 * left out and told.
 *
 * @packageDocumentation
 */

/**
 * The name of a term with no word. Where that name is a word already, it would be read as another
 * term, so the whole address is given.
 */
export function nameOf(address: string, isTaken: (name: string) => boolean): string {
  const name = address.slice(Math.max(address.lastIndexOf('#'), address.lastIndexOf('/')) + 1);
  return name === '' || isTaken(name) ? address : name;
}
