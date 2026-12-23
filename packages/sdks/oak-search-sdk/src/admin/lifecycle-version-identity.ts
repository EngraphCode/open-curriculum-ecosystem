/**
 * Pure version-identity functions for the blue/green lifecycle (ADR-130).
 *
 * Leaf module with no lifecycle imports — provides version extraction,
 * the check that text is one exact version, orphan identification, and the
 * `OrphanedVersion` type.
 */

import type { Result } from '@oaknational/result';
import { ok, err } from '@oaknational/result';
import type { AdminError } from '../types/admin-types.js';

/** A version that is not pointed to by any alias or by the metadata previous_version. */
export interface OrphanedVersion {
  readonly version: string;
  readonly indexNames: readonly string[];
}

/**
 * Extract the version suffix from a versioned index name.
 *
 * Index names follow the pattern `{base}_{targetSuffix}_{version}` where
 * version is `vYYYY-MM-DD-HHmmss`. We match the last `_v` followed by a
 * timestamp to avoid false matches on base name components.
 *
 * @param indexName - Physical index name (e.g. `oak_lessons_v2026-03-07-143022`)
 * @returns The version string (e.g. `v2026-03-07-143022`) or `null` if not found
 */
export function extractVersionFromIndexName(indexName: string): string | null {
  const match = /_(v\d{4}-\d{2}-\d{2}-\d{6})$/.exec(indexName);
  return match?.[1] ?? null;
}

/**
 * Require text to be one exact version name, as the lifecycle generates it.
 *
 * Elasticsearch reads an index name as an expression, so a wildcard, a comma
 * list or a `sandbox_` prefix in place of a version reaches indexes that a
 * comparison with the live version does not see. An operation that takes a
 * version from its caller checks it here before it reads or changes anything.
 *
 * @param version - Text given as a version
 * @returns `ok` for one exact version, or a `validation_error`
 */
export function requireExactVersion(version: string): Result<void, AdminError> {
  if (extractVersionFromIndexName(`_${version}`) === version) {
    return ok(undefined);
  }
  return err({
    type: 'validation_error',
    message:
      `${JSON.stringify(version)} is not an exact version name. Give one full version, ` +
      `vYYYY-MM-DD-HHmmss (for example v2026-03-07-143022), with no wildcard, list or prefix. ` +
      `Nothing was changed.`,
  });
}

/**
 * Identify orphaned versions from a list of versioned index names.
 *
 * A version is orphaned if it is neither an alias target nor the
 * metadata `previous_version` (rollback target). Pure function —
 * takes pre-resolved data, no I/O.
 *
 * @param aliasTargetVersions - Versions currently serving live aliases
 * @param metaPreviousVersion - The rollback target from index metadata, or null
 * @param allVersionedIndexNames - All versioned index names across all kinds
 * @returns Orphaned versions grouped with their index names
 */
export function identifyOrphanedVersions(
  aliasTargetVersions: ReadonlySet<string>,
  metaPreviousVersion: string | null,
  allVersionedIndexNames: readonly string[],
): readonly OrphanedVersion[] {
  const byVersion = new Map<string, string[]>();
  for (const indexName of allVersionedIndexNames) {
    const version = extractVersionFromIndexName(indexName);
    if (version === null) {
      continue;
    }
    const existing = byVersion.get(version);
    if (existing) {
      existing.push(indexName);
    } else {
      byVersion.set(version, [indexName]);
    }
  }

  const orphans: OrphanedVersion[] = [];
  for (const [version, indexNames] of byVersion) {
    if (aliasTargetVersions.has(version)) {
      continue;
    }
    if (version === metaPreviousVersion) {
      continue;
    }
    orphans.push({ version, indexNames });
  }
  return orphans;
}
