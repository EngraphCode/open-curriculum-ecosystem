# Synonyms

**Last Updated**: 2026-01-03

This document explains the synonym system used for search query expansion.

## Single Source of Truth

All synonyms are defined in the SDK at:

```text
@oaknational/sdk-codegen/synonyms → synonymsData
```

Location: `packages/sdks/oak-sdk-codegen/src/synonyms/`

The synonyms are organised into themed modules:

| Module                   | Content                              |
| ------------------------ | ------------------------------------ |
| `subjects.ts`            | Subject name variations              |
| `key-stages.ts`          | Key stage aliases                    |
| `numbers.ts`             | Number words and mathematical terms  |
| `geography.ts`           | Geography concepts                   |
| `history.ts`             | History periods                      |
| `maths.ts`               | Maths operations                     |
| `english.ts`             | English terms                        |
| `science.ts`             | Science topics                       |
| `education.ts`           | Generic and educational acronyms     |
| `art.ts`                 | Art concepts                         |
| `citizenship.ts`         | Citizenship concepts                 |
| `computing.ts`           | Computing concepts                   |
| `cooking-nutrition.ts`   | Cooking and nutrition concepts       |
| `design-technology.ts`   | Design and technology concepts       |
| `exam-boards.ts`         | Exam board names                     |
| `french.ts`              | French concepts                      |
| `german.ts`              | German concepts                      |
| `music.ts`               | Music concepts                       |
| `physical-education.ts`  | Physical education concepts          |
| `religious-education.ts` | Religious education concepts         |
| `rshe-pshe.ts`           | RSHE and PSHE concepts               |
| `spanish.ts`             | Spanish concepts                     |
| `index.ts`               | Barrel file exporting `synonymsData` |

They are used for:

- Elasticsearch (query-time synonym expansion)
- Phrase detection in the search SDK
- Any other consumer needing term normalisation, through `buildSynonymLookup()`

## Synonym Categories

`synonymsData` holds these synonym groups:

| Category                     | Purpose                             | Examples                                  |
| ---------------------------- | ----------------------------------- | ----------------------------------------- |
| `subjects`                   | Subject name variations             | maths → math, mathematics                 |
| `keyStages`                  | Key stage aliases                   | ks4 → key stage 4, gcse, year 10, year 11 |
| `numbers`                    | Number words and mathematical terms | squared → quadratic, quadratic equation   |
| `geographyThemes`            | Geography concepts                  | climate → climate change, global warming  |
| `historyTopics`              | History periods                     | world-war-1 → ww1, first world war        |
| `mathsConcepts`              | Maths operations                    | addition → add, plus, sum                 |
| `englishConcepts`            | English terms                       | grammar → syntax                          |
| `scienceConcepts`            | Science topics                      | photosynthesis → chlorophyll              |
| `generic`                    | General educational terms           | assessment → quiz, test, exam             |
| `educationalAcronyms`        | UK education acronyms               | sen → special educational needs           |
| `examBoards`                 | Exam board names                    | see `exam-boards.ts`                      |
| `artConcepts`                | Art concepts                        | see `art.ts`                              |
| `citizenshipConcepts`        | Citizenship concepts                | see `citizenship.ts`                      |
| `computingConcepts`          | Computing concepts                  | see `computing.ts`                        |
| `cookingNutritionConcepts`   | Cooking and nutrition concepts      | see `cooking-nutrition.ts`                |
| `designTechnologyConcepts`   | Design and technology concepts      | see `design-technology.ts`                |
| `frenchConcepts`             | French concepts                     | see `french.ts`                           |
| `germanConcepts`             | German concepts                     | see `german.ts`                           |
| `musicConcepts`              | Music concepts                      | see `music.ts`                            |
| `physicalEducationConcepts`  | Physical education concepts         | see `physical-education.ts`               |
| `religiousEducationConcepts` | Religious education concepts        | see `religious-education.ts`              |
| `rshePsheConcepts`           | RSHE and PSHE concepts              | see `rshe-pshe.ts`                        |
| `spanishConcepts`            | Spanish concepts                    | see `spanish.ts`                          |

## Key Mathematical Synonyms

