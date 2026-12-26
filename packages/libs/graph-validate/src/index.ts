/**
 * `@oaknational/graph-validate`: checks a graph against rules that the caller
 * hands over as data.
 *
 * @packageDocumentation
 */

export { check, type CheckInput } from './check.js';
export {
  derive,
  readyRelations,
  type DerivedRelation,
  type ReadyRelation,
  type RelationQuery,
  type Vocabulary,
} from './derive.js';
export { withGraph, type OpenGraph } from './open-graph.js';
export { addressesOf } from './query-addresses.js';
export { readQuery, type QueryPart } from './query-text.js';
export type { RuleQuery } from './rule-queries.js';
export { select, type Row } from './select.js';
export type { Finding, GraphError, GraphErrorName, Severity } from './types.js';
export type { QueryValues } from './values.js';
