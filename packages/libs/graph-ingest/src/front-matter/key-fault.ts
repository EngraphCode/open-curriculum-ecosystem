/**
 * The keys that no author may type.
 *
 * @packageDocumentation
 */

import { isProgramKey } from './program-keys.js';
import type { PlanFault } from './types.js';

/** The key by which YAML puts the fields of one map into another. */
const MERGE = '<<';

/** A fault whose message goes on from the key that it is laid on. */
export type KeyFault = Pick<PlanFault, 'name' | 'message'>;

/**
 * Say why a key is refused, or give nothing for a key that the context may
 * know. The processor's safe mode finds the rest of the unknown keys; it lets
 * through a prefixed name and its own keywords, and loses `__proto__`.
 */
export function keyFault(key: string, headings: ReadonlySet<string>): KeyFault | undefined {
  if (isProgramKey(key)) {
    return { name: 'program-key', message: 'is added by the program: leave it out' };
  }
  if (key === MERGE) {
    const message = 'is a merge key of YAML, which a plan does not have: write out each field here';
    return { name: 'unknown-key', message };
  }
  if (headings.has(key)) {
    return { name: 'heading-as-field', message: 'is a heading of the page, and not a field' };
  }
  if (key.includes(':') || key.startsWith('@') || key === '__proto__') {
    return { name: 'unknown-key', message: 'is not a field' };
  }
  return undefined;
}
