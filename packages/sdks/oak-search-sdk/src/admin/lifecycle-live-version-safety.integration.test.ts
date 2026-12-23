/**
 * Integration tests for what the lifecycle operations delete and refuse (ADR-130).
 *
 * Going live must never delete the version just made live or the one kept for
 * rollback, and a refusal must come before anything changes. Each test runs a
 * real operation over injected fakes (ADR-078) and asserts what it returned,
 * which indexes it deleted and what it wrote to the metadata record.
 */

import { describe, it, expect, vi } from 'vitest';
import { err, ok } from '@oaknational/result';
import type { IndexMetaDoc } from '@oaknational/sdk-codegen/search';
import type { AliasTargetMap, IndexLifecycleDeps } from '../types/index-lifecycle-types.js';
import {
  BASE_INDEX_NAMES,
  SEARCH_INDEX_KINDS,
  resolveVersionedIndexName,
} from '../internal/index.js';
import { createIndexLifecycleService } from './index-lifecycle-service.js';
import { validateVersionDeletion } from './lifecycle-orphan-detection.js';
import {
  NO_ALIAS_TARGETS,
  buildPostSwapAliasTargets,
  createFakeDeps,
} from './lifecycle-test-helpers.js';

const OLDEST = 'v2026-01-01-000000';
const OLDER = 'v2026-02-01-000000';
const MIDDLE = 'v2026-03-01-000000';
const NEWER = 'v2026-04-01-000000';
const NEWEST = 'v2026-05-01-000000';
const ALL_VERSIONS = [OLDEST, OLDER, MIDDLE, NEWER, NEWEST];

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

/** The six physical index names of one version. */
function indexNamesOf(version: string): readonly string[] {
  return SEARCH_INDEX_KINDS.map((kind) =>
    resolveVersionedIndexName(BASE_INDEX_NAMES[kind], 'primary', version),
  );
}

/** A metadata record that names a current and a previous version. */
function record(version: string, previousVersion: string): IndexMetaDoc {
  return {
    version,
    previous_version: previousVersion,
    ingested_at: '2026-01-01T00:00:00Z',
    subjects: [],
    key_stages: [],
    duration_ms: 0,
    doc_counts: {},
  };
}

/** Fakes over a cluster that holds all five versions, collecting deletions and record writes. */
function createCollectingDeps(meta: IndexMetaDoc, overrides: Partial<IndexLifecycleDeps>) {
  const deleted: string[] = [];
  const written: IndexMetaDoc[] = [];
  const deps = createFakeDeps({
    readIndexMeta: async () => ok(meta),
    listVersionedIndexes: async (base) => ok(ALL_VERSIONS.map((version) => `${base}_${version}`)),
    deleteVersionedIndex: async (name) => {
      deleted.push(name);
      return ok(undefined);
    },
    writeIndexMeta: async (next) => {
      written.push(next);
      return ok(undefined);
    },
    ...overrides,
  });
  return { deps, deleted, written };
}

/** Alias targets read before the switch, then those read after it. */
function switching(
  before: AliasTargetMap,
  liveAfter: string,
): Pick<IndexLifecycleDeps, 'resolveCurrentAliasTargets'> {
  return {
    resolveCurrentAliasTargets: vi
      .fn()
      .mockResolvedValueOnce(ok(before))
      .mockResolvedValue(ok(buildPostSwapAliasTargets(liveAfter, 'primary'))),
  };
}

/** Fakes with MIDDLE live and OLDER kept for rollback, on which any change fails. */
function createUnchangeableDeps(): IndexLifecycleDeps {
  const changed = err({ type: 'es_error', message: 'a change was attempted' } as const);
  return createFakeDeps({
    readIndexMeta: async () => ok(record(MIDDLE, OLDER)),
    resolveCurrentAliasTargets: async () => ok(buildPostSwapAliasTargets(MIDDLE, 'primary')),
    atomicAliasSwap: async () => changed,
    writeIndexMeta: async () => changed,
  });
}

