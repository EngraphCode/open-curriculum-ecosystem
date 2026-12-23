# Oak Search CLI (`@oaknational/search-cli`)

> **New here?** Start at the
> [repo root README](../../README.md) and the
> [contributor guide](../../CONTRIBUTING.md)
> before diving into this workspace. AI agents should also read
> [`.agent/directives/AGENT.md`](../../.agent/directives/AGENT.md).

The operator CLI for Oak's semantic search system. Consumes `@oaknational/oak-search-sdk` to provide commands for searching, administration, evaluation, and observability. Ingests Oak Curriculum content via the official SDK, stores enriched documents across **Elasticsearch Serverless indices**, and provides **server-side RRF** (lexical + semantic) search with suggestions, facets, and observability telemetry.

This workspace explores how hybrid semantic search can work alongside APIs,
MCP, MCP Apps, and Oak knowledge graphs to power AI education products. It is
not just a CLI: it is the operational reference for reusable search primitives
that can support internal Oak tools and external applications built on Oak's
open curriculum data.

> **All curriculum data flows through `@oaknational/curriculum-sdk`; types and validators are generated via `pnpm sdk-codegen` from the OpenAPI schema.** When the API changes, `pnpm sdk-codegen` regenerates types, and this workspace automatically uses the updated definitions. No manual type definitions exist — everything imports from the generated SDK.

Architectural Decision Records (ADRs) define how the system should work and are the architectural source of truth.
Start with the [ADR index](../../docs/architecture/architectural-decisions/), then this search-focused set:

- [ADR-063](../../docs/architecture/architectural-decisions/063-sdk-domain-synonyms-source-of-truth.md) - Synonyms source-of-truth and deployment flow
- [ADR-074](../../docs/architecture/architectural-decisions/074-elastic-native-first-philosophy.md) - Elastic-native-first strategy
- [ADR-076](../../docs/architecture/architectural-decisions/076-elser-only-embedding-strategy.md) - ELSER embedding strategy
- [ADR-138](../../docs/architecture/architectural-decisions/138-shared-search-field-contract-surface.md) - Shared field-inventory and stage-matrix contract surface
- [ADR-048](../../docs/architecture/architectural-decisions/048-shared-parse-schema-helper.md) - Shared parsing helper pattern

## What It Does

The semantic search workspace indexes Oak's entire curriculum into Elasticsearch for users to search using natural language.
It complements the Curriculum SDK, MCP server, and knowledge graph work:
structured APIs provide authoritative data, MCP exposes it to AI hosts, search
finds the right resources from natural-language intent, and graphs explain
relationships and progression.

### Current Focus: Educator Curriculum Search

| Dimension         | Current Scope                       | Future                     |
| ----------------- | ----------------------------------- | -------------------------- |
| **Content Type**  | Lessons, units, threads, sequences  | Additional content types   |
| **User Persona**  | Professional educators (teachers)   | Pupils, students, learners |
| **Search Intent** | Finding curriculum content to teach | Self-directed learning     |

Example teacher searches:

- "fake emails, scams, social engineering" (finding cyber security lessons)
- "photosynthesis plant nutrition" (finding biology lessons)
- "fractions unlike denominators" (finding maths lessons)
- "algebra progression" (finding curriculum threads)

A future learner-focused search may use different RRF weightings, retrievers, and preprocessing. Ground truths and evaluation currently assume the user is a professional teacher.

The workspace uses **ELSER** (Elastic Learned Sparse EncodeR) to generate semantic embeddings, enabling search by meaning rather than just keywords.

## CLI Commands (`oaksearch`)

