# ADR-084: Phrase Query Boosting for Multi-Word Curriculum Terms

## Status

Accepted

## Context

The search system uses **two complementary mechanisms** for vocabulary support, both drawing from the same SDK synonym data:

1. **ES Synonym Expansion** — Single-word and multi-word terms are expanded at query time via the `synonym_graph` filter
2. **Phrase Detection + Boosting** — Multi-word terms are detected and boosted via `match_phrase` queries

This ADR documents the phrase boosting mechanism, which serves ranking. Multi-word synonyms expand at query time: Elastic's [synonym graph token filter](https://www.elastic.co/docs/reference/text-analysis/analysis-synonym-graph-tokenfilter) handles them, and the index settings put that filter in the search analyser. Expansion widens what a query for a term like "straight line" can find. Phrase boosting then raises the score of lessons and units that contain the detected phrase or one of its synonyms: the `match_phrase` queries use the same search analyser, so [synonyms expand in them too](https://www.elastic.co/docs/manage-data/data-store/text-analysis/token-graphs).

More than a third of the SDK synonym terms are multi-word phrases:

| Pattern             | Mechanism                                              | Purpose                                                                 |
| ------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------- |
| Single-word synonym | ES synonym expansion                                   | Query expansion                                                         |
| Multi-word synonym  | ES synonym expansion, plus phrase detection + boosting | Query expansion, plus relevance boost for the phrase or a synonym of it |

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

2. **Phrase Detection** (`packages/sdks/oak-search-sdk/src/retrieval/query-processing/detect-curriculum-phrases.ts`):
   - Pure function `detectCurriculumPhrases(query: string): readonly string[]`
   - Uses greedy matching (longest phrases first) with word boundary checking
   - Returns detected phrases in order of appearance

3. **Phrase Boosters** (`packages/sdks/oak-search-sdk/src/retrieval/rrf-query-builders.ts`):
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

The rejected "Query-time expansion" is not the `synonym_graph` filter's own expansion at query time, which is described above and is in use.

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
- **Phrase boosting**: Relevance boost for a detected phrase or a synonym of it (ranking improvement)

Both mechanisms serve different purposes and have different precision characteristics:

| Mechanism            | Precision Risk                                                                                                | When Used          |
| -------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------ |
| ES synonym expansion | Higher (expands all matching terms)                                                                           | All synonyms       |
| Phrase boosting      | Lower (the words of a multi-word term must appear together and in order), but it includes the term's synonyms | Multi-word phrases |

Key benefits:

- **Non-invasive**: No index recreation required
- **Consistent**: Mirrors existing bool/should boost pattern
- **Performant**: Detection is O(n × m) where n = query length, m = vocabulary size (precompiled set)
- **Schema-first**: Phrase vocabulary flows from SDK (single source of truth)
- **TDD-compliant**: Unit tests written first for `detectCurriculumPhrases()`

## Consequences

### Positive

- In lesson and unit search, documents that contain a detected multi-word term, or a synonym of it, score higher in the BM25 queries: each matching `match_phrase` clause adds to the score
- Follows existing architectural patterns
- No index changes required
- SDK remains single source of truth for vocabulary

### Negative

- Slight query complexity increase (additional `bool.should` clauses when phrases detected)
- Vocabulary must be maintained in SDK synonyms to take effect
- Phrase detection runs on every lesson and unit query (but is fast due to the precompiled Set)

## Implementation

Files changed at the time of the decision (phrase detection and boosting have since moved to the Search SDK):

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

- **2026-12-23 — the reason for phrase boosting corrected.** The Context and
  the Rationale now say that multi-word synonyms expand at query time, on the
  authority of Elastic's documentation and the index settings. They and the
  Consequences say that phrase boosting is there for ranking. Scores from early
  search tests are removed: those tests were of low quality and are not relied
  on. The record also says that the phrase queries expand synonyms, so the boost
  is not limited to the exact phrase, and names the files where phrase detection
  and boosting are now. The decision is unchanged.
