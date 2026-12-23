/**
 * The one place where this package imports `jsonld`.
 *
 * The default import is the one plain `node` can link: jsonld is CommonJS.
 *
 * @packageDocumentation
 */

import jsonld from 'jsonld';

/** The library itself, seen only as the two functions that are used here. */
export const jsonLdRuntime: Pick<typeof jsonld, 'expand' | 'toRDF'> = jsonld;
