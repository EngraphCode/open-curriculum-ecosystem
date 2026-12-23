# Ingestion Guide

**Purpose**: Complete guide to ingesting curriculum data into Elasticsearch.  
**Last Updated**: 2026-01-03

---

## Ingest Safety Policy

- Do not run ingest/promote commands until the execution plan records
  explicit readiness-gate closure.
- For operator-run ingest:
  1. Agent prepares exact command and pre-check context.
  2. Operator runs command independently.
  3. Agent monitors output and proposes remediation.
- Agent does not start ingest commands unless explicitly requested
  in-session.

---

## 🔴 IMPORTANT: Data Source Architecture

**ADR**: [ADR-083: Complete Lesson Enumeration Strategy](../../../docs/architecture/architectural-decisions/083-complete-lesson-enumeration-strategy.md)

The Oak API provides different data sources for different purposes. Using the wrong source leads to incomplete data.

### Lesson Enumeration

| Source                  | Endpoint                                     | Complete?       | Use For            |
| ----------------------- | -------------------------------------------- | --------------- | ------------------ |
| ✅ **Lessons Endpoint** | `/key-stages/{ks}/subject/{subject}/lessons` | Yes (paginated) | Lesson enumeration |
| ❌ Unit Summary         | `/units/{slug}/summary` → `unitLessons[]`    | No (truncated)  | Unit metadata only |

**Why?** The unit summary's `unitLessons` is a truncated snapshot embedded in the sequence materialized view. The lessons endpoint uses a normalised view with complete data.

### Critical: Lessons Can Belong to Multiple Units

When ingesting lessons:

- Index each unique lesson **once** by `lessonSlug`
- **Aggregate all unit relationships** — don't just deduplicate
- A lesson in multiple tiers/programmes is legitimate, not a duplicate

### Other Data Sources (OK)

| Data Type | Source                                     | Status      |
| --------- | ------------------------------------------ | ----------- |
| Units     | `/key-stages/{ks}/subject/{subject}/units` | ✅ Complete |
| Threads   | `/threads` + `/threads/{slug}/units`       | ✅ Complete |
| Sequences | `/subjects/{subject}/sequences`            | ✅ Complete |

### Restricted Lessons Are Never Ingested

Lessons flagged `restricted: true` upstream are excluded before any ingestion
phase runs, and every run logs and reports the excluded count
(`restrictedLessonsExcluded`). This is the MCP-204 filter-at-ingest decision —
see [DATA-COMPLETENESS.md](DATA-COMPLETENESS.md) §"Restricted-Lesson
Exclusion" for the decision provenance and its post-submission revisit
condition. The `admin verify` expected-lesson set applies the same exclusion.

---

## Adding a New Subject?

If you're onboarding a **new subject/keystage** (not just re-ingesting), see [NEW-SUBJECT-GUIDE.md](./NEW-SUBJECT-GUIDE.md) for the complete workflow including:

- Quality baseline establishment
- Vocabulary gap analysis
- Synonym addition (TDD)
- Experiment logging

---

## Quick Reference

