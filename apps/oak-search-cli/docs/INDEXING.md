# Indexing Playbook

**Last Updated**: 2026-03-22

Use this guide when populating Elasticsearch Serverless with Oak Curriculum data.

## Data sources

- Lessons, units, threads and sequences come from the bulk download files. The Oak API, called through the CLI's SDK adapters, adds unit categories and, for subjects with KS4 tiers, KS4 context. Never perform raw HTTP requests. See [ADR-093](../../../docs/architecture/architectural-decisions/093-bulk-first-ingestion-strategy.md).
- SDK adapters must expose lesson-planning data, canonical URLs, sequences, provenance fields, and suggestion inputs. When the SDK schema changes, run `pnpm sdk-codegen` to regenerate the types, mappings and validators, then `pnpm build`.

## Canonical URLs

Canonical URLs aid traceability and deterministic fixtures:

- Lesson: `https://www.thenational.academy/teachers/lessons/{lesson_slug}`
- Unit: `https://www.thenational.academy/teachers/curriculum/{sequence_slug}/units/{unit_slug}`
- Sequence: `https://www.thenational.academy/teachers/curriculum/{sequence_slug}/units`
- Subject programmes: `https://www.thenational.academy/teachers/key-stages/{ks}/subjects/{subject_slug}/programmes`

## Index Schema Management

All Elasticsearch index mappings, Zod schemas, and TypeScript types are defined in the SDK at sdk-codegen time.

**NEVER** define mappings or document interfaces in this app. Import from SDK:

```typescript
import type { SearchLessonsIndexDoc } from '@oaknational/sdk-codegen/search';
import { OAK_LESSONS_MAPPING } from '@oaknational/curriculum-sdk/elasticsearch.js';
```

**Documentation**:

- **SDK Field Definitions Guide**: [`packages/sdks/oak-sdk-codegen/code-generation/typegen/search/README.md`](../../../packages/sdks/oak-sdk-codegen/code-generation/typegen/search/README.md)
- **Field Definitions Source**: [`packages/sdks/oak-sdk-codegen/code-generation/typegen/search/field-definitions/`](../../../packages/sdks/oak-sdk-codegen/code-generation/typegen/search/field-definitions/)

**Adding a field?**

1. Add to field definitions in SDK
2. Run `pnpm sdk-codegen`, then `pnpm build`, from repo root
3. Re-ingest with `pnpm es:ingest` in `apps/oak-search-cli`, which creates new curriculum indexes from the current mappings and moves the live aliases to them

## Field expectations

### Lessons (`oak_lessons`)

- Identifiers: `lesson_id`, `lesson_slug`, `unit_ids`, `unit_titles`.
- Metadata: `subject_slug`, `key_stage`, `years`, `lesson_keywords`, `key_learning_points`, `misconceptions_and_common_mistakes`, `teacher_tips`, `content_guidance`.
- Transcript: `lesson_content` with `term_vector: with_positions_offsets` for highlights.
- Semantic: `lesson_content_semantic` (`semantic_text`), the transcript, set only when the lesson has one; and `lesson_structure_semantic` (`semantic_text`), the lesson summary text.
- URLs: `lesson_url`, `unit_urls`.
- Suggestions: `title_suggest` completion field with contexts `{ subject, key_stage }`.

### Unit rollup (`oak_unit_rollup`)

- Identifiers: `unit_id`, `unit_slug`, `subject_slug`, `key_stage`, `years`.
- Lessons: `lesson_ids`, `lesson_count` (integer).
- Text: `unit_content`, the transcripts of the unit's lessons, then its prior knowledge requirements and national curriculum content. See [ROLLUP.md](./ROLLUP.md).
- Semantic: `unit_content_semantic` (`semantic_text`), the rollup text; and `unit_structure_semantic` (`semantic_text`), the unit summary text.
- Facets: `phase_slug`, `thread_slugs`.
- URLs: `unit_url`, `subject_programmes_url`.
- In the mapping but not set by the bulk build: `unit_topics`, `title_suggest`. Unit suggestions come from `oak_units`.

### Units (`oak_units`)

- Mirrors unit identifiers and facets without the heavy rollup text; used for suggestions, aggregations and analytics.
- Topics: `unit_topics`, from the unit categories.
- Suggestions: `title_suggest` with contexts `{ subject, key_stage, sequence }`; the `sequence` context holds the unit's thread slugs.

### Sequences (`oak_sequences`)

- Core fields: `sequence_id`, `sequence_slug`, `sequence_title`, `category_titles`, `phase_slug`, `key_stages`, `years`, `sequence_url`, `unit_slugs`.
- Semantic: `sequence_semantic` (`semantic_text`), built deterministically from a context line and the summary of each unit in order. The build fails if a sequence has no units or if a summary is empty. Sequence retrieval combines BM25 with a semantic query on this field. [ADR-139](../../../docs/architecture/architectural-decisions/139-sequence-semantic-contract-and-ownership.md) is the permanent contract.
- Suggestions: `title_suggest` with contexts `{ subject, phase }`.

## Resilient bulk indexing