The `numbers` category includes important mathematical term mappings:

```typescript
squared: [
  'square number',
  'square root',
  'quadratic',
  'quadratic equation',
  'quadrature',
  'power of two',
  'raised to the power of two',
  'second power',
],
cubed: [
  'cube number',
  'cube root',
  'cubic',
  'cubic equation',
  'cubed',
  'power of three',
  'raised to the power of three',
  'third power',
],
```

These enable queries like "how to solve equations with x squared" to match lessons about quadratic equations.

## How Synonyms Reach Elasticsearch

1. **Define**: Add/edit synonyms in the modules of `packages/sdks/oak-sdk-codegen/src/synonyms/`
2. **Export**: The SDK's `buildElasticsearchSynonyms()` generates ES-compatible format
3. **Deploy**: Run `pnpm exec tsx bin/oaksearch.ts admin synonyms` in `apps/oak-search-cli` to replace the `oak-syns` synonym set in ES
4. **Apply**: The `oak_text_search` analyser uses `synonym_graph` filter at query time

### Workflow to Update Synonyms

Step 3 changes live search at once, whichever target is set.

```bash
# 1. Edit the synonyms in packages/sdks/oak-sdk-codegen/src/synonyms/

# 2. Rebuild, from the repository root
pnpm build

# 3. Replace the synonym set in Elasticsearch, for both targets
pnpm -C apps/oak-search-cli exec tsx bin/oaksearch.ts admin synonyms

# 4. Verify the update
curl "${ELASTICSEARCH_URL}/_synonyms/oak-syns" \
  -H "Authorization: ApiKey ${ELASTICSEARCH_API_KEY}" | jq '.synonyms_set | length'
```

## Elasticsearch Configuration

The synonym set is used via the `oak_text_search` analyser:

```json
{
  "analysis": {
    "filter": {
      "oak_syns_filter": {
        "type": "synonym_graph",
        "synonyms_set": "oak-syns",
        "updateable": true
      }
    },
    "analyzer": {
      "oak_text_search": {
        "type": "custom",
        "tokenizer": "standard",
        "filter": ["lowercase", "oak_syns_filter"]
      }
    }
  }
}
```

Key points:

- `updateable: true` allows synonym updates without reindexing
- Synonyms are applied at **query time**, not index time
- The `oak_text_search` analyser is used for search queries
- The `oak_text_index` analyser (without synonyms) is used at index time

## Adding New Synonyms

