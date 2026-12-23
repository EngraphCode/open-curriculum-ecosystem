/**
 * Unit tests for serialising Elasticsearch field mappings into generated modules.
 */
import { describe, expect, it } from 'vitest';

import type { EsFieldMapping } from './es-field-config.js';
import { generateEsFieldsFromDefinitions } from './es-mapping-from-fields.js';
import { generatePropertiesBlock, serialiseFieldMapping } from './es-mapping-utils.js';

describe('semantic_text fields in a generated mapping', () => {
  it('names, for each field, the inference endpoint that field was given', () => {
    const overrides: Readonly<Record<string, EsFieldMapping>> = {
      first_semantic: { type: 'semantic_text', inference_id: 'endpoint-one' },
      second_semantic: { type: 'semantic_text', inference_id: 'endpoint-two' },
    };
    const fields = generateEsFieldsFromDefinitions(
      [
        { name: 'first_semantic', zodType: 'string', optional: false },
        { name: 'second_semantic', zodType: 'string', optional: true },
      ],
      overrides,
    );

    const generated = generatePropertiesBlock(fields, 0);

    expect(generated).toMatch(/first_semantic: \{[^}]*inference_id: 'endpoint-one'/);
    expect(generated).toMatch(/second_semantic: \{[^}]*inference_id: 'endpoint-two'/);
  });

  it('names the inference endpoint of a semantic_text sub-field', () => {
    const generated = serialiseFieldMapping(
      {
        type: 'text',
        fields: { semantic: { type: 'semantic_text', inference_id: 'endpoint-three' } },
      },
      0,
    );

    expect(generated).toMatch(/semantic: \{[^}]*inference_id: 'endpoint-three'/);
  });
});
