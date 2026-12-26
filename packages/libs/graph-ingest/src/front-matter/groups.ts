/**
 * A single value where the context has a group of fields.
 *
 * The JSON-LD processor takes `taken_by: Implementer` for a text, and a rule for
 * the fields inside `taken_by` then finds nothing to check. The context says which
 * terms are groups: those with fields of their own, in a scoped `@context`, and
 * with no `@type`, which would make their values words.
 *
 * @packageDocumentation
 */

import { isJsonLdObject } from './expand.js';
import type { FrontMatterMap, FrontMatterNode, PlanFault } from './types.js';

/** The contexts that hold at one place, the innermost last. */
type Scopes = readonly unknown[];

/** The field that holds a value, as the context has it. */
interface Term {
  readonly key: string;
  /** The contexts that hold inside its value. */
  readonly inside: Scopes;
  /** The fields of its own, or none where it is no group. */
  readonly fields: readonly string[];
}

/** Refuse each text, number and boolean that stands where a group of fields belongs. */
export function valuesForGroups(frontMatter: FrontMatterMap, context: unknown): PlanFault[] {
  return faultsInMap(frontMatter, [context]);
}

function faultsInMap({ fields }: FrontMatterMap, scopes: Scopes): PlanFault[] {
  return fields.flatMap(({ key, value }) => faultsInValue(value, { key, ...termOf(key, scopes) }));
}

function faultsInValue(node: FrontMatterNode, term: Term): PlanFault[] {
  if (node.kind === 'map') {
    return faultsInMap(node, term.inside);
  }
  if (node.kind === 'list') {
    return node.items.flatMap((item) => faultsInValue(item, term));
  }
  if (term.fields.length === 0) {
    return [];
  }
  const { key, fields } = term;
  const names = fields
    .slice(0, 3)
    .join(', ')
    .replace(/, (?=[^,]*$)/u, ' and ');
  const advice = `write each with its value, and not ${JSON.stringify(node.value)} alone`;
  const message = `Line ${node.line}: ${key} holds fields of its own, such as ${names}: ${advice}.`;
  return [{ name: 'bad-value', key, message }];
}

/** The nearest context that has a term is the one that gives its meaning. */
function termOf(key: string, scopes: Scopes): Pick<Term, 'inside' | 'fields'> {
  const nearest = scopes.findLast((scope) => memberOf(scope, key) !== undefined);
  const term = memberOf(nearest, key);
  const scoped = memberOf(term, '@context');
  if (scoped === undefined) {
    return { inside: scopes, fields: [] };
  }
  const isGroup = memberOf(term, '@type') === undefined;
  return { inside: [...scopes, scoped], fields: isGroup ? fieldsOf(scoped) : [] };
}

const RDF_TYPE = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type';

/** What each of these keys, which stand one inside another, is by the context: an address, or a word of JSON-LD itself. */
function namesOf(keys: readonly string[], context: unknown): readonly (string | undefined)[] {
  let scopes: Scopes = [context];
  return keys.map((key) => {
    const nearest = scopes.findLast((scope) => memberOf(scope, key) !== undefined);
    const term = memberOf(nearest, key);
    const name = typeof term === 'string' ? term : memberOf(term, '@id');
    scopes = termOf(key, scopes).inside;
    return typeof name === 'string' ? name : undefined;
  });
}

/**
 * The address of the field that the last of these keys names, each key inside the one before it.
 * The `id` of a part has none of its own: what is lost with it is the whole part, which is a value
 * of the field that it stands in.
 */
export function addressOfField(keys: readonly string[], context: unknown): string | undefined {
  const names = namesOf(keys, context);
  const name = names.at(-1) === '@id' ? names.at(-2) : names.at(-1);
  if (name === '@type' && keys.length === 1) {
    return RDF_TYPE;
  }
  return name?.startsWith('@') === true ? undefined : name;
}

function memberOf(value: unknown, name: string): unknown {
  return isJsonLdObject(value) && Object.hasOwn(value, name) ? value[name] : undefined;
}

function fieldsOf(context: unknown): readonly string[] {
  const fields: string[] = [];
  if (isJsonLdObject(context)) {
    for (const name in context) {
      if (!name.startsWith('@')) {
        fields.push(name);
      }
    }
  }
  return fields;
}
