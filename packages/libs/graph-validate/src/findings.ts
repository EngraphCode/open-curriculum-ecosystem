/**
 * Lists of findings.
 */

import type { Finding } from './types.js';

/** Keep each finding once, in the order in which it was found. */
export function listOnce(findings: readonly Finding[]): readonly Finding[] {
  return [...new Map(findings.map((finding) => [JSON.stringify(finding), finding])).values()];
}
