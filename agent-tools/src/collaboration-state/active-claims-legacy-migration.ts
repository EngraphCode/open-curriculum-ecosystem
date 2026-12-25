/**
 * One-time migration of a legacy active-claims file (schema_version 1.3.0,
 * carrying the flat `commit_queue` array) into the 1.4.0 shape: the queue
 * entries drop, since nothing uses them, and the claims file rewrites with
 * its claims rows carried over value- and key-order-intact, re-serialised at
 * the canonical two-space
 * format. REPLACE, never bridge: the runtime readers accept only
 * the new shape and route a legacy file through this migration on first
 * contact.
 */
import { readFile } from 'node:fs/promises';

import { unwrapOrThrow } from '@oaknational/result';

import { getJsonValue, isJsonObject, parseJsonTextResult } from '../core/json.js';
import { planLegacyActiveClaimsMigration } from './active-claims-legacy-migration-plan.js';
import { activeClaimsWriteValidator } from './state-io-write-validators.js';
import { writeJsonFileWithinTransaction } from './transaction.js';
import { runJsonStateTransaction } from './transaction-runner.js';

/**
 * A legacy file is valid JSON at exactly schema_version 1.3.0 still carrying
 * a `commit_queue` array — the one shape this migration is defined over.
 * Malformed JSON is NOT legacy, and neither is any OTHER version: both flow
 * to the current parser's loud failure path unchanged (latest-only support;
 * a 1.1.0/1.2.0 file keeps its actionable version-pin rejection).
 */
export function isLegacyActiveClaimsText(text: string): boolean {
  const parsed = parseJsonTextResult(text, 'active-claims registry');
  return (
    parsed.ok &&
    isJsonObject(parsed.value) &&
    getJsonValue(parsed.value, 'schema_version') === '1.3.0' &&
    Array.isArray(getJsonValue(parsed.value, 'commit_queue'))
  );
}

/**
 * Execute the migration under the claims file's transaction lock. The text
 * is re-read and re-detected inside the lock, so a concurrent reader that
 * migrated first turns this call into a no-op instead of a double-write. The
 * write gate judges the whole document before anything is written, so a
 * refusal leaves the legacy file untouched.
 */
export async function migrateLegacyActiveClaimsFile(input: {
  readonly activePath: string;
}): Promise<void> {
  await runJsonStateTransaction({
    filePaths: [input.activePath],
    operation: async () => {
      const text = await readFile(input.activePath, 'utf8');
      if (!isLegacyActiveClaimsText(text)) {
        return;
      }
      const migrated = unwrapOrThrow(
        planLegacyActiveClaimsMigration({ text, path: input.activePath }),
      );

      await writeJsonFileWithinTransaction({
        filePath: input.activePath,
        value: migrated,
        validateText: activeClaimsWriteValidator(input.activePath),
      });
    },
  });
}
