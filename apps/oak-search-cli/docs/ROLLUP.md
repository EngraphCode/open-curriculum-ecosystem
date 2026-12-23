# Rollup Generation Guide

**Last Updated**: 2026-01-03

The rollup process produces unit-level documents in `oak_unit_rollup` that power semantic unit search and its highlights.

## Objectives

- Provide one searchable text per unit, drawn from its lessons and its curriculum context.
- Populate `unit_content`, `unit_content_semantic`, `unit_structure`, `unit_structure_semantic`, and canonical URLs.

## Inputs

- The bulk download files: units, lessons and transcripts.
- KS4 context from the Oak API, for subjects with KS4 tiers.

## When rollups are built

`oaksearch admin versioned-ingest` and `oaksearch admin stage` build the rollup documents with every other document. There is no separate rollup command: to rebuild rollups, build a new version. Read [Before you run a command that writes](../README.md#before-you-run-a-command-that-writes) first.

## Process steps

1. **Collect the lesson text**
   - Take the whole transcript of each lesson in the unit, in file order.
   - Skip lessons with no transcript.

2. **Assemble the rollup text**
   - Join the transcripts with double newlines.
   - Add a "Prior Knowledge" section from the unit's prior knowledge requirements, if it has any.
   - Add a "National Curriculum" section from the unit's national curriculum content, if it has any.

3. **Populate the rollup document**
   - Write the rollup text to `unit_content` and `unit_content_semantic`.
   - Write the unit summary text to `unit_structure` and `unit_structure_semantic`.
   - Set `lesson_ids`, `lesson_count`, `years`, the thread fields, the KS4 fields, `unit_url` and `subject_programmes_url`.
   - `unit_topics` and `title_suggest` are in the mapping, but the bulk build does not set them. `oak_units` carries both.

4. **Write to Elasticsearch**
   - Index through the bulk uploader, with retry and backoff. See [Resilient bulk indexing](./INDEXING.md#resilient-bulk-indexing).

5. **After the write**
   - `versioned-ingest` moves the aliases of all six curriculum indexes together. After `stage`, `promote` does so.
   - Increment `SEARCH_INDEX_VERSION` and persist it.

The code is in `src/adapters/bulk-rollup-builder.ts` and `src/lib/indexing/rollup-document-api.ts`.

## Testing & validation

- Unit tests: `src/adapters/bulk-rollup-builder.unit.test.ts`.
- After a stage: run the field-readback audit against the staged version. See [INDEXING.md](./INDEXING.md#operational-cli-validate-aliases-vs-admin-count).

## Troubleshooting

- **Thin rollup text**: check that the unit's lessons have transcripts in the bulk files.
- **Highlight issues**: ensure `unit_content` has `term_vector: with_positions_offsets`; regenerate index mappings if needed.
- **Old text in results**: check with `oaksearch admin validate-aliases` which version the aliases point to.

---

## Related ADRs

| ADR                                                                                              | Topic                       |
| ------------------------------------------------------------------------------------------------ | --------------------------- |
| [ADR-077](../../../docs/architecture/architectural-decisions/077-semantic-summary-generation.md) | Semantic Summary Generation |
| [ADR-087](../../../docs/architecture/architectural-decisions/087-batch-atomic-ingestion.md)      | Batch-Atomic Ingestion      |
