/**
 * The pure half of the legacy active-claims migration (schema_version 1.3.0
 * with the flat `commit_queue` array → 1.4.0, claims only): the rewritten
 * file, decided from the legacy file's text with no IO. Claims rows pass
 * through as their raw parsed values, since the migration does not audit
 * claims. Queue entries drop unread: nothing uses them. The IO half lives in
 * `active-claims-legacy-migration.ts`.
 */
import { err, flatMap, ok, type Result } from '@oaknational/result';
import { typeSafeEntries } from '@oaknational/type-helpers';

import { getJsonValue, isJsonObject, parseJsonTextResult } from '../core/json.js';
import { ACTIVE_CLAIMS_SCHEMA_VERSION } from './types.js';

/** The rewritten claims file: new schema version, claims rows preserved. */
interface MigratedActiveClaimsFile {
  readonly schema_version: typeof ACTIVE_CLAIMS_SCHEMA_VERSION;
  readonly claims: readonly unknown[];
}

/** Decide the new-shape file that a legacy file's text becomes. */
export function planLegacyActiveClaimsMigration(input: {
  readonly text: string;
  readonly path: string;
}): Result<MigratedActiveClaimsFile, Error> {
  return flatMap(parseJsonTextResult(input.text, input.path), (parsed) => {
    if (!isJsonObject(parsed)) {
      return err(new Error(`${input.path} must contain a JSON object`));
    }
    const claims = getJsonValue(parsed, 'claims');
    if (!Array.isArray(claims)) {
      return err(new Error(`${input.path} is not a legacy registry: claims array required`));
    }

    // Spread, never reconstruct: every sibling write preserves unrecognised
    // top-level fields so the write gate can refuse them loudly, and the
    // migration is not the one write allowed to drop them in silence.
    const preservedTopLevel = Object.fromEntries(
      typeSafeEntries(parsed).filter(([key]) => key !== 'commit_queue'),
    );
    return ok({ ...preservedTopLevel, schema_version: ACTIVE_CLAIMS_SCHEMA_VERSION, claims });
  });
}
