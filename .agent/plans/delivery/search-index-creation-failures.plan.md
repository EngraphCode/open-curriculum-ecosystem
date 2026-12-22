---
id: search-index-creation-failures
node_type: delivery
name: "A failed search index creation is reported as a failure"
overview: "Creating a search index reports success only when the index is there, so setup, versioned-ingest and stage stop on a real failure."
status: sketch
ratified_by: null
ratified_date: null
ratified_where: null
serves: search-robustness
impact_areas:
  - served-surface
tickets: []
depends_on: []
last_updated: 2026-12-22
---

# A failed search index creation is reported as a failure

**Building waits for the owner to ratify this plan.** That ratification is his word to mend the "any
400 means exists" fault, which he has reserved.

## Goal

When Elasticsearch refuses to create a search index, the command says so and stops: `setup` exits
non-zero, and `versioned-ingest` and `stage` write no document.

## User groups and value

- **Operators** can believe "Setup complete", and learn of a bad mapping before a long ingest.
- **People searching** are protected from live search moving onto an index with guessed mappings.

## Mechanism

`createIndex` (`packages/sdks/oak-search-sdk/src/admin/admin-index-operations.ts:83`) is shared:
`setup` calls it for the base names, and `versioned-ingest` and `stage` for newly versioned names.
All three also create `oak_meta`, last. Today any 400 or 409 counts as "exists" there.

1. **Ask, do not infer.** When a creation fails, look up what holds the name. An index of that name
   counts as present. For `setup`, so does an alias, because on a versioned target the base names are
   aliases. Everything else is an error, a failed lookup included. The error's type cannot decide
   this: Elasticsearch answers an existing index with `resource_already_exists_exception`, but an
   alias with `invalid_index_name_exception`, which malformed names share. On Serverless the order and
   status of these errors are not established.
2. **`setup` returns the failure.** `runSetup` (`create-admin-service.ts:85`) returns an error naming
   each failed index and saying that the synonyms were already updated, since they are written first.
   The command already prints an error and sets exit code 1 on that result
   (`admin-sdk-commands.ts:62-66`). The ingest path makes the same check in `hasSetupError`
   (`build-lifecycle-deps.ts:52`); both use one function.
3. **Clear what a stop leaves.** All seven creations are tried before the failure is returned, so a
   stop leaves up to six empty versioned indexes, and neither command removes them today. Both call
   the existing `cleanupOrphanedIndexes` for that version, as `stage` does after a failed ingest
   (`index-lifecycle-service.ts:155`): one line at each of `:91` and `:148`. It never deletes
   `oak_meta`. It is best effort: a deletion that fails is logged, and `list-orphans` shows the rest.

One consequence to accept: where `oak_meta` is missing, `versioned-ingest` and `stage` are expected to
refuse at the start until its mapping is mended (row 3 of
[`search-robustness`](../strategic/search-robustness.plan.md)). Today such a run ingests everything
first, and `versioned-ingest` can then fail after the swap.

## What this change makes untrue

Searched on 2026-12-22 across `packages/sdks/oak-search-sdk`, `apps/oak-search-cli` and ADR-130 for
`isResourceExistsError`, `already exist`, `created/exists`, `createVersionedIndexes` and descriptions
of `setup`.

- **Now:** nothing. No instruction tells anyone to rely on the false success.
- **With the change:** the comments in `admin-index-operations.ts` (45-54, 70-81), `create-admin-service.ts`
  (78), `types/admin-types.ts` (15) and `types/admin.ts` (66-75, which says that an index's failure stays
  inside a successful result); `isResourceExistsError` and its comment in
  `es-error-guards.ts` (18-27), which lose their only caller; and row 2 of the strategic node.
- **After:** the implementer runs the same search again before the pull request is marked ready.

## Acceptance criteria

Tests are written first, against injected fakes; none contacts a search service.

- **AC1** — `repo-safe` — A creation refused for a bad mapping, bad settings or a malformed name is an
  error, and so is one whose lookup fails. Proof: tests through `admin.setup()` with a fake client.
- **AC2** — `repo-safe` — `setup` succeeds when every base name is an alias, and when every base name is
  an index. Proof: as AC1.
- **AC3** — `repo-safe` — `setup` exits non-zero, and does not print "complete", when any index failed;
  the error names the index and says the synonyms were updated. Proof: a test of the SDK result, and a
  test of the command's reporting with an injected result and exit-code setter.
- **AC4** — `repo-safe` — A failed creation, `oak_meta` included, stops `versioned-ingest` and `stage`
  before any document is written or alias moved, and an alias holding a versioned name is a failure.
  Proof: tests over the real creation function with a fake client.
- **AC5** — `repo-safe` — After such a stop, that version's six indexes are deleted, nothing else is, and
  a failed deletion does not hide the first error. Proof: lifecycle tests with the existing fakes.
- **AC6** — `repo-safe` — Nothing the MCP server runs for search changes. Proof, recorded in the pull
  request: a comparison of two builds, in which the server's built files and the SDK's built retrieval
  files are byte-identical, and a search showing that the server calls no admin function. The server's
  own files are not proof alone: it loads the SDK as a separate package, whose root also loads the
  admin code that this slice changes.

## Sign-off

Class C of [production change sign-off](../../../docs/engineering/production-change-sign-off.md): a
specialist review, then the owner's go-ahead on the pull request. The changed function is called by the
search app (`setup`, `versioned-ingest`, `stage`), which the rubric counts as user-facing, and its
behaviour changes on purpose, so it is not A or B. It fits none of C's named boundaries exactly; the
rule takes the higher class when that is unclear. The MCP server loads the changed code with the SDK's
root but uses only retrieval (`search-retrieval-factory.ts:21`); AC6 is the proof.

## Todos

One pull request, within the default budget of two review rounds.

## Out of scope

- Any change to a running Elasticsearch instance, or running a command against one.
- The `oak_meta` mapping: row 3, with its own word from the owner.
- A check of content mappings before the swap: a possible later guard. This slice removes the known
  route to a wrong mapping.
- The other rows of the strategic node.
