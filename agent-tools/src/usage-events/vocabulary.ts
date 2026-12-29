/**
 * The addresses of the usage events ontology that the code has to know.
 *
 * No word of an event is named here, and no rule but by the ten names in
 * `types.ts`: those are data, in the ontology.
 *
 * @packageDocumentation
 */

import { ADDRESS } from '../plans/vocabulary.js';

const ONTOLOGY = `${ADDRESS}usage-events`;

/** What every term of the ontology starts with. */
export const USAGE = `${ONTOLOGY}#`;

/** The address under which each event stands, by its `id`. */
export const EVENT_BASE = `${ONTOLOGY}/`;

/** What the address of every shape and query starts with. The rest is its name. */
export const RULE_BASE = `${ONTOLOGY}-shapes#`;

/** Says in which file an event is kept. The rules start from it. */
export const HELD_IN = `${USAGE}heldIn`;