- **Batch size**: chunks are cut by size, up to 8 MB each, with an 8-second pause between chunks so that the ELSER queue can drain.
- **Retry strategy**: exponential backoff with jitter, in two tiers. A chunk whose request fails is sent again. After all chunks, documents that failed with a transient error are sent again, up to 4 times. If any document is still missing, the ingest fails. See [ADR-096](../../../docs/architecture/architectural-decisions/096-es-bulk-retry-strategy.md).
- **Reruns**: there is no resume. Each `versioned-ingest` or `stage` run builds a new version from the start.
- **Logging**: one structured log entry per chunk, with documents uploaded, percentage complete and failures.
- **Alias strategy**: index to versioned write indices (`oak_lessons_v2026-03-07-143022`) using the blue/green lifecycle service. Use `oaksearch admin versioned-ingest` to orchestrate the full cycle (create, ingest, verify, swap, clean up). See [ADR-130](../../../docs/architecture/architectural-decisions/130-blue-green-index-swapping.md).

### Operational CLI: `validate-aliases` vs `admin count`

These commands answer different questions. Do not treat green alias health as proof that live data matches the latest bulk snapshot.

**`oaksearch admin validate-aliases`** (SDK `validateAliases`) checks **structural** alias health only: for each curriculum index kind, the name must exist in Elasticsearch as an **alias** (not a bare index) and must point at a **non-null** physical index. It does **not** verify document counts, field population, freshness relative to `bulk-downloads/manifest.json`, or agreement with `oak_meta`. See ADR-130 for rollback and promote-time coherence checks.

**`oaksearch admin count`** issues the Elasticsearch **`_count`** API against each **read alias** (e.g. `oak_lessons`). That returns **true parent document** counts and excludes internal nested documents created by `semantic_text` / ELSER chunking (unlike `_cat/indices`, which can inflate counts). The CLI prints a **TOTAL** row that is the **sum** of the six index kinds.

**Interpreting counts**: Live counts follow whatever **versioned physical index** the aliases currently reference (visible as `targetIndex` in `validate-aliases` output, e.g. `oak_lessons_v2026-03-15-134856`). If the bulk manifest's `downloadedAt` is **newer** than that version stamp, **pre-stage** `admin count` can legitimately sit **below** the counts you expect **after** `admin stage` from the current bulk -- until you stage, validate, and promote. Compare like with like: same bulk directory, same stage output, or same promoted version.

**Staged validation**: Do not use `admin count` to validate a newly staged version before promotion; it only reads the live aliases. Use the version returned by `oaksearch admin stage`, treat the stage output as the authoritative staged count evidence, then run the field-readback audit with an explicit ledger path. Relative `--ledger` paths are resolved from the repo root and absolute paths are used as-is. The example below still shows a repo-root invocation because the script path itself is repo-root-relative:

```bash
pnpm tsx apps/oak-search-cli/operations/ingestion/field-readback-audit.ts \
  --ledger .agent/plans-old-archive/semantic-search/archive/completed/field-gap-ledger.json \
  --target-version <version> \
  --attempts 6 --interval-ms 5000 \
  --emit-json
```

The audit resolves each ledger field against the concrete staged indexes, reports `existsCount` / `missingCount` per field, and exits non-zero if any `must_be_populated` field has zero documents or any mapping is missing. The `--emit-json` flag writes the full `ReadbackAuditResult` to stdout for evidence capture.

The upload code is in `src/lib/indexing/bulk-chunk-uploader.ts`, and the chunk limits are in `src/lib/indexing/bulk-chunk-utils.ts`.

## Rollup text

`versioned-ingest` and `stage` build the rollup documents with every other document. [ROLLUP.md](./ROLLUP.md) says how the text is made.

## Suggestion payloads

- Lessons: `input` is the lesson title; contexts are subject and key stage.
- Units: `input` is the unit title; contexts are subject, key stage and sequence.
- Sequences: `input` is the sequence title; contexts are subject and phase.

## Post-ingestion steps

