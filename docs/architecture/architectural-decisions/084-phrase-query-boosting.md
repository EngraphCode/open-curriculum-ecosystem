# ADR-084: Phrase Query Boosting for Multi-Word Curriculum Terms

## Status

Accepted

## Context

The search system uses **two complementary mechanisms** for vocabulary support, both drawing from the same SDK synonym data:

1. **ES Synonym Expansion** — Single-word and multi-word terms are expanded at query time via the `synonym_graph` filter
2. **Phrase Detection + Boosting** — Multi-word terms are detected and boosted via `match_phrase` queries

This ADR documents the phrase boosting mechanism, which serves ranking. Elasticsearch splits the synonym rules into tokens in the same way as the query, so a rule for a multi-word term like "straight line" matches those words in a row and widens what the query can find. Phrase boosting then raises the score of documents that contain the exact phrase.

Diagnostic analysis (18 queries) revealed that approximately 40% of SDK synonyms are multi-word phrases:

| Pattern             | Mechanism                                              | Purpose                                            |
| ------------------- | ------------------------------------------------------ | -------------------------------------------------- |
| Single-word synonym | ES synonym expansion                                   | Query expansion                                    |
| Multi-word synonym  | ES synonym expansion, plus phrase detection + boosting | Query expansion, plus exact phrase relevance boost |

Examples of multi-word curriculum terms that phrase boosting ranks higher:

- "straight line" (boosts linear-graphs lessons)
- "completing the square" (boosts quadratics lessons)
- "circle rules" (boosts circle-theorems lessons)

## Decision

Add phrase detection at query time and boost documents with `match_phrase` queries for detected curriculum phrases. This is a **complementary mechanism** to ES synonym expansion, not a replacement. The SDK remains single source of truth for all vocabulary via the `buildPhraseVocabulary()` function.

The solution adds three components:

1. **SDK Phrase Vocabulary Export** (`packages/sdks/oak-sdk-codegen/src/synonym-export.ts`):
   - New `buildPhraseVocabulary()` function extracts multi-word terms (containing spaces) from synonym data
   - Returns `ReadonlySet<string>` for efficient lookup

2. **Phrase Detection** (`apps/oak-search-cli/src/lib/query-processing/detect-curriculum-phrases.ts`):
   - Pure function `detectCurriculumPhrases(query: string): readonly string[]`
   - Uses greedy matching (longest phrases first) with word boundary checking
   - Returns detected phrases in order of appearance

3. **Phrase Boosters** (`apps/oak-search-cli/src/lib/hybrid-search/rrf-query-helpers.ts`):
   - New `createPhraseBoosters()` function creates `match_phrase` queries for detected phrases
   - BM25 retrievers now accept optional `phrases` parameter
   - When phrases detected, query structure becomes `bool.must[multi_match] + bool.should[match_phrase...]`

Query preprocessing pipeline:

```text
User Query
    │
    ▼
removeNoisePhrases()          [EXISTING - B.4]
    │
    ▼
detectCurriculumPhrases()     [NEW - B.5]
    │
    ▼
Build RRF Retrievers with     [MODIFIED - B.5]
phrase boost sub-queries
    │
    ▼
ES Search
```

## Rationale

| Alternative                 | Why Rejected                                                 |
| --------------------------- | ------------------------------------------------------------ |
| Shingle-based analyzers     | Requires index recreation, complex configuration             |
| Query-time expansion        | Adds latency, complex scoring                                |
| Pre-tokenized synonym rules | Synonym rules serve matching; phrase boosting serves ranking |
| **Phrase boost queries**    | **Simple, non-invasive, follows existing pattern**           |

The chosen approach mirrors the existing query structure patterns in `rrf-query-builders.ts`, keeping changes minimal and architectural consistency high.

### Two Complementary Mechanisms Architecture

The SDK `synonymsData` remains a **single source of truth** for all vocabulary. At export time, two different consumers extract what they need:

```text
synonymsData (SDK)
    │
    ├── buildElasticsearchSynonyms() → All synonyms → ES synonym set
    │                                   (single-word and multi-word terms expand)
    │
    └── buildPhraseVocabulary() → Multi-word terms only → Phrase detection
                                   (for match_phrase boosting)
```

This is not a workaround — it's a principled separation of concerns:

- **ES synonym expansion**: Term equivalence for single-word and multi-word terms (query expansion)
- **Phrase boosting**: Exact phrase relevance boost (ranking improvement)

Both mechanisms serve different purposes and have different precision characteristics:

| Mechanism            | Precision Risk                      | When Used          |
| -------------------- | ----------------------------------- | ------------------ |
| ES synonym expansion | Higher (expands all matching terms) | All synonyms       |
| Phrase boosting      | Lower (only exact phrase matches)   | Multi-word phrases |

Key benefits:

- **Non-invasive**: No index recreation required
- **Consistent**: Mirrors existing bool/should boost pattern
- **Performant**: Detection is O(n × m) where n = query length, m = vocabulary size (precompiled set)
- **Schema-first**: Phrase vocabulary flows from SDK (single source of truth)
- **TDD-compliant**: Unit tests written first for `detectCurriculumPhrases()`

## Consequences

### Positive

- Phrase synonyms now get a phrase boost (they scored 0.000 MRR before it)
- Elastic's documentation and the index settings say that multi-word synonyms also expand at query time; this record holds no measurement of that expansion
- Follows existing architectural patterns
- No index changes required
- SDK remains single source of truth for vocabulary

### Negative

- Slight query complexity increase (additional `bool.should` clauses when phrases detected)
- Vocabulary must be maintained in SDK synonyms to take effect
- Phrase detection runs on every query (but is fast due to precompiled Set)

## Implementation

Files changed:

- `packages/sdks/oak-sdk-codegen/src/synonym-export.ts` — Added `buildPhraseVocabulary()`
- `packages/sdks/oak-curriculum-sdk/src/public/mcp-tools.ts` — Exported new function
- `apps/oak-search-cli/src/lib/query-processing/detect-curriculum-phrases.ts` — NEW
- `apps/oak-search-cli/src/lib/query-processing/detect-curriculum-phrases.unit.test.ts` — NEW
- `apps/oak-search-cli/src/lib/hybrid-search/rrf-query-helpers.ts` — Added `createPhraseBoosters()`, modified retrievers
- `apps/oak-search-cli/src/lib/hybrid-search/rrf-query-builders.ts` — Integrated phrase detection

## Related ADRs

- [ADR-063: SDK Domain Synonyms Source of Truth](063-sdk-domain-synonyms-source-of-truth.md) — Establishes SDK as vocabulary source
- [ADR-082: Fundamentals-First Search Strategy](082-fundamentals-first-search-strategy.md) — This is Phase B.5 of Tier 1

## Amendment Log

- **2026-12-23 — the reason for phrase boosting corrected.** The Context,
  the Rationale and the Consequences now say that the
  `synonym_graph` filter expands multi-word terms, and that phrase boosting is
  there for ranking. This rests on the index settings and on
  Elastic's [synonym graph token filter](https://www.elastic.co/docs/reference/text-analysis/analysis-synonym-graph-tokenfilter).
  The decision is unchanged.
