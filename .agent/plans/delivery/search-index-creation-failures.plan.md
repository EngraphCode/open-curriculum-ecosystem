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

**Building waits for the owner to ratify this plan.** Ratifying it approves changing how the commands
read a refused creation.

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

1. **Ask, do not infer.** When a creation fails, look up what holds the name with
   `indices.resolveIndex`, as `alias-operations.ts` does, because `indices.exists` does not tell an
   index from an alias; a 404 means that nothing holds it. An index of that name counts as present.
   For `setup`'s six base names, but not `oak_meta`, so does an alias, because on a versioned target
   the base names are aliases. Everything else is an error, a failed lookup included.

   The lookup happens only after a creation is refused, which includes every run where `oak_meta`
   already exists. It needs the `view_index_metadata` privilege; a key without it is then refused
   before any document is written.

   The error's type cannot decide this: Elasticsearch answers an existing index with
   `resource_already_exists_exception`, but an alias with `invalid_index_name_exception`, which
   malformed names share. On Serverless the order and status of these errors are not established.

2. **`setup` returns the failure.** `runSetup` (`create-admin-service.ts:85`) returns an error naming
   each failed index and saying that the synonyms were already updated, since they are written first.
   The command already prints an error and sets exit code 1 on that result
   (`admin-sdk-commands.ts:62-66`). The ingest path makes the same check in `hasSetupError`
   (`build-lifecycle-deps.ts:52`); both use one function.

All seven creations are tried before a failure is returned, so a stop leaves up to six empty versioned
indexes, as it does today.

Where `oak_meta` is missing, `setup`, `versioned-ingest` and `stage` are all expected to fail until its
mapping is mended (row 3 of [`search-robustness`](../strategic/search-robustness.plan.md)). A new
cluster therefore cannot be set up until row 3 lands, so row 3 follows directly. Today `setup` prints
"complete" there, and `versioned-ingest` ingests everything before it fails.

## What this change makes untrue

Searched on 2026-12-22 across `packages/sdks/oak-search-sdk`, `apps/oak-search-cli`, `.agent` and
`docs` for `isResourceExistsError`, `createAllIndexes`, `SetupResult`, `es:setup`, `admin setup` and
descriptions of `setup`.

- **Now:** nothing. No instruction found tells anyone to rely on the false success.
- **With the change:** the comments in `admin-index-operations.ts` (45-54, 70-81), `create-admin-service.ts`
  (78), `types/admin-types.ts` (15) and `types/admin.ts` (66-75, which says that an index's failure stays
  inside a successful result); `isResourceExistsError` and its comment in `es-error-guards.ts` (18-27),
  which lose their only caller; and row 2 of the strategic node.
- **After:** the guides that set up a new cluster with `es:setup` (`docs/operations/environment-variables.md`
  line 250, ADR-063 lines 122 and 224, and the search CLI's README and guides). The command will exit
  non-zero there until row 3 lands, which makes them true again without an edit.

Everything else found in `.agent` is dated history or research, or stays true. The implementer runs the
same search again before the pull request is marked ready.

## Acceptance criteria

Tests are written first, against injected fakes; none contacts a search service.

- **AC1** — `repo-safe` — A creation refused for a bad mapping, bad settings or a malformed name, where
  nothing holds the name, is an error, and so is one whose lookup fails. Proof: tests through
  `admin.setup()` with a fake client.
- **AC2** — `repo-safe` — `setup` succeeds when every base name is an alias, and when every base name is
  an index. Proof: as AC1.
- **AC3** — `repo-safe` — `setup` exits non-zero, and does not print "complete", when any index failed;
  the error names the index and says the synonyms were updated. Proof: a test of the SDK result, and a
  test of the command's reporting with an injected result and exit-code setter; the reporting is first
  extracted so that both can be injected.
- **AC4** — `repo-safe` — A failed creation, `oak_meta` included, stops `versioned-ingest` and `stage`
  before any document is written or alias moved, and an alias holding a versioned name is a failure.
  Proof: tests over the real creation function with a fake client.
- **AC5** — `repo-safe` — Nothing the MCP server runs for search changes. Proof, recorded in the pull
  request: a comparison of two builds, in which the server's built files and the SDK's built retrieval
  files are byte-identical, and a search showing that the server calls no method of the admin service;
  building retrieval also constructs that service, which sends no request. The server's own files are
  not proof alone: it loads the SDK as a separate package, whose root also loads the admin code that
  this slice changes.

## Sign-off

Class C of [production change sign-off](../../../docs/engineering/production-change-sign-off.md): a
specialist review, then the owner's go-ahead on the pull request. The changed function is called by the
search app (`setup`, `versioned-ingest`, `stage`), which the rubric counts as user-facing, and its
behaviour changes on purpose, so it is not A or B. No class fits exactly, so the rule says to use the
higher one. The MCP server loads the changed code with the SDK's root but uses only retrieval
(`search-retrieval-factory.ts:21`); AC5 is the proof.

## Todos

One pull request, within the default budget of two review rounds.

## Out of scope

- Any change to a running Elasticsearch instance, or running a command against one.
- Removing the empty indexes a stop leaves: `list-orphans` shows them, and `delete-version` removes the
  one the run made; `cleanup-orphans` is not safe while the record of the live version is missing,
  because it can then delete the rollback version. Row 6 of the strategic node covers doing it
  automatically, which must never delete an index the run did not make.
- The `oak_meta` mapping: row 3, with its own word from the owner.
- A check of content mappings before the swap: a possible later guard. This slice removes the known
  route to a wrong mapping.
- The other rows of the strategic node.
