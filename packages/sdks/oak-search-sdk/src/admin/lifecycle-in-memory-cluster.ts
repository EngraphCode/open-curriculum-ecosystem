/**
 * In-memory search cluster for lifecycle tests (ADR-130).
 *
 * Holds the state the lifecycle operations change: the versioned indexes that
 * exist, the index each live name points to, and the one metadata record. A
 * deletion really removes an index, so a test asserts what is left after an
 * operation and not which calls were made.
 */

import { ok } from '@oaknational/result';
import type { IndexMetaDoc } from '@oaknational/sdk-codegen/search';
import type {
  AliasTargetInfo,
  AliasTargetMap,
  IndexLifecycleDeps,
} from '../types/index-lifecycle-types.js';
import {
  BASE_INDEX_NAMES,
  SEARCH_INDEX_KINDS,
  resolveAliasName,
  resolveVersionedIndexName,
  type SearchIndexKind,
} from '../internal/index.js';
import { STUB_INGEST_RESULT } from './lifecycle-test-helpers.js';

const TARGET = 'primary';

/** The state a test starts from. */
interface InitialClusterState {
  /** Versions whose six indexes all exist. */
  readonly versions: readonly string[];
  /** Version all six live names point to, or null when no live name is bound. */
  readonly liveVersion: string | null;
  /** Version the metadata record names as current. */
  readonly recordedVersion: string;
  /** Version the metadata record names for rollback. */
  readonly recordedPreviousVersion: string;
  /** Version name a `versionedIngest` is given. */
  readonly nextVersion: string;
}

/** Lifecycle deps over an in-memory cluster, with readers of its present state. */
interface InMemoryCluster {
  readonly deps: IndexLifecycleDeps;
  /** Every physical index that exists. */
  readonly indexNames: () => ReadonlySet<string>;
  /** The physical index each of the six live names points to. */
  readonly liveIndexNames: () => readonly (string | null)[];
  /** The metadata record. */
  readonly meta: () => IndexMetaDoc;
}

/** The six physical index names of one version, in index-kind order. */
export function indexNamesOf(version: string): readonly string[] {
  return SEARCH_INDEX_KINDS.map((kind) =>
    resolveVersionedIndexName(BASE_INDEX_NAMES[kind], TARGET, version),
  );
}

/** Describe what one live name points to. */
function describeAlias(targetIndex: string | undefined): AliasTargetInfo {
  return targetIndex === undefined
    ? { isAlias: false, targetIndex: null, isBareIndex: false }
    : { isAlias: true, targetIndex, isBareIndex: false };
}

/** Describe what all six live names point to. */
function describeAliases(aliases: ReadonlyMap<string, string>): AliasTargetMap {
  const describe = (kind: SearchIndexKind): AliasTargetInfo =>
    describeAlias(aliases.get(resolveAliasName(BASE_INDEX_NAMES[kind], TARGET)));
  return {
    lessons: describe('lessons'),
    units: describe('units'),
    unit_rollup: describe('unit_rollup'),
    sequences: describe('sequences'),
    sequence_facets: describe('sequence_facets'),
    threads: describe('threads'),
  };
}

/** The live names bound to one version, or none when no version is live. */
function bindAliases(liveVersion: string | null): Map<string, string> {
  if (liveVersion === null) {
    return new Map();
  }
  return new Map(
    SEARCH_INDEX_KINDS.map((kind) => [
      resolveAliasName(BASE_INDEX_NAMES[kind], TARGET),
      resolveVersionedIndexName(BASE_INDEX_NAMES[kind], TARGET, liveVersion),
    ]),
  );
}

/** Create an in-memory cluster and the lifecycle deps that read and change it. */
export function createInMemoryCluster(initial: InitialClusterState): InMemoryCluster {
  const indexes = new Set(initial.versions.flatMap(indexNamesOf));
  const aliases = bindAliases(initial.liveVersion);
  let meta: IndexMetaDoc = {
    version: initial.recordedVersion,
    previous_version: initial.recordedPreviousVersion,
    ingested_at: '2026-01-01T00:00:00Z',
    subjects: [],
    key_stages: [],
    duration_ms: 0,
    doc_counts: {},
  };

  return {
    deps: {
      createVersionedIndexes: async (version) => {
        indexNamesOf(version).forEach((name) => indexes.add(name));
        return ok(undefined);
      },
      runVersionedIngest: async () => ok(STUB_INGEST_RESULT),
      resolveCurrentAliasTargets: async () => ok(describeAliases(aliases)),
      atomicAliasSwap: async (swaps) => {
        swaps.forEach(({ alias, toIndex }) => aliases.set(alias, toIndex));
        return ok(undefined);
      },
      readIndexMeta: async () => ok(meta),
      writeIndexMeta: async (next) => {
        meta = next;
        return ok(undefined);
      },
      listVersionedIndexes: async (baseName) =>
        ok([...indexes].filter((name) => name.startsWith(`${baseName}_v`))),
      deleteVersionedIndex: async (name) => {
        indexes.delete(name);
        return ok(undefined);
      },
      // The real count accepts a pattern and passes for one that matches, so it is no guard here.
      verifyDocCounts: async () => ok(undefined),
      generateVersion: () => initial.nextVersion,
      target: TARGET,
    },
    indexNames: () => new Set(indexes),
    liveIndexNames: () =>
      SEARCH_INDEX_KINDS.map((kind) => describeAliases(aliases)[kind].targetIndex),
    meta: () => meta,
  };
}
