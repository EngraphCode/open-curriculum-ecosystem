/**
 * A single value, or an empty map, where the context has a group of fields.
 *
 * The JSON-LD processor takes `taken_by: Implementer` for a text, and a rule for
 * the fields inside `taken_by` then finds nothing to check. An empty map in place
 * of a list of groups leaves no statement at all. The context says
 * which terms are groups: those with fields of their own, in a scoped
 * `@context`, and with no `@type`, which would make their values words.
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
  readonly line: number;
  /** The contexts that hold inside its value. */
  readonly inside: Scopes;
  /** The fields of its own, or none where it is no group. */
  readonly fields: readonly string[];
}

/** Refuse each text, number, boolean and empty map that stands where a group of fields belongs. */
export function valuesForGroups(frontMatter: FrontMatterMap, context: unknown): PlanFault[] {
  return faultsInMap(frontMatter, [context]);
}

function faultsInMap({ fields }: FrontMatterMap, scopes: Scopes): PlanFault[] {
  return fields.flatMap(({ key, line, value }) =>
    faultsInValue(value, { key, line, ...termOf(key, scopes) }),
  );
}

function faultsInValue(node: FrontMatterNode, term: Term): PlanFault[] {
  if (node.kind === 'map' && node.fields.length > 0) {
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
  const [line, typed] =
    node.kind === 'map' ? [term.line, '{}'] : [node.line, JSON.stringify(node.value)];
  const advice = `write each with its value, and not ${typed} alone`;
  const message = `Line ${line}: ${key} holds fields of its own, such as ${names}: ${advice}.`;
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