1. Choose the module in `packages/sdks/oak-sdk-codegen/src/synonyms/` for the category
2. Add the canonical term as a key with alternatives as an array
3. Add a new module to `synonymsData` in `synonyms/index.ts`; the exports in `synonym-export.ts` cover every category there, so they need no change
4. Run quality gates, then follow [Workflow to Update Synonyms](#workflow-to-update-synonyms)

### Example: Adding a New Mathematical Term

```typescript
// In numbers.ts
'x-squared': [
  'x²',
  'x to the power of 2',
  'x squared',
],
```

## Verifying Synonyms Work

Test synonym expansion with the ES analyse API:

```bash
curl -X POST "${ELASTICSEARCH_URL}/oak_lessons/_analyze" \
  -H "Authorization: ApiKey ${ELASTICSEARCH_API_KEY}" \
  -H "Content-Type: application/json" \
  -d '{
    "analyzer": "oak_text_search",
    "text": "x squared equations"
  }' | jq '.tokens[].token'
```

Expected output should include both the original terms and expanded synonyms.

## Troubleshooting

### Synonyms Not Expanding

1. **Check ES synonym set exists**:

   ```bash
   curl "${ELASTICSEARCH_URL}/_synonyms/oak-syns"
   ```

2. **Verify the category is exported**: Check `synonymsData` in `synonyms/index.ts` includes the group

3. **Deploy the synonyms again**: Run `pnpm exec tsx bin/oaksearch.ts admin synonyms`

### New Synonyms Not Working

1. Rebuild the SDK after editing the synonym modules
2. Run `pnpm exec tsx bin/oaksearch.ts admin synonyms` to push to ES

### Performance Considerations

- Synonym expansion happens at query time, adding minimal latency
- Large synonym sets can slow queries; keep entries focused
- Use `updateable: true` to avoid reindexing when synonyms change

## Two Complementary Mechanisms: Synonyms and Phrases

The SDK vocabulary supports **two search mechanisms** that work together. Both use every multi-word term.

### ES Synonym Expansion (Single-Word and Multi-Word Terms)

The `synonym_graph` filter runs at query time, after tokenization. Elasticsearch splits the synonym rules into tokens in the same way as the query, so a rule can match one word or several words in a row:

```text
Query: "straight line equations"
After tokenization: ["straight", "line", "equations"]
Synonym rule: "linear-graphs, straight line, straight line graph, ..."
Matched: "straight line"
Also searched: "linear graphs", "straight line graph" and the other terms in the rule
```

A synonym of several words is searched as a phrase. See Elastic's [synonym graph token filter](https://www.elastic.co/docs/reference/text-analysis/analysis-synonym-graph-tokenfilter).

### Phrase Detection + Boosting (Multi-Word Terms)

Synonym expansion widens what a query can match. Phrase boosting changes the ranking: when a query contains a multi-word term from the vocabulary, documents that contain that phrase, or a synonym of it, score higher than documents that only contain its separate words.

### How Phrase Boosting Works

Phrase detection finds known multi-word curriculum terms and adds `match_phrase` boosting:

1. **Phrase Detection**: The `detectCurriculumPhrases()` function scans queries for known multi-word curriculum terms from the SDK vocabulary
2. **Phrase Boosters**: Detected phrases are added as `match_phrase` queries in the `bool.should` clause
3. **Combined Matching**: Lessons and units that contain the detected phrase or one of its synonyms get a relevance boost. The `match_phrase` queries use the same search analyser, so [synonyms expand in them too](https://www.elastic.co/docs/manage-data/data-store/text-analysis/token-graphs)

### How It Works

```typescript
// Query preprocessing pipeline
const cleanedText = removeNoisePhrases(text); // B.4
const detectedPhrases = detectCurriculumPhrases(cleanedText); // B.5

// Detected phrases are passed to retriever builders
buildFourWayRetriever(cleanedText, filters, detectedPhrases, 'lesson');
```

When phrases like "straight line" are detected, each BM25 query gains a `match_phrase` clause for every field it searches. With two of those fields:

```json
{
  "bool": {
    "must": [{ "multi_match": { ... } }],
    "should": [
      { "match_phrase": { "lesson_content": { "query": "straight line", "boost": 2.0 } } },
      { "match_phrase": { "lesson_title": { "query": "straight line", "boost": 2.0 } } }
    ]
  }
}
```

### Phrase Vocabulary Source

The phrase vocabulary is automatically derived from SDK synonyms:

- Any synonym term **containing a space** is considered a phrase
- The SDK's `buildPhraseVocabulary()` extracts all such terms
- Detection returns every vocabulary phrase found as whole words, in order of appearance; phrases may overlap

### Adding New Phrase Synonyms

When adding multi-word synonyms to the SDK, they automatically become part of the phrase vocabulary:

```typescript
// In maths.ts
'linear-graphs': [
  'straight line',        // ✅ Will be detected as phrase
  'straight line graph',  // ✅ Will be detected as phrase
  'y = mx + c',           // ✅ Will be detected as phrase
  'gradient',             // Single word: synonym expansion only, no phrase boost
],
```

No additional configuration is needed — the phrase detection system picks up all multi-word terms automatically at import time.

### Verifying Phrase Detection

Check in code, from `packages/sdks/oak-search-sdk/src/retrieval/`:

```typescript
import { detectCurriculumPhrases } from './query-processing/detect-curriculum-phrases.js';

detectCurriculumPhrases('straight line equations');
// Returns: ['straight line']

detectCurriculumPhrases('completing the square quadratics');
// Returns: ['completing the square']
```

### Related Documentation

- [ADR-084: Phrase Query Boosting](../../../docs/architecture/architectural-decisions/084-phrase-query-boosting.md)
- [ADR-063: SDK Domain Synonyms Source of Truth](../../../docs/architecture/architectural-decisions/063-sdk-domain-synonyms-source-of-truth.md)
