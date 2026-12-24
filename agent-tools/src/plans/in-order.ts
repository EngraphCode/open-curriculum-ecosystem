/**
 * The one order of texts in what the planning commands print.
 *
 * @packageDocumentation
 */

/** By code units, which no computer's language changes. */
export function inOrder(a: string, b: string): number {
  if (a === b) {
    return 0;
  }
  return a < b ? -1 : 1;
}