| Command Group       | Subcommands                                                                                                                                                                                                                                                   | SDK Service            |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| `oaksearch search`  | lessons, units, sequences, threads, suggest, facets                                                                                                                                                                                                           | `RetrievalService`     |
| `oaksearch admin`   | setup, status, synonyms, meta, count, versioned-ingest, stage, promote, rollback, validate-aliases, inspect-lease, release-lease, delete-version, list-orphans, cleanup-orphans, verify, download, sandbox-ingest, cache-reset, diagnose-elser, analyze-elser | `AdminService`         |
| `oaksearch eval`    | benchmark (all/lessons/units/threads/sequences), validate, codegen                                                                                                                                                                                            | Pass-through           |
| `oaksearch observe` | telemetry, summary, purge                                                                                                                                                                                                                                     | `ObservabilityService` |

See the [CLI Reference section](#cli-reference--bulk-ingestion) below for detailed usage.

Field-integrity tooling:

- Root-level `pnpm test:field-integrity` runs the explicit manifest-based field-integrity suites.
- The field-readback audit no longer depends on cwd for env loading or relative `--ledger` resolution. Relative `--ledger` paths are repo-root-relative and absolute paths are used as-is. The example below is still a repo-root invocation because the script path itself is repo-root-relative: `pnpm tsx apps/oak-search-cli/operations/ingestion/field-readback-audit.ts --ledger .agent/plans/semantic-search/archive/completed/field-gap-ledger.json --target-version <version> --attempts 6 --interval-ms 5000 --emit-json`. See [`INDEXING.md`](docs/INDEXING.md) for full staged-validation guidance.

## SDK Capability Boundary (ADR-134)

`@oaknational/oak-search-sdk` is consumed through explicit capability subpaths:

- non-admin modules (`search`, `observe`, and shared read wiring) import from `@oaknational/oak-search-sdk/read`
- admin modules import from `@oaknational/oak-search-sdk/admin`
- `src/**/*.ts` defaults to non-admin policy; only explicitly privileged subtrees may import admin
  (`src/cli/admin/**`, `src/lib/indexing/**`, `src/adapters/**`)
- `evaluation/**` and `operations/**` are mixed-capability but cannot import SDK root/internal paths
- app code must not import SDK internal/deep paths (`internal/**`, `dist/**`)
- shared index resolver primitives are canonical on SDK `/read`; admin modules consume them via
  SDK `/admin` re-exports (not direct `/read` imports), and never through transitive internal paths

This policy is enforced by `pnpm lint`, through `apps/oak-search-cli/eslint.config.ts` and
`apps/oak-search-cli/eslint.boundary-rules.ts`.

---

## Features and Possibilities

**Hybrid Search with Reciprocal Rank Fusion** — Combines traditional keyword matching (BM25) with semantic search via sparse embeddings (ELSER). Lessons and units use 4-way RRF (BM25 + ELSER on both Content and Structure field groups); threads and sequences use 2-way RRF (BM25 + ELSER).

**Curriculum-Aware Vocabulary** — Every lesson includes expert-curated keyword definitions, which are used to improve the relevance of the search results.

**Advanced Filtering** — Precision targeting by exam board, tier (Foundation/Higher), year group, and pedagogical metadata (misconceptions, key learning points).

The possibility for data enrichment at ingest time, such as:

- Extracting named entities from the transcript text
- Extracting relationships from the transcript text

## Elastic-Native Philosophy

**This project explores how far we can go using ONLY Elasticsearch Serverless features** — no external AI/ML APIs (Cohere, OpenAI, etc.). We suspect it might be a long way:

- ✅ **Hybrid search** — BM25 lexical + ELSER sparse embeddings (RRF fusion)
- ✅ **Four-way RRF** — Content + Structure field groups with both BM25 and ELSER retrievers
- 🎯 **Advanced relevance** — Elastic Native ReRank (`.rerank-v1-elasticsearch`)
- 🎯 **Knowledge graphs** — ES Graph API for curriculum relationships
- 🎯 **RAG** — Elastic Native LLM (`.gp-llm-v2-chat_completion`) + `semantic_text` chunking
- 🎯 **Graph RAG** — Combine knowledge graph with RAG for contextual search
- 🎯 **Chat-based search** — Conversational interface via Elastic Native LLM
- 🎯 **Entity extraction** — NER models deployed within ES cluster

**Key Principle**: For AI/ML features, we ask: "How far can we go using ONLY Elasticsearch Serverless features?"

And when that isn't possible, we can deploy open source models **within** the ES cluster rather than calling external APIs.

**Benefits**:

- **Embedding text stays with Elastic** — Curriculum text and the text of semantic searches go to Elastic's inference service, outside our cluster, and not to a third-party AI provider
- **One bill** — Elastic bills per million tokens on its inference service, and by compute on machine learning nodes
- **Fewer providers** — Embedding calls no third-party API
- **Simplified architecture** — Fewer dependencies, single platform
- **Graceful degradation** — If inference unavailable, fallback to lexical search

See [ADR-074: Elastic-Native-First Philosophy](../../docs/architecture/architectural-decisions/074-elastic-native-first-philosophy.md) for the detailed rationale.

---

## Technical highlights

- **Seven indices**: `oak_lessons`, `oak_unit_rollup`, `oak_units`, `oak_threads`, `oak_sequences`, `oak_sequence_facets`, `oak_meta` with `semantic_text`, completion contexts, highlight offsets, canonical URLs, and lesson-planning data.
- **Server-side RRF**: Lexical + semantic queries fused per scope; optional facets and highlights.
- **Suggestions**: Completion + `search_as_you_type` endpoints with cache tagging tied to `SEARCH_INDEX_VERSION`.
- **Observability**: Structured logging for ingestion batches, zero-hit events, cache version rotation; optional webhook for zero hits.
- **Type safety**: Generated SDK types + shared `parseSchema` helper for requests/responses, no unsafe assertions.
- **Documentation**: Authored guides in `docs/`.

---

## Directory overview

```text
apps/oak-search-cli/
├─ bin/oaksearch.ts              # CLI entry point (commander)
├─ src/
│  ├─ cli/                       # CLI subcommand groups
│  │  ├─ shared/                 # SDK factory, read-safe config, validators, output, pass-through
│  │  ├─ search/                 # oaksearch search {lessons|units|sequences|suggest|facets}
│  │  ├─ admin/                  # oaksearch admin {setup|status|synonyms|meta|versioned-ingest|stage|...}
│  │  │  └─ shared/              # Admin-only lifecycle service composition
│  │  ├─ observe/                # oaksearch observe {telemetry|summary|purge}
│  │  └─ eval/                   # oaksearch eval {benchmark|validate|codegen}
│  ├─ lib/hybrid-search/        # RRF query builders, score normalisation, search orchestration
│  ├─ lib/indexing/              # Enriched transforms, batching helpers
│  ├─ lib/elasticsearch/setup/  # Index creation, synonym management
│  ├─ lib/suggestions/          # Suggestion/type-ahead logic
│  ├─ lib/observability/        # Zero-hit telemetry, persistence
│  ├─ lib/env.ts                # Environment validation
│  ├─ lib/logger.ts             # Structured logging
│  ├─ types/                    # Re-exports from SDK search entry point
│  └─ adapters/                 # SDK guards, data source adapters, caching
├─ evaluation/                  # Benchmark infrastructure (455+ files)
│  └─ analysis/create-evaluation-search-sdk.ts  # Shared benchmark SDK+ES lifecycle helper
├─ ground-truths/               # Ground truth data and generation
├─ smoke-tests/                 # Smoke tests (hit live Elasticsearch directly)
├─ e2e-tests/                   # CLI-focused E2E tests
├─ scripts/                     # Utility scripts (download-bulk, diagnostics)
├─ operations/                  # Operational scripts (ingestion, observability)
├─ fixtures/                    # Test fixture data
├─ docs/                        # Authored guides (architecture, setup, indexing, …)
└─ docker-compose.yml           # Redis for SDK response caching
```

Consult `docs/ARCHITECTURE.md` for the full system diagram.

---

## Quick start (summary)

> For detailed instructions see `docs/SETUP.md`.

1. **Install dependencies**

   ```bash
   pnpm install
   ```

2. **Configure environment**

   ```bash
   cp apps/oak-search-cli/.env.example apps/oak-search-cli/.env.local
   ```

   Populate the required variables:

   | Variable                       | Required | Notes                                                                                                       |
   | ------------------------------ | -------- | ----------------------------------------------------------------------------------------------------------- |
   | `ELASTICSEARCH_URL`            | ✅       | Elasticsearch Serverless HTTPS endpoint                                                                     |
   | `ELASTICSEARCH_API_KEY`        | ✅       | API key with manage + search privileges                                                                     |
   | `OAK_API_KEY`                  | ✅       | Oak Curriculum SDK key                                                                                      |
   | `SEARCH_API_KEY`               | ✅       | At least 10 characters; the CLI checks that it is set and uses it for nothing else                          |
   | `SEARCH_INDEX_VERSION`         | ➖       | Monotonic cache/version tag, `v0-unversioned` by default (update manually after every ingestion/rollup run) |
   | `ZERO_HIT_WEBHOOK_URL`         | ➖       | Use a webhook endpoint or set to `none` to disable external delivery                                        |
   | `LOG_LEVEL`                    | ➖       | Structured logging level (`info` by default)                                                                |
   | `SEARCH_INDEX_TARGET`          | ➖       | `primary` (default) or `sandbox` for alternate index namespaces                                             |
   | `ZERO_HIT_PERSISTENCE_ENABLED` | ➖       | `true` to persist zero-hit events to Elasticsearch                                                          |

   Runtime behaviour:
   - `pnpm es:ingest` (alias for `oaksearch admin versioned-ingest`) reads required values from `process.env`.
   - If `apps/oak-search-cli/.env.local` or `apps/oak-search-cli/.env` exists, it is loaded automatically, and existing process values override it.
   - `pnpm es:ingest --help` exits successfully without env validation.

3. **Run the standard quality gates**

   ```bash
   pnpm make    # install → build/code-generation → type-check → lint:fix → subagents:check → portability:check → practice:fitness:informational → markdownlint:root → format:root
   pnpm check   # secrets:scan → format-check:root → markdownlint-check:root → lint:shell → lint:runtime-only → sdk-codegen → build → type-check → lint → unit/int/e2e/ui/widget/a11y tests → mutate:foundations → knip → depcruise → portability:check → subagents:check → skills:check → encoding:check → repo-validators:check → docs-validators:check
   ```

4. **Bootstrap Elasticsearch (mappings, synonyms, indices)**

   Read [Before you run a command that writes](#before-you-run-a-command-that-writes) first.

   ```bash
   cd apps/oak-search-cli
   pnpm es:setup
   ```

5. **Ingest content**

   ```bash
   cd apps/oak-search-cli

   # Full lifecycle ingest (blue/green)
   pnpm es:ingest

   # Stage only (no alias promotion)
   pnpm tsx bin/oaksearch.ts admin stage --bulk-dir ./bulk-downloads
   ```

6. **Verify search quality**

   ```bash
   pnpm test:smoke    # Smoke tests hit live Elasticsearch directly
   pnpm benchmark     # Run ground truth benchmarks
   ```

   `pnpm test:smoke` requires only `ELASTICSEARCH_URL` and
   `ELASTICSEARCH_API_KEY`; ingestion and admin commands require the full CLI
   environment above.

## Observability and maintenance

- Monitor structured logs for ingestion retries, zero-hit counts, and cache version rotation.
- Update `SEARCH_INDEX_VERSION` whenever ingestion/rollup runs.
- After a synonym change, run `pnpm build` at the repository root, then `pnpm exec tsx bin/oaksearch.ts admin synonyms`.
- After a mapping change, run `pnpm sdk-codegen` and `pnpm build` at the repository root, then re-ingest with `pnpm es:ingest`. `pnpm es:setup` only creates missing indexes; it leaves the mappings of existing ones as they are.

For deeper explanations see:

- `docs/ARCHITECTURE.md`
- `docs/INDEXING.md`
- `docs/QUERYING.md`
- `docs/ROLLUP.md`

Maintain this README alongside code changes to keep onboarding concise and accurate.

## CLI Reference — Bulk Ingestion

The bulk ingestion CLI provides commands for managing Elasticsearch indices and ingesting curriculum data from bulk download files.

### Before you run a command that writes

#### Every command

- **Commands act on `primary`, the indexes that live search reads, unless `SEARCH_INDEX_TARGET=sandbox` is set.** These commands ignore that setting: `pnpm sandbox:ingest` uses the sandbox unless given `--target primary`, and does not run at present; `pnpm ingest:verify` and `pnpm ingest:field-readback-audit` only read, from the primary indexes. `pnpm diagnose:elser` obeys the setting, and refuses to run on `primary`.
- **On the sandbox, build only with `stage`. Do not run `versioned-ingest`, `promote` or `rollback` there.** They overwrite one metadata record, in `oak_meta`, which both targets use. Afterwards all three refuse on `primary` (`versioned-ingest` only after building its new indexes, which it leaves behind), and nothing protects the primary's rollback version from deletion.
- **If one of them has been run on the sandbox, correct the record before any other lifecycle command on `primary`.** First make sure that no lifecycle command is running on either target. Run `admin validate-aliases` on `primary` to see which version is live now. Take the output of `admin meta get`, change `version` to that version, and remove `previous_version`: the overwritten record no longer holds the right one. Set `previous_version` only if a saved record, or the output of the last command that changed live search, shows which version was live before; never guess it from `admin status`, which also lists staged versions. Write the whole record with `admin meta set` and read it back with `admin meta get`. Without `previous_version`, `rollback` refuses until the next `promote` or `versioned-ingest`, and you must not run `cleanup-orphans --confirm` before then.
- **Use `--subject-filter` only with `stage` on the sandbox.** On `primary`, a filtered `versioned-ingest`, or a filtered `stage` and then `promote`, can replace live search with that subject alone. The check before the switch is only a minimum document count per index, 1 by default.

#### `setup` and `synonyms`

- **Both replace the `oak-syns` synonym set, which both targets use.** Run on either target, they change live search, and `rollback` does not restore the earlier set. To go back, check out the earlier code, run `pnpm build` at the repository root, then run `admin synonyms`.
- `setup` also creates missing indexes and leaves existing ones as they are. It can print success after some indexes failed, so check with `admin status`.

#### `promote` and `rollback`

- **Before `promote`, `versioned-ingest` or `delete-version`, run `pnpm install` and `pnpm build` at the root of a checkout that contains this paragraph.** The commands run the built SDK. With an older build, `promote` deletes the version it has just made live when two or more versions are newer, and `delete-version` does not check that it was given one exact version name. A pull that changes the search mappings needs the same build before `setup`, `stage` or `versioned-ingest`, because an older build makes new indexes with the old mappings.
- **`promote` changes live search at once, then deletes older versions.** It keeps the version just promoted, the version it replaced and the two newest, and deletes every other version of the same target, staged ones included. `versioned-ingest` does the same.
- `promote` takes one exact, full version name, and refuses anything else before it changes anything. It also refuses the version that is already live.
- **To return to the previous version, run `admin rollback` once, not `promote`.** It changes live search at once, and a second run switches forward again.
- **If the indexes of the live version have been deleted, `rollback` refuses and live search has no indexes.** Run no further lifecycle command until you have read `admin validate-aliases`, `admin meta get` and `admin status`. Then:
  1. Find the version that was live before: the record's `previous_version`. **Stop and ask for help** if the record names none or not the one you expect, or if only some of the six live names are missing: no lifecycle command repairs that.
  2. Confirm with `admin status` that this version still has its six indexes. If it does not, stop and ask for help.
  3. Run the build described above. If you cannot, first delete newer versions with `admin delete-version` until `admin status` shows at most one newer than this version: this is the one use of `delete-version` without that build, and an older build does not check the name, so copy each full version name from `admin status` and do not use `--force`.
  4. Promote it. `rollback` has nothing to return to until the next `promote` or `versioned-ingest`.

  After a command refuses, its lease can hold up the next one until it expires, 120 seconds by default.

#### `delete-version` and `cleanup-orphans`

- **`admin delete-version` permanently deletes the six indexes of one version.** It takes one exact, full version name, and refuses a wildcard, a list or a partial name.
- **`delete-version` refuses the live version, and the version that the metadata record names as `previous_version` unless given `--force`.** If the record is missing, cannot be read or was written by a run on the other target, nothing protects the version kept for rollback, so compare `admin meta get` with `admin validate-aliases` first. After that version is deleted, `rollback` has nothing to return to.
- **Do not run `cleanup-orphans --confirm` when no version is live, or when the live version's record is missing or names another version.** Make the same comparison first. The command deletes every version that is neither live nor the recorded previous one, staged versions included.
- **After either, check the result with `admin status`.** Both can print success after some indexes failed, and `delete-version` also prints "Deleted" when nothing matched.

#### Other commands

- **`admin meta set` overwrites the whole metadata record, on either target, without asking.** Its `version` must be the live version of `primary`, or `versioned-ingest`, `promote` and `rollback` refuse there; its `previous_version` is the version `rollback` returns to. Save the output of `admin meta get` first.
- **`admin release-lease` removes the lease that stops two lifecycle commands running on one target at once, whoever holds it.** Run `admin inspect-lease` first, and release only when the holder has stopped. A command that fails keeps its lease until the lease expires. An expired lease needs no release: the next lifecycle command takes it over.
- **`pnpm diagnose:elser` writes real curriculum documents to the sandbox indexes, and starts without asking.** It runs only with `SEARCH_INDEX_TARGET=sandbox`, and refuses `primary`. It replaces documents that have the same ids. Unlike `versioned-ingest`, it includes restricted lessons, leaves out category data and does not check the age of the bulk files. `--limit` and `--subject` reduce how much it writes. It refuses an option or value it does not recognise, before it writes anything.
- **`pnpm zero-hit:purge --force` permanently deletes zero-hit events older than `--older-than-days`.** The default is `ZERO_HIT_INDEX_RETENTION_DAYS`, or 30. An unrecognised `--target` is ignored and the configured target used; an invalid number of days is ignored and the default used. Check both before you run it.

### Index Status

```bash
# Check index status
pnpm es:status
```

### Bulk Ingestion (Lifecycle)

```bash
# Full lifecycle ingest (create + ingest + alias management)
pnpm es:ingest

# Stage only (create + ingest + verify, no promotion)
pnpm tsx bin/oaksearch.ts admin stage --bulk-dir ./bulk-downloads

# Validate alias health before/after ingest
pnpm tsx bin/oaksearch.ts admin validate-aliases
```

Structural alias health (see [docs/INDEXING.md](./docs/INDEXING.md) — `validate-aliases` vs `admin count`) is not the same as data freshness relative to your bulk snapshot.

### Flags

| Flag                             | Description                                                                                                                                                                                                                                         |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--bulk-dir <path>`              | Path to bulk download directory (overrides `BULK_DOWNLOAD_DIR`)                                                                                                                                                                                     |
| `--subject-filter <subjects...>` | Restrict ingestion to specific subjects; only with `stage` on the sandbox, see [above](#before-you-run-a-command-that-writes)                                                                                                                       |
| `--min-doc-count <count>`        | Minimum expected docs per index during validation                                                                                                                                                                                                   |
| `--verbose`                      | Accepted, with no effect at present                                                                                                                                                                                                                 |
| `--include-restricted`           | Retain restricted lessons (default: exclude). Rejected for index-producing runs until restricted lessons are labelled in results (ADR-224) — index families carry the same data, and unmarked restricted lessons are not licence-compliant to serve |

### Refresh Bulk Data

```bash
# Download fresh bulk data from Oak API, overwriting the earlier snapshot in place
pnpm bulk:download
```

### Bulk Directory Configuration

Set `BULK_DOWNLOAD_DIR` once in `.env.local` for all ingestion/verification commands:

```dotenv
BULK_DOWNLOAD_DIR=./bulk-downloads
```

Resolution precedence is:

1. explicit CLI flag (`--bulk-dir`, or `--bulk-download` for `admin verify`)
2. `BULK_DOWNLOAD_DIR` from env
3. fail fast with actionable error

### Evaluation Commands

```bash
# Run ground truth benchmarks
pnpm benchmark
```

## Elasticsearch Development Gotchas

- ES client v9: `document` not `body` for `client.index()`
- ES client v9: spread readonly arrays before passing to
  mutable params (`[...synonymSet.synonyms_set]`)
- Classify network errors by `error.name` (e.g.
  `'AbortError'`, `'TypeError'`), not `error.message` —
  `message.includes('abort')` is too broad
- EsCurric MCP API key needs `feature_actions.read` Kibana
  privilege (in addition to `feature_agentBuilder.read`) for
  the `platform_core_search` tool to work
- ES Serverless shifts `_primary_term` during normal
  operation; OCC-based updates (lease renewal) must retry
  after fetching fresh `_seq_no`/`_primary_term` on 409
- Lifecycle wrappers (`withLifecycleLease`) must return the
  execution result when execution succeeds, even if the
  side-channel (renewal) failed — leases are defence-in-depth

---

## System Topology

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                         OpenAPI Schema                                  │
│           (packages/sdks/oak-curriculum-sdk/schema-cache/)              │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼  pnpm sdk-codegen
┌─────────────────────────────────────────────────────────────────────────┐
│                    SDK Type Generation Layer                            │
│    (packages/sdks/oak-curriculum-sdk/code-generation/typegen/search/)          │
│                                                                         │
│  ┌───────────────────┐  ┌───────────────────┐  ┌───────────────────┐    │
│  │ generate-search-  │  │ (other search     │  │ (barrel exports)  │    │
│  │ index-docs.ts     │  │  generators)      │  │                   │    │
│  └───────────────────┘  └───────────────────┘  └───────────────────┘    │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼  13 modules generated
┌─────────────────────────────────────────────────────────────────────────┐
│               Generated Search Schemas (SDK)                            │
│   (packages/sdks/oak-curriculum-sdk/src/types/generated/search/)        │
│                                                                         │
│  facets.ts │ fixtures.ts │ index-documents.ts │ requests.ts │ ...       │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼  imported by
┌─────────────────────────────────────────────────────────────────────────┐
│              Search CLI + Evaluation                                     │
│       (apps/oak-search-cli/ → @oaknational/oak-search-sdk)              │
│                                                                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐                     │
│  │  Hybrid     │  │  Indexing   │  │  Adapters   │                     │
│  │  Search     │  │  Pipeline   │  │ (Caching)   │                     │
│  └─────────────┘  └─────────────┘  └─────────────┘                     │
│         │                │                │                             │
│         └────────────────┴────────────────┘                             │
│                          │                                              │
│                          ▼                                              │
│  ┌───────────────────────────────────────────────────────────────────┐  │
│  │             Elasticsearch Serverless                              │  │
│  │                                                                   │  │
│  │  Indexes: oak_lessons, oak_units, oak_unit_rollup,                │  │
│  │    oak_threads, oak_sequences, oak_sequence_facets, oak_meta     │  │
│  └───────────────────────────────────────────────────────────────────┘  │
│                          │                                              │
│                          ▼ (optional)                                   │
│  ┌───────────────────────────────────────────────────────────────────┐  │
│  │               Redis (Docker)                                      │  │
│  │  SDK Response Caching - 14-day TTL                                │  │
│  └───────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────┘
```