describe('promote', () => {
  it('keeps the promoted and the replaced version when two newer versions exist', async () => {
    const { deps, deleted, written } = createCollectingDeps(
      record(OLDER, OLDEST),
      switching(buildPostSwapAliasTargets(OLDER, 'primary'), MIDDLE),
    );

    const result = await createIndexLifecycleService(deps).promote(MIDDLE);

    expect(result).toMatchObject({ ok: true, value: { version: MIDDLE, previousVersion: OLDER } });
    expect(written).toMatchObject([{ version: MIDDLE, previous_version: OLDER }]);
    expect(new Set(deleted)).toEqual(new Set(indexNamesOf(OLDEST)));
  });

  it('keeps the recorded previous version when it is made live with no live name bound', async () => {
    const { deps, deleted } = createCollectingDeps(
      record(MIDDLE, OLDER),
      switching(NO_ALIAS_TARGETS, OLDER),
    );

    const result = await createIndexLifecycleService(deps).promote(OLDER);

    expect(result).toMatchObject({ ok: true, value: { version: OLDER, previousVersion: MIDDLE } });
    expect(new Set(deleted)).toEqual(new Set(indexNamesOf(OLDEST)));
  });

  it('keeps the rollback version when the version the record names is made live again', async () => {
    const { deps, deleted, written } = createCollectingDeps(
      record(MIDDLE, OLDER),
      switching(NO_ALIAS_TARGETS, MIDDLE),
    );

    const result = await createIndexLifecycleService(deps).promote(MIDDLE);

    expect(result).toMatchObject({ ok: true, value: { version: MIDDLE, previousVersion: OLDER } });
    expect(written).toMatchObject([{ version: MIDDLE, previous_version: OLDER }]);
    expect(new Set(deleted)).toEqual(new Set(indexNamesOf(OLDEST)));
  });

  it('keeps the promoted version and names no rollback version when the record names it as its own previous version', async () => {
    const { deps, deleted } = createCollectingDeps(
      record(MIDDLE, MIDDLE),
      switching(NO_ALIAS_TARGETS, MIDDLE),
    );

    const result = await createIndexLifecycleService(deps).promote(MIDDLE);

    expect(result).toMatchObject({ ok: true, value: { version: MIDDLE, previousVersion: null } });
    expect(new Set(deleted)).toEqual(new Set([OLDEST, OLDER].flatMap(indexNamesOf)));
  });

  it('refuses the version that is already live before anything changes', async () => {
    const result = await createIndexLifecycleService(createUnchangeableDeps()).promote(MIDDLE);

    expect(result).toMatchObject({ ok: false, error: { type: 'validation_error' } });
  });

  it.each(NOT_ONE_VERSION)('refuses %s before anything changes', async (_, version) => {
    const result = await createIndexLifecycleService(createUnchangeableDeps()).promote(version);

    expect(result).toMatchObject({ ok: false, error: { type: 'validation_error' } });
  });
});

describe('versionedIngest', () => {
  it('keeps the new and the replaced version when the new name sorts older than two others', async () => {
    const { deps, deleted } = createCollectingDeps(record(OLDER, OLDEST), {
      ...switching(buildPostSwapAliasTargets(OLDER, 'primary'), MIDDLE),
      generateVersion: () => MIDDLE,
    });

    const result = await createIndexLifecycleService(deps).versionedIngest({ bulkDir: 'bulk' });

    expect(result).toMatchObject({ ok: true, value: { version: MIDDLE, previousVersion: OLDER } });
    expect(new Set(deleted)).toEqual(new Set(indexNamesOf(OLDEST)));
  });
});

describe('validateVersionDeletion', () => {
  it.each(NOT_ONE_VERSION)('blocks %s, even with force', async (_, version) => {
    expect(await validateVersionDeletion(createUnchangeableDeps(), version, true)).toMatchObject({
      blocked: true,
    });
  });

  it('blocks the live version, even with force', async () => {
    expect(await validateVersionDeletion(createUnchangeableDeps(), MIDDLE, true)).toMatchObject({
      blocked: true,
    });
  });

  it('blocks the version kept for rollback without force', async () => {
    expect(await validateVersionDeletion(createUnchangeableDeps(), OLDER, false)).toMatchObject({
      blocked: true,
    });
  });

  it('allows the version kept for rollback with force', async () => {
    expect(await validateVersionDeletion(createUnchangeableDeps(), OLDER, true)).toEqual({
      blocked: false,
    });
  });

  it('allows one exact version that is neither live nor kept for rollback', async () => {
    expect(await validateVersionDeletion(createUnchangeableDeps(), OLDEST, false)).toEqual({
      blocked: false,
    });
  });
});
