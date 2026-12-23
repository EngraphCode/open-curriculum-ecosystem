# Architecture

**Last Updated**: 2026-03-22

## Overview

The semantic search workspace provides a CLI/SDK-first service that ingests Oak Curriculum content from the bulk download files, supplemented through the official SDK, stores enriched documents in **seven Elasticsearch Serverless indices**, and serves hybrid (lexical + semantic) queries with server-side **Reciprocal Rank Fusion (RRF)**.

The architecture is one of the repository's core education-AI primitives. It
tests how hybrid semantic search, structured APIs, MCP surfaces, and Oak
knowledge graphs can work together: APIs keep the source data authoritative,
MCP and MCP Apps expose the capability to AI platforms, search retrieves from
natural-language intent, and graph surfaces provide curriculum relationships
and progression context.

> **Note**: The workspace operates as a CLI/SDK architecture. The UI layer was retired in Feb 2026 and the search SDK was extracted to `packages/sdks/oak-search-sdk/`. The historical plan was `.agent/plans-old-archive/semantic-search/archive/completed/search-sdk-cli.plan.md`.

---

## Indices (Elasticsearch Serverless)

| Index                 | Purpose                                            | Key Fields                                                                                                                                                                                                                                                                                                                                                                                         |
| --------------------- | -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `oak_lessons`         | Primary lesson retrieval surface                   | `lesson_id`, `lesson_slug`, `lesson_title`, lesson-planning data (`lesson_keywords`, `key_learning_points`, `misconceptions_and_common_mistakes`, `teacher_tips`, `content_guidance`), `lesson_content` with `term_vector`, `lesson_content_semantic` and `lesson_structure_semantic` (`semantic_text`), canonical URL, unit metadata, completion `title_suggest` with contexts                    |
| `oak_unit_rollup`     | Unit search and highlight surface                  | `unit_id`, `unit_slug`, `unit_title`, `lesson_ids`, `lesson_count`, canonical URLs, rollup text (`unit_content`), `unit_content_semantic` and `unit_structure_semantic` (`semantic_text`), facet fields (`key_stage`, `subject_slug`, `years`)                                                                                                                                                     |
| `oak_units`           | Lightweight unit metadata for analytics and facets | Mirrors unit identifiers, key stage/subject filters, lesson counts, canonical URLs; excludes rollup text for faster aggregations                                                                                                                                                                                                                                                                   |
| `oak_threads`         | Conceptual progression strands across units/years  | `thread_slug`, `thread_title`, `unit_count`, `subject_slugs` (array — a thread can span multiple subjects), `thread_semantic` (`semantic_text`), `thread_url`, completion `title_suggest`. Programme-agnostic; show how ideas build over time. See [ADR-110](../../../docs/architecture/architectural-decisions/110-thread-search-architecture.md).                                                |
| `oak_sequences`       | API data structures for curriculum retrieval       | `sequence_id`, `sequence_slug`, `sequence_title`, canonical URL, category/phase/year fields, associated unit slugs, `sequence_semantic` (`semantic_text` derived deterministically from ordered unit content per [ADR-139](../../../docs/architecture/architectural-decisions/139-sequence-semantic-contract-and-ownership.md)), completion payloads. One sequence generates many programme views. |
| `oak_sequence_facets` | Sequence facet metadata                            | Facet identifiers, sequence relationships, filtering metadata                                                                                                                                                                                                                                                                                                                                      |
| `oak_meta`            | Index metadata and versioning                      | Current and previous index version, ingestion time and duration, subjects, key stages, document counts                                                                                                                                                                                                                                                                                             |

Shared settings include the `oak_text_index` analyser (standard, lowercase) for index time, the `oak_text_search` analyser (standard, lowercase, `synonym_graph` using `oak-syns`) for query time, and the `oak_lower` normaliser (lowercase, asciifolding) for keyword filters.

Operator note: `oaksearch admin count` reports the six searchable/faceted index
kinds and excludes `oak_meta`, which remains part of the seven-index
architecture table above.

---

## CLI Architecture (`oaksearch`)

The workspace provides the `oaksearch` CLI, a thin wrapper over `@oaknational/oak-search-sdk`. Command handlers create an ES client via `createEsClient()` and manage cleanup with `withEsClient()` (ADR-133). Evaluation scripts follow the same explicit resource-ownership pattern.

