/**
 * The sessions that a session comes from, by its own word and by theirs.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';
import { z } from 'zod';

import { parseJsonLine } from '../core/parse-json-line.js';
import type { SkillUseFileSystem } from '../skill-use/file-system.js';
import type { Origin, Row } from './transcript.js';

/** The other sessions that a session comes from, or why no figure can be given. */
export function originsOf(
  id: string,
  main: readonly Row[],
  sessions: readonly string[],
): Result<readonly Origin[], string> {
  const derived = main.findLast((row) => row.kind === 'derived');
  if (derived !== undefined && derived.origins === undefined) {
    return err(
      'The session comes from another in a way that cannot be read, so calls that were copied cannot be told from its own, and no figure is given.',
    );
  }
  const origins = (derived?.origins ?? []).filter((origin) => origin.id !== id);
  return origins.every((origin) => !origin.isCopied || sessions.includes(origin.id ?? ''))
    ? ok(origins)
    : err(
        'The session goes on from another, whose file is not in the folder, so the calls that were copied from it cannot be told from its own, and no figure is given.',
      );
}

const continuedRow = z.object({
  type: z.literal('continued-in'),
  continuedInSessionId: z.string(),
});

/** The sessions whose files say that they are continued in this one. */
export async function claimsOn(
  fs: SkillUseFileSystem,
  project: string,
  id: string,
  sessions: readonly string[],
): Promise<readonly string[]> {
  const found = new Set<string>();
  for (const session of sessions.filter((one) => one !== id)) {
    for await (const line of fs.readLines(`${project}/${session}.jsonl`)) {
      const row = line.includes(id) ? continuedRow.safeParse(parseJsonLine(line)).data : undefined;
      if (row?.continuedInSessionId === id) {
        found.add(session);
      }
    }
  }
  return [...found];
}
