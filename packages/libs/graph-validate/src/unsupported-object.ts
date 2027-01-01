/**
 * Says which statement has a value that neither engine can hold.
 */

import type { Quad } from '@oaknational/graph-core/term';

import type { GraphError } from './types.js';

/**
 * The error for a quad whose object cannot be held.
 */
export function unsupportedObject(quad: Quad): GraphError {
  return {
    name: 'bad-term',
    message: `The value of ${quad.predicate.value} on ${quad.subject.value} has a text with a base direction, which can be neither checked nor queried.`,
  };
}