```text
bin/oaksearch.ts                    # Entry point (commander)
src/cli/
├── shared/
│   ├── create-cli-sdk.ts           # Env → ES client/SDK wiring helpers
│   ├── with-es-client.ts           # Guaranteed ES client cleanup wrapper
│   ├── build-search-sdk-config.ts  # CliSdkEnv -> SearchSdkConfig mapping
│   ├── resolve-bulk-dir.ts         # Precondition checks before resource creation
│   ├── bulk-freshness.ts           # Bulk download freshness check
│   ├── with-loaded-cli-env.ts      # Validated environment for actions
│   ├── validate-ingest-env.ts      # CLI ingest option validation
│   ├── validators.ts               # Schema-derived type guards
│   ├── pass-through.ts             # Script delegation helper
│   └── output.ts                   # Terminal formatting
├── search/                         # oaksearch search {lessons|units|sequences|threads|suggest|facets}
│   ├── index.ts                    # Command registration
│   ├── handlers.ts                 # SDK retrieval calls
│   ├── register-facets-cmd.ts      # Facets command registration
│   ├── register-suggest-cmd.ts     # Suggest command registration
│   ├── register-threads-cmd.ts     # Threads command registration
│   └── search-deps.ts              # Shared deps for search command handlers
├── admin/                          # oaksearch admin {setup|status|synonyms|meta|count|versioned-ingest|stage|...}
│   ├── index.ts                    # Command registration
│   ├── handlers.ts                 # SDK admin calls
│   ├── shared/build-lifecycle-service.ts # Admin-only lifecycle service composition helper
│   ├── admin-lifecycle-*.ts        # Lifecycle commands (ingest, alias, lease, clean-up)
│   ├── register-meta-cmd.ts        # Meta get/set command group
│   ├── admin-count-command.ts      # True parent document counts
│   └── handle-count.ts             # Count handler over AdminService
├── observe/                        # oaksearch observe {telemetry|summary|purge}
│   ├── index.ts                    # Command registration
│   └── handlers.ts                 # SDK observability calls
└── eval/                           # oaksearch eval {benchmark|validate|codegen}
    └── index.ts                    # Pass-through to evaluation scripts
evaluation/analysis/
└── create-evaluation-search-sdk.ts # Shared ES client lifecycle wrapper for benchmarks
```

**SDK-mapped commands** call the SDK directly (search, admin setup/status/synonyms/meta/count/lifecycle, observe telemetry/summary) through modular `register-*-cmd.ts` registration units. **Pass-through commands** delegate to existing scripts via `execFileSync` for verification, diagnostics, and benchmarks.

---

## Search Capabilities

- **Structured hybrid search** — Search over lessons, units, sequences, or threads. Builds server-side RRF queries via the SDK, returns the matching documents with their canonical URLs, and highlights for lessons and units. Sequence facets have their own call.
- **Suggestion/type-ahead** — Backed by completion contexts and `search_as_you_type` fields.
- **Zero-hit telemetry** — The SDK's observability service records the zero-hit events its caller passes to it, for quality improvement.
- **CLI ingestion** — `oaksearch admin versioned-ingest` and `oaksearch admin stage` build a new index version; `versioned-ingest` also makes it live.
- **Index management** — `oaksearch admin setup` creates any missing indexes from the current mappings, leaves existing ones as they are, and replaces the `oak-syns` synonym set, which both targets use.

---

## Design Rationale