1. Read [Before you run a command that writes](../README.md#before-you-run-a-command-that-writes), then swap aliases via `oaksearch admin versioned-ingest` (or via `oaksearch admin stage` then `oaksearch admin promote --target-version <version>`) so read aliases point at the fresh versioned indices. See [ADR-130](../../../docs/architecture/architectural-decisions/130-blue-green-index-swapping.md).
2. Increment and persist `SEARCH_INDEX_VERSION` (environment variable) -- the app will not mutate this automatically. Suggestion responses carry it as `cache.version`; no command flushes a cache.
3. Capture metrics: total docs per index, duration, retry count, zero-hit baseline.

## Optional production search smoke

This section documents a manual smoke procedure for verifying search filter
behaviour against live production indexes after `admin promote`. It is intended
for operator use only and is **not** part of `pnpm test` or default CI -- it
requires live credentials and a running production cluster.

### Prerequisites

- Prod MCP credentials **or** direct ES credentials for the production cluster.
- The `search` MCP tool available on the production MCP server, **or** a local
  `oaksearch` CLI configured with production ES credentials.

### Query matrix

Run each query and compare results against the expected behaviour described.

#### Baseline retrieval (one per scope)

Verify basic retrieval returns non-empty results for each search scope:

**Lessons baseline**:

```json
{
  "scope": "lessons",
  "query": "fraction",
  "subject": "maths",
  "keyStage": "ks2",
  "size": 10
}
```

Expected: `total > 0`, hits array non-empty.

**Units baseline**:

```json
{
  "scope": "units",
  "query": "energy",
  "subject": "science",
  "keyStage": "ks3",
  "size": 10
}
```

Expected: `total > 0`, hits array non-empty.

**Sequences baseline**:

```json
{
  "scope": "sequences",
  "query": "maths",
  "size": 10
}
```

Expected: `total > 0`, hits include known sequences (e.g. `maths-primary`, `maths-secondary`).

**Threads baseline**:

```json
{
  "scope": "threads",
  "subject": "maths",
  "keyStage": "ks2",
  "size": 10
}
```

Expected: `total > 0`, hits array non-empty.

#### F1 reproduction: `threadSlug` filter on lessons

This reproduces finding F1 from the historical source `.agent/plans-old-archive/semantic-search/archive/completed/search-tool-prod-validation-findings-2026-03-15.md#f1---threadslug-filter-on-lessons-returns-empty-unexpectedly` -- verify that `threadSlug` narrows baseline results rather than collapsing to zero:

```json
{
  "scope": "lessons",
  "query": "fraction",
  "subject": "maths",
  "keyStage": "ks2",
  "threadSlug": "number-fractions",
  "size": 10
}
```

Expected: `total > 0`, returned lessons include `"number-fractions"` in their
`thread_slugs` array. If `total = 0`, the production index may still contain
stale data predating the `thread_slugs` pipeline fix -- compare the alias
`targetIndex` version against the fix commit date.

#### F2 reproduction: `category` filter on sequences

This reproduces finding F2 from the historical source `.agent/plans-old-archive/semantic-search/archive/completed/search-tool-prod-validation-findings-2026-03-15.md#f2---category-filter-on-sequences-appears-non-functional` -- verify that an invalid category returns zero results:

```json
{
  "scope": "sequences",
  "query": "maths",
  "category": "nonexistentzzz",
  "size": 10
}
```

Expected: `total = 0` **and** an empty hits array. If results still appear,
`category_titles` may be empty in indexed documents -- check whether the alias
points at an index version that postdates the `categoryMap` wiring fix.

### Interpretation notes

- **SDK `total` reflects page cardinality, not ES `hits.total`**: `searchLessons`
  and `searchSequences` set `total` to the length of the returned result set
  (post score filter), not the Elasticsearch `hits.total` value. Do not use
  `total` alone to compare "how many matched in the index".
- **Use `admin count` for live alias doc counts**: `oaksearch admin count`
  returns true parent document counts via the ES `_count` API, excluding
  internal nested documents from ELSER chunking.
- **Compare bulk vintage to alias version**: when diagnosing data gaps, check
  the `targetIndex` version stamp from `admin validate-aliases` output against
  the `downloadedAt` timestamp in `bulk-downloads/manifest.json` to confirm
  whether the live index was built from the expected bulk snapshot.

### Explicit exclusion

This smoke procedure is **not** part of `pnpm test`, `pnpm test:e2e`, or any
default CI pipeline. It requires live production credentials and is intended
solely for operator use after `admin promote` to confirm that filter behaviour
matches expectations in the promoted index.

## Troubleshooting

- **Bulk errors**: Inspect `res.items` for mapping issues; ensure payload fields match templates.
- **Timeouts**: Reduce the chunk size or increase the client timeout; verify ES cluster health.
- **Missing metadata**: Confirm SDK exposes required fields; escalate upstream rather than hardcoding fallbacks.
- **Cache staleness**: Confirm that `SEARCH_INDEX_VERSION` was raised, and that any consumer that caches suggestions uses `cache.version` in its key.

---

## Related ADRs

| ADR                                                                                                           | Topic                                    |
| ------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| [ADR-064](../../../docs/architecture/architectural-decisions/064-elasticsearch-mapping-organization.md)       | Elasticsearch Index Mapping Organization |
| [ADR-067](../../../docs/architecture/architectural-decisions/067-sdk-generated-elasticsearch-mappings.md)     | SDK Generated Elasticsearch Mappings     |
| [ADR-087](../../../docs/architecture/architectural-decisions/087-batch-atomic-ingestion.md)                   | Batch-Atomic Ingestion                   |
| [ADR-093](../../../docs/architecture/architectural-decisions/093-bulk-first-ingestion-strategy.md)            | Bulk-First Ingestion Strategy            |
| [ADR-096](../../../docs/architecture/architectural-decisions/096-es-bulk-retry-strategy.md)                   | ES Bulk Retry Strategy                   |
| [ADR-130](../../../docs/architecture/architectural-decisions/130-blue-green-index-swapping.md)                | Blue/Green Index Swapping                |
| [ADR-139](../../../docs/architecture/architectural-decisions/139-sequence-semantic-contract-and-ownership.md) | Sequence Semantic Contract and Ownership |
