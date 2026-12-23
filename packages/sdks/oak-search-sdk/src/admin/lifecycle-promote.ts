/**
 * Promote orchestration for blue/green lifecycle (ADR-130).
 *
 * Coordinates verification, alias swap, metadata commit, and cleanup
 * for promoting a staged version to live. The atomic swap/commit/rollback
 * mechanism is in lifecycle-promote-swap.ts.
 */

import type { Result } from '@oaknational/result';
import { ok, err } from '@oaknational/result';
import type { IndexMetaDoc } from '@oaknational/sdk-codegen/search';
import type { AdminError } from '../types/admin-types.js';
import type {
  AliasTargetMap,
  AliasLifecycleDeps,
  PromoteResult,
} from '../types/index-lifecycle-types.js';
import { cleanupOldGenerations, versionsToKeep } from './lifecycle-cleanup.js';
import { enforceMetadataAliasCoherence } from './lifecycle-meta-alias-coherence.js';
import { extractLiveVersions } from './lifecycle-orphan-detection.js';
import { promoteSwapAndCommit } from './lifecycle-promote-swap.js';
import { requireExactVersion } from './lifecycle-version-identity.js';

const PROMOTE_MIN_DOC_COUNT = 1;

/** Verify the version can be promoted and resolve the previous version from metadata. */
async function verifyAndResolvePrevious(
  deps: AliasLifecycleDeps,
  version: string,
): Promise<Result<{ previousVersion: string | null; targets: AliasTargetMap }, AdminError>> {
  const exactVersion = requireExactVersion(version);
  if (!exactVersion.ok) {
    return exactVersion;
  }
  const existsResult = await deps.verifyDocCounts(version, PROMOTE_MIN_DOC_COUNT);
  if (!existsResult.ok) {
    return err({
      type: 'validation_error',
      message:
        `Cannot promote version ${version}: ` +
        `indexes do not exist or are empty. ${existsResult.error.message}`,
    });
  }

  const metaResult = await deps.readIndexMeta();
  if (!metaResult.ok) {
    return metaResult;
  }
  const recordedVersion = metaResult.value?.version ?? null;
  const targetsResult = await resolvePromoteTargets(deps, recordedVersion);
  if (!targetsResult.ok) {
    return targetsResult;
  }
  const notLiveResult = refuseLiveVersion(targetsResult.value, version);
  if (!notLiveResult.ok) {
    return notLiveResult;
  }
  return ok({
    previousVersion: resolvePreviousVersion(metaResult.value, version),
    targets: targetsResult.value,
  });
}

/**
 * Resolve the version to keep for rollback, which is never the promoted one.
 *
 * It is the version the record names as current. When that is the version
 * being promoted, as in a recovery with no live names bound, it is the earlier
 * version the record already keeps for rollback.
 */
function resolvePreviousVersion(meta: IndexMetaDoc | null, version: string): string | null {
  const replaced = meta?.version === version ? meta.previous_version : meta?.version;
  return replaced === undefined || replaced === version ? null : replaced;
}

/**
 * Refuse a version that is already live.
 *
 * There is nothing to switch, and going on would still rewrite the metadata
 * record and delete old versions.
 */
function refuseLiveVersion(targets: AliasTargetMap, version: string): Result<void, AdminError> {
  if (!extractLiveVersions(targets).has(version)) {
    return ok(undefined);
  }
  return err({
    type: 'validation_error',
    message: `Version ${version} is already live, so there is nothing to promote. Nothing was changed.`,
  });
}

/** Resolve and validate current alias targets for promote. */
async function resolvePromoteTargets(
  deps: AliasLifecycleDeps,
  recordedVersion: string | null,
): Promise<Result<AliasTargetMap, AdminError>> {
  const aliasResult = await deps.resolveCurrentAliasTargets();
  if (!aliasResult.ok) {
    return aliasResult;
  }
  const coherenceResult = enforceMetadataAliasCoherence(
    recordedVersion,
    aliasResult.value,
    'promote',
  );
  if (!coherenceResult.ok) {
    return coherenceResult;
  }
  return ok(aliasResult.value);
}

/** Run cleanup and log the outcome. */
async function cleanupAndLog(
  deps: AliasLifecycleDeps,
  version: string,
  previousVersion: string | null,
): Promise<{ deleted: number; failed: number }> {
  const cleanupResult = await cleanupOldGenerations(deps, versionsToKeep(version, previousVersion));
  if (cleanupResult.failed > 0) {
    deps.logger?.warn('Some old indexes failed to delete during cleanup', {
      deleted: cleanupResult.deleted,
      failed: cleanupResult.failed,
    });
  }
  deps.logger?.info('Promote complete', {
    version,
    previousVersion,
    indexesCleanedUp: cleanupResult.deleted,
  });
  return cleanupResult;
}

/**
 * Promote a staged version: verify, swap aliases, write metadata, cleanup.
 *
 * Refuses, before anything changes, text that is not one exact version name
 * and the version that is already live. The clean-up keeps the promoted
 * version, the one it replaced and the two newest, and deletes the rest.
 */
export async function promote(
  deps: AliasLifecycleDeps,
  version: string,
): Promise<Result<PromoteResult, AdminError>> {
  deps.logger?.info('Starting search index promote', { version });
  const verified = await verifyAndResolvePrevious(deps, version);
  if (!verified.ok) {
    return verified;
  }
  const { previousVersion, targets } = verified.value;

  const swapResult = await promoteSwapAndCommit(deps, targets, version, previousVersion);
  if (!swapResult.ok) {
    return swapResult;
  }

  const cleanupResult = await cleanupAndLog(deps, version, previousVersion);
  return ok({
    version,
    previousVersion,
    indexesCleanedUp: cleanupResult.deleted,
    cleanupFailures: cleanupResult.failed,
  });
}