- **RRF everywhere**: Reciprocal Rank Fusion lets us blend lexical lesson-planning fields with semantic embeddings without issuing multiple round trips. A single `_search` per scope keeps latency predictable and aligns with Elasticsearch Serverless limits.
- **Index version label (`SEARCH_INDEX_VERSION`)**: Suggestion responses carry this value as `cache.version`, so a consumer that caches them can use it in its key. Raise it after an ingestion. It does not choose which indexes are read: the aliases do.
- **Target-aware indices**: `SEARCH_INDEX_TARGET` switches between primary and sandbox aliases. A few commands ignore it: see [Before you run a command that writes](../README.md#before-you-run-a-command-that-writes).
- **ELSER-only embeddings**: Sparse vector embeddings via ELSER provide semantic understanding without the operational complexity of dense vectors. See [ADR-076](../../../docs/architecture/architectural-decisions/076-elser-only-embedding-strategy.md).

---

## Data Flow

1. **Ingestion**: The CLI reads lessons, units, threads and sequences from the bulk download files, adds unit categories and KS4 context from the Oak API, and bulk indexes the documents into new versioned indices. Chunks of up to 8 MB, a pause between them, and exponential backoff handle throttling. A rerun starts a new version.
2. **Rollups**: The same run builds the unit rollups from lesson transcripts and the unit's curriculum context, and writes the same text to `unit_content` and `unit_content_semantic`. See [ROLLUP.md](./ROLLUP.md).
3. **Querying**: Validated requests build a single `_search` per scope combining lexical `multi_match` clauses and `semantic` queries via the `rrf` retriever. Highlights use `unified` highlighter with sentence boundaries.
4. **Suggestions**: Completion API hits `title_suggest` with contextual filters; if it returns too few, `search_as_you_type` queries add prefix matches. A subject or key stage is required.

---

## Query Processing Pipeline

When a search request arrives, the query passes through several stages before reaching Elasticsearch.

### 1. Noise Phrase Removal

Filler phrases are stripped from the user's query text before query building. Examples: "that X stuff", "how do I", "lesson on", "help with". This prevents irrelevant terms from diluting BM25 matching.

**Implementation**: canonical SDK path
`packages/sdks/oak-search-sdk/src/retrieval/query-processing/remove-noise-phrases.ts`.

### 2. Curriculum Phrase Detection

Multi-word curriculum terms (e.g. "completing the square", "straight line") are detected as whole words against a vocabulary built from the SDK (`buildPhraseVocabulary()`). Detected phrases are used to create `match_phrase` boosters (boost 2.0) that are injected into BM25 retrievers.

**Implementation**: canonical SDK paths
`packages/sdks/oak-search-sdk/src/retrieval/query-processing/detect-curriculum-phrases.ts`
and `packages/sdks/oak-search-sdk/src/retrieval/rrf-query-builders.ts`; the CLI
retains legacy/harness query builders under `apps/oak-search-cli/src/lib/hybrid-search/`.
**ADR**: [ADR-084](../../../docs/architecture/architectural-decisions/084-phrase-query-boosting.md)

### 3. Reciprocal Rank Fusion (RRF)

Each search scope uses Elasticsearch's retriever API to blend lexical and semantic results:

| Scope         | Retrievers                                                          | RRF Parameters                              |
| ------------- | ------------------------------------------------------------------- | ------------------------------------------- |
| **Lessons**   | 4-way: BM25 Content, ELSER Content, BM25 Structure, ELSER Structure | `rank_constant: 60`, `rank_window_size: 80` |
| **Units**     | 4-way: BM25 Content, ELSER Content, BM25 Structure, ELSER Structure | `rank_constant: 60`, `rank_window_size: 80` |
| **Threads**   | 2-way: BM25, ELSER                                                  | `rank_constant: 40`, `rank_window_size: 40` |
| **Sequences** | 2-way: BM25, ELSER                                                  | `rank_constant: 40`, `rank_window_size: 40` |

Synonym expansion is handled at the Elasticsearch analyser level via the `oak-syns` synonym set, not at the application level.

Threads and sequences use 2-way RRF because each has one semantic
field, and no transcripts or rollup text.
Sequences use SDK-owned 2-way RRF (BM25 + ELSER semantic on
`sequence_semantic`), matching the thread retrieval pattern.
See [ADR-110](../../../docs/architecture/architectural-decisions/110-thread-search-architecture.md)
for the thread-specific rationale and
[ADR-139](../../../docs/architecture/architectural-decisions/139-sequence-semantic-contract-and-ownership.md)
for the sequence semantic contract.
Threads filter on `subject_slugs` (plural array field) because a single thread
can span multiple subjects.

**Implementation**: SDK `buildThreadRetriever` / `buildSequenceRetriever` in
`packages/sdks/oak-search-sdk/src/retrieval/retrieval-search-helpers.ts`.
Active CLI command handlers consume SDK read/admin capability surfaces per
ADR-134.

## SDK Surface Boundary

Per [ADR-134](../../../docs/architecture/architectural-decisions/134-search-sdk-capability-surface-boundary.md), CLI modules are capability-tiered:

- non-admin modules import `@oaknational/oak-search-sdk/read`
- default policy is non-admin for `src/**/*.ts`
- privileged modules import `@oaknational/oak-search-sdk/admin` only from explicit subtrees:
  - `src/cli/admin/**`
  - `src/lib/indexing/**`
  - `src/adapters/**`
- mixed-capability support modules (`evaluation/**`, `operations/**`) may use read/admin
  but still cannot import root/internal SDK paths
- app code cannot import SDK `internal/**` or deep implementation paths
- shared index resolver primitives are canonical on SDK `/read`; admin consumes them via
  SDK `/admin` re-exports, avoiding both direct `/read` imports in admin modules and transitive internal imports

Boundary policy is encoded in `apps/oak-search-cli/eslint.config.ts` and
`apps/oak-search-cli/eslint.boundary-rules.ts`, and applied by `pnpm lint`.

### 4. Transcript-Aware Score Normalisation (Lessons Only)

Lessons without transcripts can only appear in the two Structure retrievers (not the two Content retrievers). Without normalisation, these lessons would be systematically ranked lower. Post-RRF normalisation doubles their scores so that structure-only lessons compete fairly with transcript-bearing lessons.

**Implementation**: `normaliseTranscriptScores` in
`packages/sdks/oak-search-sdk/src/retrieval/rrf-score-processing.ts`
**ADR**: [ADR-099](../../../docs/architecture/architectural-decisions/099-transcript-aware-rrf-normalisation.md)

---

## Developer Workflow

1. Copy `.env.example` → `.env.local`, set the required search credentials.
2. Run quality gates:

   ```bash
   pnpm sdk-codegen
   pnpm build
   pnpm type-check
   pnpm lint:fix
   pnpm format:root
   pnpm markdownlint:root
   pnpm test
   pnpm test:e2e
   ```

3. Check the connection: `pnpm -C apps/oak-search-cli es:status`

---

## Observability & Telemetry

- Structured logs capture ingestion chunks and retries, and zero-hit events (`scope`, `query`) at debug level.
- `oaksearch admin status` shows the connection and lists the indexes; `oaksearch admin count` shows document counts.
- **Zero-hit persistence pipeline**: When `ZERO_HIT_PERSISTENCE_ENABLED=true`, zero-hit events are written to Elasticsearch. They stay until `oaksearch observe purge` deletes those older than the retention window.

---

## Dependencies & Tooling

- **SDK**: Oak API calls go through `@oaknational/curriculum-sdk`; types generated via `pnpm sdk-codegen` uphold the Cardinal Rule.
- **Testing**: Unit tests cover transforms and query builders; integration suites (Vitest + fixtures/ES test doubles) validate mappings and ingestion behaviour.

---

## Diagram (Conceptual)

```text
Bulk download files + Oak Curriculum SDK
    ↓ (enriched transforms)
Resilient ingestion (batch, retry, alias swap)
    ↓
Elasticsearch Serverless indices (7 indices)
    ↓
Server-side RRF queries & suggestions
    ↓
CLI → SDK consumers
```

---

## Related ADRs

| ADR                                                                                                              | Topic                                       |
| ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| [ADR-067](../../../docs/architecture/architectural-decisions/067-sdk-generated-elasticsearch-mappings.md)        | SDK Generated Elasticsearch Mappings        |
| [ADR-076](../../../docs/architecture/architectural-decisions/076-elser-only-embedding-strategy.md)               | ELSER-Only Embedding Strategy               |
| [ADR-084](../../../docs/architecture/architectural-decisions/084-phrase-query-boosting.md)                       | Phrase Query Boosting                       |
| [ADR-087](../../../docs/architecture/architectural-decisions/087-batch-atomic-ingestion.md)                      | Batch-Atomic Ingestion                      |
| [ADR-093](../../../docs/architecture/architectural-decisions/093-bulk-first-ingestion-strategy.md)               | Bulk-First Ingestion Strategy               |
| [ADR-096](../../../docs/architecture/architectural-decisions/096-es-bulk-retry-strategy.md)                      | ES Bulk Retry Strategy                      |
| [ADR-099](../../../docs/architecture/architectural-decisions/099-transcript-aware-rrf-normalisation.md)          | Transcript-Aware RRF Score Normalisation    |
| [ADR-106](../../../docs/architecture/architectural-decisions/106-known-answer-first-ground-truth-methodology.md) | Known-Answer-First Ground Truth Methodology |
| [ADR-107](../../../docs/architecture/architectural-decisions/107-deterministic-sdk-nl-in-mcp-boundary.md)        | Deterministic SDK / NL-in-MCP Boundary      |
| [ADR-110](../../../docs/architecture/architectural-decisions/110-thread-search-architecture.md)                  | Thread Search Architecture (2-way RRF)      |
| [ADR-130](../../../docs/architecture/architectural-decisions/130-blue-green-index-swapping.md)                   | Blue/Green Lifecycle Swapping               |
| [ADR-133](../../../docs/architecture/architectural-decisions/133-cli-resource-lifecycle-management.md)           | CLI Resource Lifecycle Ownership            |
| [ADR-134](../../../docs/architecture/architectural-decisions/134-search-sdk-capability-surface-boundary.md)      | Search SDK Capability Surface Boundary      |
| [ADR-139](../../../docs/architecture/architectural-decisions/139-sequence-semantic-contract-and-ownership.md)    | Sequence Semantic Contract and Ownership    |
