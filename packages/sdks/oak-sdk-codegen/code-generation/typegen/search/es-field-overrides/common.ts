/**
 * Shared helpers and constants for ES field override configurations.
 *
 * This module provides reusable field configuration builders and common constants
 * used across all index override modules.
 */

import type {
  EsFieldMapping,
  EsNonSemanticFieldMapping,
  EsSemanticTextFieldMapping,
} from '../es-field-types.js';
import type { CompletionContextName } from '../completion-contexts.js';

/**
 * Converts a readonly tuple of context names into ES completion context configs.
 *
 * @param contexts - Readonly tuple of context names from completion-contexts.ts
 * @returns Array of ES completion context configurations
 *
 * @example
 * ```typescript
 * createCompletionContexts(LESSONS_COMPLETION_CONTEXTS);
 * // Returns: [{ name: 'subject', type: 'category' }, { name: 'key_stage', type: 'category' }]
 * ```
 */
export function createCompletionContexts(
  contexts: readonly CompletionContextName[],
): readonly { name: string; type: 'category' }[] {
  return contexts.map((name) => ({ name, type: 'category' as const }));
}

/**
 * Creates a text field with Oak's standard analyzers.
 *
 * @param options - Optional field configuration options
 * @returns ES field mapping with Oak text analyzers
 *
 * @example
 * ```typescript
 * textFieldWithAnalyzers({ fields: { keyword: KEYWORD_SUBFIELD } });
 * // Returns: { type: 'text', analyzer: 'oak_text_index', search_analyzer: 'oak_text_search', fields: {...} }
 * ```
 */
export function textFieldWithAnalyzers(options?: {
  fields?: Readonly<Record<string, EsFieldMapping>>;
  term_vector?: string;
}): EsNonSemanticFieldMapping {
  return {
    type: 'text',
    analyzer: 'oak_text_index',
    search_analyzer: 'oak_text_search',
    ...options,
  };
}

/**
 * Keyword sub-field configuration for text fields.
 *
 * Used for exact matching and aggregations on text fields.
 */
export const KEYWORD_SUBFIELD: EsFieldMapping = {
  type: 'keyword',
  ignore_above: 256,
  normalizer: 'oak_lower',
};

/**
 * Search-as-you-type sub-field configuration.
 *
 * Used for type-ahead search on text fields.
 */
export const SEARCH_AS_YOU_TYPE_SUBFIELD: EsFieldMapping = {
  type: 'search_as_you_type',
};

/**
 * Every semantic field of the search indexes: its text is embedded by ELSER, through
 * the endpoint that runs it on the Elastic Inference Service. This is the one place
 * that names the embedding model.
 *
 * ELSER is no longer Elastic's default for `semantic_text` on serverless. The default
 * is `.jina-embeddings-v5-text-small`, as Elastic's page linked below gave it on
 * 23 December 2026.
 *
 * We should move from ELSER to a current model. That is intended and not yet done, and
 * no successor is chosen.
 *
 * The move first needs a wholly new search evaluation framework and new evaluations,
 * because the existing search tests and scores are not a sound basis for comparing
 * models. A change of model also means rebuilding every index: an index keeps the
 * endpoint it was made with.
 *
 * @see https://www.elastic.co/docs/reference/elasticsearch/mapping-reference/semantic-text-setup-configuration
 */
export const SEMANTIC_TEXT_FIELD: EsSemanticTextFieldMapping = {
  type: 'semantic_text',
  inference_id: '.elser-2-elastic',
};
