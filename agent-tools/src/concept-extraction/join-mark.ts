/**
 * The mark of a join, which the later workflows give back with their results.
 *
 * @remarks
 * Each join numbers its findings afresh, so an id means nothing without the join that gave it. The
 * mark is made from the files that the readers are given: a join that comes out the same keeps it.
 *
 * @packageDocumentation
 */

import { createHash } from 'node:crypto';

import { z } from 'zod';

const markedSchema = z.object({
  type: z.literal('result'),
  result: z.object({ join: z.string() }),
});

/** Mark the files of findings that one join wrote. */
export function markOf(files: readonly string[]): string {
  return createHash('sha256').update(JSON.stringify(files)).digest('hex').slice(0, 8);
}

/** The marks, other than the one given, that results in some journals carry. */
export function resultsOfOtherJoins(lines: readonly unknown[], mark: string): readonly string[] {
  const marks = lines.flatMap((line) => {
    const parsed = markedSchema.safeParse(line);
    return parsed.success ? [parsed.data.result.join] : [];
  });
  return [...new Set(marks)].filter((one) => one !== mark);
}