Read [Before you run a command that writes](../README.md#before-you-run-a-command-that-writes) first.

```bash
# From apps/oak-search-cli directory

# 1. Create any missing indexes, and replace the synonym set
pnpm es:setup

# 2. Download the bulk data that ingestion reads
pnpm bulk:download

# 3. Ingest every subject into new indexes and move the live aliases to them
pnpm es:ingest --bulk-dir ./bulk-downloads

# 4. List the indexes
pnpm es:status

# 5. Run smoke tests to measure search quality
pnpm test:smoke
```

---

## Available Commands

| Command              | Purpose                                                          |
| -------------------- | ---------------------------------------------------------------- |
| `pnpm es:setup`      | Create any missing indexes, and replace the synonym set          |
| `pnpm es:status`     | Show the connection, and list the indexes                        |
| `pnpm bulk:download` | Download the bulk data                                           |
| `pnpm es:ingest`     | Ingest the bulk data into new indexes, and make them live        |
| `pnpm ingest:verify` | Check one subject and key stage for lessons missing from primary |

---

## Ingestion Process

### Step 1: Verify Prerequisites

```bash
# From the repo root: ensure the SDK is built
pnpm build
```

A person runs this check, because a failed connection prints the cluster's host. A missing or
malformed variable is named without its value:

```bash
cd apps/oak-search-cli
pnpm es:status
```

`pnpm es:ingest` reads required values from `process.env`. If `.env.local` or
`.env` exists in `apps/oak-search-cli`, the CLI loads it automatically, and values
already set in the process override it.

`.env.local` is local-only and ignored by git. Keep real credentials local-only and keep
tracked files placeholder-only.

### Step 2: Setup Elasticsearch

This creates indexes (if missing) and replaces the synonym set:

```bash
pnpm es:setup
```

It prints the number of synonyms and indexes, then a status for each index: `created`,
`exists` or `error`. It reports "Setup complete" even when an index has the status
`error`, so read each one. An index that exists keeps its mappings.

### Step 3: Ingest Data

#### Option A: One or More Subjects, on the Sandbox (for Testing)

```bash
SEARCH_INDEX_TARGET=sandbox pnpm exec tsx bin/oaksearch.ts admin stage --bulk-dir ./bulk-downloads --subject-filter maths

SEARCH_INDEX_TARGET=sandbox pnpm exec tsx bin/oaksearch.ts admin stage --bulk-dir ./bulk-downloads --subject-filter maths science english
```

`stage` builds and checks new indexes without moving any alias to them.

#### Option B: All Data

```bash
pnpm es:ingest --bulk-dir ./bulk-downloads

# Check one subject and key stage (repeat for others, naming the file that holds each)
pnpm ingest:verify --subject maths --key-stage ks4 --bulk-download bulk-downloads/maths-secondary.json
```

### Step 4: Verify Ingestion

```bash
pnpm es:status
pnpm exec tsx bin/oaksearch.ts admin count
```

`es:status` lists the indexes. `admin count` gives the document count of each live
index. Neither shows whether ELSER embeddings were generated: check that as in
[Verification Steps](#verification-steps).

---

## CLI Options Reference

`pnpm es:ingest` runs `admin versioned-ingest`. Its options are listed under
[Flags](../README.md#flags), and `pnpm es:ingest --help` prints them. Put options
straight after the command: the CLI refuses them after a separate `--`.

---

## Verification Steps

### 1. Check Index Counts

```bash
pnpm es:status
```

### 2. Verify ELSER Semantic Fields

The `lesson_content_semantic` and `unit_content_semantic` fields must be populated for ELSER to work:

```bash
# Quick check via ES query (requires curl)
curl -s -X GET "$ELASTICSEARCH_URL/oak_lessons/_count" \
  -H "Authorization: ApiKey $ELASTICSEARCH_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"query":{"exists":{"field":"lesson_content_semantic"}}}' | jq '.count'
```

Expected: The number of lessons that have a transcript.

### 3. Test ELSER Query Directly

```bash
curl -s -X POST "$ELASTICSEARCH_URL/oak_lessons/_search" \
  -H "Authorization: ApiKey $ELASTICSEARCH_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "size": 3,
    "query": {
      "semantic": {
        "field": "lesson_content_semantic",
        "query": "pythagoras theorem"
      }
    }
  }' | jq '.hits.total.value'
```

Expected: Non-zero value (e.g., 30+ for Pythagoras query).

### 4. Run Search Quality Smoke Tests

```bash
# Smoke tests hit live Elasticsearch directly (no server required)
pnpm test:smoke
```

---

## Troubleshooting

### "lesson_content_semantic count is 0"

**Cause**: The `lesson_content_semantic` field wasn't being populated during document creation.

**Fix**: This was fixed on 2025-12-10. Ensure you have the latest code and re-ingest:

```bash
git pull
pnpm build
pnpm -C apps/oak-search-cli es:ingest --bulk-dir ./bulk-downloads
```

### "ELSER query returns 0 hits"

**Cause**: Either the field isn't populated, or ELSER inference isn't running.

**Check**:

1. Verify field count (see verification steps above)
2. Check ES cluster health in Elastic Cloud console
3. Verify inference endpoint `.elser-2-elastic` exists

### "Ingestion times out"

**Cause**: API rate limiting or network issues.

**Fix**: Re-run the command. It builds a new version from the start, and the aliases
move only when every document is indexed. A killed run can hold its lifecycle lease for
up to two minutes, and the command refuses to start until the lease expires.

### "Missing environment variables"

**Fix**: Set required values either via exported process environment values or
`apps/oak-search-cli/.env.local`.

`.env.local` option:

```bash
cp .env.example .env.local
# Edit .env.local with your credentials
```

Never commit `.env.local`, and never add real credentials to `.env.example`.

---

## Expected Results After Re-Indexing

After re-indexing Maths KS4 with the ELSER fix:

| Metric                        | Before (Lexical Only) | After (Two-Way Hybrid) |
| ----------------------------- | --------------------- | ---------------------- |
| MRR                           | 0.892                 | TBD                    |
| NDCG@10                       | 0.696                 | Expected > 0.75        |
| lesson_content_semantic count | 0                     | 314                    |

Run smoke tests after re-indexing to record the two-way hybrid baseline.

---

## Related Documentation

| Document                                           | Purpose                                                         |
| -------------------------------------------------- | --------------------------------------------------------------- |
| [NEW-SUBJECT-GUIDE.md](./NEW-SUBJECT-GUIDE.md)     | Complete workflow for new subjects (synonyms, quality, logging) |
| [INDEXING.md](./INDEXING.md)                       | Technical indexing playbook                                     |
| [SYNONYMS.md](./SYNONYMS.md)                       | Synonym system documentation                                    |
| [ES_SERVERLESS_SETUP.md](./ES_SERVERLESS_SETUP.md) | ES Serverless setup guide                                       |
| [SDK-CACHING.md](./SDK-CACHING.md)                 | SDK response caching                                            |

## Related ADRs

| ADR                                                                                                       | Topic                                |
| --------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| [ADR-083](../../../docs/architecture/architectural-decisions/083-complete-lesson-enumeration-strategy.md) | Complete Lesson Enumeration Strategy |
| [ADR-087](../../../docs/architecture/architectural-decisions/087-batch-atomic-ingestion.md)               | Batch-Atomic Ingestion               |
| [ADR-093](../../../docs/architecture/architectural-decisions/093-bulk-first-ingestion-strategy.md)        | Bulk-First Ingestion Strategy        |
| [ADR-096](../../../docs/architecture/architectural-decisions/096-es-bulk-retry-strategy.md)               | ES Bulk Retry Strategy               |
