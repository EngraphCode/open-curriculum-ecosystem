/**
 * The wording of a schema refusal: its first issue, prefixed with the dotted path of the
 * offending key, so the refusal names where to look. Shared by the capability map's parser
 * (`capabilities.ts`) and the declaration's (`subagent-declaration.ts`).
 *
 * @packageDocumentation
 */

import type { z } from 'zod';

/**
 * The schema's first issue with its path.
 *
 * @param error - The schema's refusal.
 * @param fallback - The wording when the refusal carries no issue.
 * @returns `<path>: <message>`, the bare message at the root, or the fallback.
 */
export function firstZodIssue(error: z.ZodError, fallback: string): string {
  const issue = error.issues[0];
  if (issue === undefined) {
    return fallback;
  }
  const where = issue.path.map(String).join('.');
  return where === '' ? issue.message : `${where}: ${issue.message}`;
}
