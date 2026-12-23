/**
 * Integration tests for what the lifecycle operations leave behind (ADR-130).
 *
 * Going live must never delete the version just made live or the one it
 * replaced. Each test runs a real operation over an in-memory cluster that
 * really deletes, and asserts the state that is left.
 */

import { describe, it, expect } from 'vitest';
import { createIndexLifecycleService } from './index-lifecycle-service.js';
import { createInMemoryCluster, indexNamesOf } from './lifecycle-in-memory-cluster.js';
import { validateVersionDeletion } from './lifecycle-orphan-detection.js';

const OLDEST = 'v2026-01-01-000000';
const OLDER = 'v2026-02-01-000000';
const MIDDLE = 'v2026-03-01-000000';
const NEWER = 'v2026-04-01-000000';
const NEWEST = 'v2026-05-01-000000';

/** Text that is not one exact version name, though each could reach a live index. */
const NOT_ONE_VERSION = [
  ['a wildcard', '*'],
  ['a partial version with a wildcard', 'v2026-03-*'],
  ['a list that starts with a version', `${NEWEST},oak_lessons_${MIDDLE}`],
  ['a list that ends with a version', `x,oak_lessons_${MIDDLE}`],
  ['a sandbox prefix', `sandbox_${MIDDLE}`],
  ['a partial version', 'v2026-03-01'],
  ['a version and a line break', `${MIDDLE}\n`],
  ['empty text', ''],
] as const;

describe('promote', () => {
  it('keeps every index of the promoted and the previous version when two newer versions exist', async () => {
    const cluster = createInMemoryCluster({
      versions: [OLDEST, OLDER, MIDDLE, NEWER, NEWEST],
      liveVersion: OLDER,
      recordedVersion: OLDER,
      recordedPreviousVersion: OLDEST,
      nextVersion: NEWEST,
    });

    const result = await createIndexLifecycleService(cluster.deps).promote(MIDDLE);

    expect(result).toMatchObject({ ok: true, value: { version: MIDDLE, previousVersion: OLDER } });
    expect(cluster.liveIndexNames()).toEqual(indexNamesOf(MIDDLE));
    expect(cluster.indexNames()).toEqual(
      new Set([OLDER, MIDDLE, NEWER, NEWEST].flatMap(indexNamesOf)),
    );
  });

  it('keeps the promoted version when no live name is bound and two newer versions exist', async () => {
    const cluster = createInMemoryCluster({
      versions: [OLDEST, OLDER, NEWER, NEWEST],
      liveVersion: null,
      recordedVersion: MIDDLE,
      recordedPreviousVersion: OLDER,
      nextVersion: NEWEST,
    });

    const result = await createIndexLifecycleService(cluster.deps).promote(OLDER);

    expect(result).toMatchObject({ ok: true });
    expect(cluster.liveIndexNames()).toEqual(indexNamesOf(OLDER));
    expect(cluster.indexNames()).toEqual(new Set([OLDER, NEWER, NEWEST].flatMap(indexNamesOf)));
  });

  it('refuses the version that is already live and changes nothing', async () => {
    const cluster = createInMemoryCluster({
      versions: [OLDEST, OLDER, MIDDLE, NEWER, NEWEST],
      liveVersion: MIDDLE,
      recordedVersion: MIDDLE,
      recordedPreviousVersion: OLDER,
      nextVersion: NEWEST,
    });

    const result = await createIndexLifecycleService(cluster.deps).promote(MIDDLE);

    expect(result).toMatchObject({ ok: false, error: { type: 'validation_error' } });
    expect(cluster.meta()).toMatchObject({ version: MIDDLE, previous_version: OLDER });
    expect(cluster.liveIndexNames()).toEqual(indexNamesOf(MIDDLE));
    expect(cluster.indexNames()).toEqual(
      new Set([OLDEST, OLDER, MIDDLE, NEWER, NEWEST].flatMap(indexNamesOf)),
    );
  });

  it.each(NOT_ONE_VERSION)('refuses %s and leaves live search as it was', async (_, version) => {
    const cluster = createInMemoryCluster({
      versions: [OLDER, MIDDLE],
      liveVersion: MIDDLE,
      recordedVersion: MIDDLE,
      recordedPreviousVersion: OLDER,
      nextVersion: NEWEST,
    });

    const result = await createIndexLifecycleService(cluster.deps).promote(version);

    expect(result).toMatchObject({ ok: false, error: { type: 'validation_error' } });
    expect(cluster.meta()).toMatchObject({ version: MIDDLE, previous_version: OLDER });
    expect(cluster.liveIndexNames()).toEqual(indexNamesOf(MIDDLE));
  });
});

describe('versionedIngest', () => {
  it('keeps every index of the new and the previous version when the new name sorts older than two others', async () => {
    const cluster = createInMemoryCluster({
      versions: [OLDEST, OLDER, NEWER, NEWEST],
      liveVersion: OLDER,
      recordedVersion: OLDER,
      recordedPreviousVersion: OLDEST,
      nextVersion: MIDDLE,
    });

    const result = await createIndexLifecycleService(cluster.deps).versionedIngest({
      bulkDir: 'bulk',
    });

    expect(result).toMatchObject({ ok: true, value: { version: MIDDLE, previousVersion: OLDER } });
    expect(cluster.liveIndexNames()).toEqual(indexNamesOf(MIDDLE));
    expect(cluster.indexNames()).toEqual(
      new Set([OLDER, MIDDLE, NEWER, NEWEST].flatMap(indexNamesOf)),
    );
  });
});

describe('validateVersionDeletion', () => {
  const { deps } = createInMemoryCluster({
    versions: [OLDEST, OLDER, MIDDLE],
    liveVersion: MIDDLE,
    recordedVersion: MIDDLE,
    recordedPreviousVersion: OLDER,
    nextVersion: NEWEST,
  });

  it.each(NOT_ONE_VERSION)('blocks %s, even with force', async (_, version) => {
    expect(await validateVersionDeletion(deps, version, true)).toMatchObject({ blocked: true });
  });

  it('allows one exact version that is neither live nor kept for rollback', async () => {
    expect(await validateVersionDeletion(deps, OLDEST, false)).toEqual({ blocked: false });
  });
});
