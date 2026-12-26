/**
 * The names of the rules and of the queries: what is said of one, and its cases, are found by its name.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import type { OntologyError } from './read-turtle.js';

/**
 * Refuse two that have one address, of which only one would be looked at.
 *
 * @remarks The name of a query is that of its file, without its folder, so two files in two folders can share it.
 */
export function namesOnce(addresses: readonly string[]): Result<undefined, OntologyError> {
  const twice = addresses.find((address, index) => addresses.indexOf(address) !== index);
  return twice === undefined
    ? ok(undefined)
    : err({
        name: 'name-twice',
        message: `Two have the name ${twice}. A query has the name of its file, whatever its folder is. Give one of them another name.`,
      });
}
