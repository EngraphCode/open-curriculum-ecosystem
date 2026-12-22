# Ingestion Operations

Data loading, validation, and monitoring tools for the semantic search indices.

## Canonical Ingestion Process

The canonical way to ingest curriculum data is via the main CLI, from
`apps/oak-search-cli`. It reads bulk download files, builds new indexes and moves
the live aliases to them. Read
[Before you run a command that writes](../../README.md#before-you-run-a-command-that-writes) first.

```bash
# Full curriculum ingestion
pnpm es:ingest --bulk-dir ./bulk-downloads --verbose

# One subject, on the sandbox, without moving any alias
SEARCH_INDEX_TARGET=sandbox pnpm exec tsx bin/oaksearch.ts admin stage --bulk-dir ./bulk-downloads --subject-filter maths
```

There is no API mode, dry run, key stage filter or incremental mode. The options
are listed under [Flags](../../README.md#flags). `--bulk-dir` can be left out when
`BULK_DOWNLOAD_DIR` is set.

---

## Scripts

### `verify-ingestion.ts`

Validates ingested data for correctness and completeness.

**Usage**:

```bash
pnpm ingest:verify
pnpm ingest:verify --subject maths --key-stage ks4
```

**Purpose**: Data quality assurance after ingestion.

**What it validates**:

- The lessons of one subject and key stage in the bulk download, `maths` and `ks4`
  unless given, are in the primary `oak_lessons` index
- Missing lessons are listed

**Related files**:

- `verify-ingestion-lib.ts` - Core validation logic
- `verify-ingestion.unit.test.ts` - Tests for validation functions

---

## Common Workflows

### Full Ingestion & Validation

```bash
# 1. Create any missing indexes, and replace the synonym set
pnpm es:setup

# 2. Download the bulk data
pnpm bulk:download

# 3. Ingest all curriculum data
pnpm es:ingest --bulk-dir ./bulk-downloads --verbose

# 4. Check one subject and key stage (repeat for others, naming the file that holds each)
pnpm ingest:verify --subject maths --key-stage ks4 --bulk-download bulk-downloads/maths-secondary.json

# 5. Check index status
pnpm es:status
```

### Interrupted Ingestion

An ingest cannot be resumed. Re-run the same command: it builds a new version from
the start, and the aliases move only when every document is indexed. A killed run can
hold its lifecycle lease for up to two minutes, and the command refuses to start until
the lease expires. An interrupted
`es:ingest` leaves its unfinished indexes behind; `pnpm exec tsx bin/oaksearch.ts admin list-orphans` lists them.

### Re-indexing After Schema Changes

```bash
# Create new curriculum indexes from the current mappings, ingest all data and move the live aliases to them
pnpm es:ingest --verbose
```

`es:ingest` does not update synonyms. If they changed, also run `pnpm build` at
the repository root, then `pnpm exec tsx bin/oaksearch.ts admin synonyms` in
`apps/oak-search-cli`.
This changes live search at once, even with the target set to sandbox, because
both targets share one synonym set.

### Search URL Field Reindex Boundary

When deploying code changes that affect search document building or Oak URL
generation, some improvements only appear in the search index after a
re-ingest. Current code in `src/lib/indexing/` emits the following URL fields
for fresh documents:

| Field          | Source file                    | Status                                               |
| -------------- | ------------------------------ | ---------------------------------------------------- |
| `lesson_url`   | `lesson-document-builder.ts`   | Required; emitted via `generateLessonOakUrl()`       |
| `unit_url`     | `unit-document-core.ts`        | Required; emitted via `generateUnitOakUrl()`         |
| `unit_urls`    | `lesson-document-core.ts`      | Required; array of Oak unit URLs                     |
| `sequence_url` | `sequence-document-builder.ts` | Required; emitted via `generateSequenceOakUrl()`     |
| `thread_url`   | `thread-document-builder.ts`   | Intentionally omitted (threads have no Oak web page) |

The `generate*OakUrl()` helpers live in `oak-url-convenience.ts` in
`@oaknational/curriculum-sdk`. See
[ADR-145](../../../../docs/architecture/architectural-decisions/145-oak-url-naming-collision-remediation.md)
for the rename from `canonicalUrl` to `oakUrl`.

Existing indexed documents retain their old values until a re-ingest replaces
them. Common stale-index symptoms:

- Search results contain `thread_url` values even though current code omits
  the field.
- `lesson_url` values use an older URL pattern from before the Oak URL rename.

These are not code bugs when fresh documents emit the current shape; they clear
after a re-ingest.

The `thread_url` field remains optional in the Elasticsearch mapping and Zod
schema for backward compatibility with existing indexed documents. The generated
field definitions live at
`packages/sdks/oak-sdk-codegen/code-generation/typegen/search/field-definitions/curriculum.ts`.

### Post-deploy Reindex Validation

After deploying document-building or URL-generation changes, run this workflow
from the `apps/oak-search-cli` workspace:

```bash
# 1. Re-download bulk data from the upstream API
pnpm bulk:download

# 2. Regenerate codegen artefacts from fresh bulk data
pnpm bulk:codegen

# 3. Re-ingest all subjects into new curriculum indexes and move the live aliases to them
pnpm es:ingest --verbose

# 4. Verify lesson coverage for one subject and key stage (repeat for others, naming the file that holds each)
pnpm ingest:verify --subject maths --key-stage ks4 --bulk-download bulk-downloads/maths-secondary.json

# 5. Check index health
pnpm es:status
```

If synonyms changed, also update them as in
[Re-indexing After Schema Changes](#re-indexing-after-schema-changes).

Validation checklist after re-ingest:

1. Run `pnpm ingest:verify` for each subject and key stage you need to check, with
   `--bulk-download <file>` naming the file that holds it, such as
   `bulk-downloads/history-secondary.json`, and confirm no lessons are missing.
2. Run `pnpm es:status` and confirm indices are green with expected document
   counts.
3. Spot-check search results for `thread_url`; the field should be absent from
   newly indexed thread documents.
4. Spot-check `lesson_url`, `unit_url`, and `sequence_url`; values should use
   the current Oak URL format.

### Stale `thread_url` Cleanup

When `thread_url` is made optional in thread index documents, existing
`oak_threads` records may still contain old values from previous ingestions.
A full ingest builds new indexes without them:

```bash
pnpm es:ingest --bulk-dir ./bulk-downloads --verbose
```

Notes:

- Requires bulk download files in `./bulk-downloads` (run `pnpm bulk:download` first).
- Threads cannot be re-indexed on their own.
- This is safe because `thread_url` is optional in the schema.
- Thread builders never emit `thread_url`, so the new indexes hold no stale values.

### Refreshing Transcripts

Many lessons legitimately have no transcript (art, PE, etc.). Ingestion reads
transcripts from the bulk download files, so to pick up newly added ones, download
the files again and re-ingest:

```bash
pnpm bulk:download
pnpm es:ingest --bulk-dir ./bulk-downloads --verbose
```

---

## Architecture

The ingestion pipeline uses a pattern-aware traversal strategy to handle
the 7 different curriculum structural patterns:

| Pattern               | Description                            | Subjects          |
| --------------------- | -------------------------------------- | ----------------- |
| `simple-flat`         | Standard year → units → lessons        | Most KS1-KS3      |
| `tier-variants`       | Year → tiers → units                   | Maths KS4         |
| `exam-subject-split`  | Year → exam subjects → tiers → units   | Science KS4       |
| `exam-board-variants` | Multiple sequences (AQA, Edexcel, OCR) | 12 subjects KS4   |
| `unit-options`        | Units with unitOptions[]               | 6 subjects KS4    |
| `no-ks4`              | No KS4 content                         | Cooking-nutrition |
| `empty`               | No content for combination             | Edge cases        |

**Implementation**: See `src/lib/indexing/curriculum-pattern-config.ts`

---

## Known Issues & Workarounds

### Upstream API Pagination Bug

**Issue**: The unfiltered `/lessons` endpoint returns incomplete data
(see [ADR-083](../../../../docs/architecture/architectural-decisions/083-complete-lesson-enumeration-strategy.md)).

**Workaround**: Use `fetchAllLessonsByUnit()` which fetches lessons unit-by-unit.

**Status**: Documented in API wishlist, workaround implemented.

---

## Related Documentation

- [ADR-080](../../../../docs/architecture/architectural-decisions/080-curriculum-data-denormalization-strategy.md) - Curriculum patterns
- [ADR-083](../../../../docs/architecture/architectural-decisions/083-complete-lesson-enumeration-strategy.md) - Lesson enumeration strategy
- [ADR-087](../../../../docs/architecture/architectural-decisions/087-batch-atomic-ingestion.md) - Batch-atomic ingestion
- `.agent/plans/archive/semantic-search-archive-dec25/current-state.md` - Archived system snapshot
