/**
 * The keys that no author may type.
 *
 * @packageDocumentation
 */

import type { PlanFault } from './types.js';

/** What the program adds to a file's own fields, all of it under the first key. */
const PROGRAM_KEYS: ReadonlySet<string> = new Set([
  'page',
  'lines',
  'characters',
  'held_in',
  'empty',
  'digest',
]);

/**
 * Say why a key is refused, or give nothing for a key that the context may
 * know. The processor's safe mode finds the rest of the unknown keys; it lets
 * through a prefixed name and its own keywords, and loses `__proto__`.
 */
export function keyFault(
  key: string,
  headings: ReadonlySet<string>,
): Pick<PlanFault, 'name' | 'message'> | undefined {
  if (PROGRAM_KEYS.has(key)) {
    return { name: 'program-key', message: 'is added by the program: leave it out' };
  }
  if (headings.has(key)) {
    return { name: 'heading-as-field', message: 'is a heading of the page, and not a field' };
  }
  if (key.includes(':') || key.startsWith('@') || key === '__proto__') {
    return { name: 'unknown-key', message: 'is not a field' };
  }
  return undefined;
}
