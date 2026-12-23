# Search Index Type Generation

## Overview

This directory contains the type generation system for Elasticsearch search indexes. All ES mappings, Zod schemas, and TypeScript types are generated from a **single source of truth**: field definitions.

## Adding a New Index

### 1. Define Fields

**File:** `field-definitions/curriculum.ts` or `field-definitions/observability.ts`

```typescript
export const MY_NEW_INDEX_FIELDS: IndexFieldDefinitions = [
  { name: 'field_name', zodType: 'string', optional: false },
  { name: 'tags', zodType: 'array-string', optional: true },
  { name: 'count', zodType: 'number', optional: false },
] as const;
```

**Available zodTypes:**

- `'string'` → `z.string()` + `{ type: 'keyword' }`
- `'number'` → `z.number()` + `{ type: 'integer' }`
- `'boolean'` → `z.boolean()` + `{ type: 'boolean' }`
- `'array-string'` → `z.array(z.string())` + `{ type: 'keyword' }`
- `'array-number'` → `z.array(z.number())` + `{ type: 'integer' }`
- `'object'` → `z.object({})` + `{ type: 'object', enabled: false }`

### 2. Add ES Field Overrides (Optional)

**File:** a new file in `es-field-overrides/`, exported from its `index.ts`

```typescript
export const MY_NEW_INDEX_FIELD_OVERRIDES = {
  field_name: { type: 'keyword', normalizer: 'oak_lower' },
  tags: { type: 'keyword', normalizer: 'oak_lower' },
} as const satisfies Readonly<Record<string, EsFieldMapping>>;
```

**Common overrides:**

- `normalizer: 'oak_lower'` - Lowercase normalization for case-insensitive matching
- `type: 'text'` - Full-text search instead of keyword
- `SEMANTIC_TEXT_FIELD` (from `es-field-overrides/common.ts`) - Semantic search. It names the embedding model for every semantic field; a `semantic_text` field that names no model does not type-check

### 3. Generate ES Mapping

**File:** `es-mapping-generators.ts` or `es-mapping-generators-minimal.ts`

```typescript
import { MY_NEW_INDEX_FIELDS } from './field-definitions/index.js';
import { MY_NEW_INDEX_FIELD_OVERRIDES } from './es-field-overrides/index.js';

export function createMyNewIndexMappingModule(): string {
  const fields = generateEsFieldsFromDefinitions(MY_NEW_INDEX_FIELDS, MY_NEW_INDEX_FIELD_OVERRIDES);

  return (
    HEADER +
    `export const OAK_MY_NEW_INDEX_MAPPING = {
${generateMinimalSettingsBlock()}
  mappings: {
    dynamic: 'strict',
${generatePropertiesBlock(fields, 4)}
  },
} as const;

export type OakMyNewIndexMapping = typeof OAK_MY_NEW_INDEX_MAPPING;
`
  );
}
```

### 4. Generate Zod Schema

**File:** `generate-search-index-docs.ts`

Add to index document generation function (follow existing pattern for other indexes).

### 5. Update Barrel Exports

**File:** `generate-es-mappings.ts`

```typescript
export function generateEsMappingModules(_schema: OpenAPIObject): FileMap {
  return {
    // ... existing
    '../search/es-mappings/oak-my-new-index.ts': createMyNewIndexMappingModule(),
  };
}
```

Update index.ts generation to export the new mapping.

### 6. Run sdk-codegen

```bash
pnpm sdk-codegen
```

This generates:

- `src/types/generated/search/index-docs.ts` - Zod schemas and TS types
- `src/types/generated/search/es-mappings/oak-my-new-index.ts` - ES mapping

### 7. Use in App

```typescript
import type { SearchMyNewIndexDoc } from '@oaknational/sdk-codegen/search';
import { SearchMyNewIndexDocSchema } from '@oaknational/sdk-codegen/search';
import { OAK_MY_NEW_INDEX_MAPPING } from '@oaknational/curriculum-sdk/elasticsearch.js';

// Create document
const doc: SearchMyNewIndexDoc = {
  field_name: 'value',
  count: 42,
};

// Validate
const result = SearchMyNewIndexDocSchema.safeParse(doc);

// Create index with mapping
await esClient.indices.create({
  index: 'oak_my_new_index',
  ...OAK_MY_NEW_INDEX_MAPPING,
});
```

## Architecture Guarantees

**IMPOSSIBLE to have mapping/data mismatches because:**

1. **Field definitions** define fields ONCE
2. **ES mappings** generated from field definitions
3. **Zod schemas** generated from field definitions
4. **TypeScript types** generated from Zod schemas
5. **App code** imports generated types

**Any change to fields automatically updates:**

- ES mapping ✅
- Zod validation ✅
- TypeScript types ✅

## Troubleshooting

### `strict_dynamic_mapping_exception`

**Cause:** Document has field not in ES mapping.

**Solution:**

1. Add field to `field-definitions/*.ts`
2. Run `pnpm sdk-codegen`, then `pnpm build`
3. Re-ingest with `pnpm es:ingest` in `apps/oak-search-cli`, which creates new curriculum indexes from the current mappings and moves the live aliases to them

### Zod validation error

**Cause:** Document doesn't match schema.

**Solution:** Check that document creation uses the generated type and all required fields are provided.

### Type error in app

**Cause:** Using old interface instead of generated type.

**Solution:** Delete ad-hoc interface, import from SDK:

```typescript
// ❌ Don't do this
export interface MyDoc { ... }

// ✅ Do this
import type { SearchMyIndexDoc } from '@oaknational/sdk-codegen/search';
```

## Migration Checklist

When moving existing index to schema-first:

- [ ] Create field definitions in `field-definitions/*.ts`
- [ ] Add field overrides in `es-field-overrides/`
- [ ] Update mapping generator
- [ ] Add to Zod generation
- [ ] Update barrel exports
- [ ] Run `pnpm sdk-codegen`
- [ ] Delete ad-hoc interfaces in app
- [ ] Import SDK types in app
- [ ] Update document creation to match SDK types
- [ ] Test ingestion
- [ ] Verify quality gates pass
