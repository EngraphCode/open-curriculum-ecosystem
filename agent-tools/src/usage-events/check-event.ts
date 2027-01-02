/**
 * Whether a text is an event: every rule of the form, and the first that is
 * broken.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import { check, type Finding } from '@oaknational/graph-validate';
import { ok, type Result } from '@oaknational/result';

import type { CouldNotRunError } from '../core/command-result.js';
import type { TextFile } from '../core/read-files.js';
import { onOneLine } from '../core/on-one-line.js';
import { couldNotCheck } from './could-not-check.js';
import { isPlain, toGraph } from './event-graph.js';
import type { EventOntology } from './event-ontology.js';
import { KEYS_IN_ORDER, readEvent, type EventFields } from './read-event.js';
import { RULES, type EventRefusal, type RuleName } from './types.js';
import { RULE_BASE } from './vocabulary.js';

/** A rule that is broken, and the field at which it is. */
interface Breach {
  readonly rule: RuleName;
  readonly field: string;
}

/**
 * Read a finding. The name of a shape or a query starts with the rule that it
 * is a part of, and its message is the field at fault. Nothing where that does
 * not hold, as where a query could not fill its message.
 */
function toBreach({ rule: address, message: field }: Finding): Breach | undefined {
  const name = address.slice(RULE_BASE.length);
  const rule = RULES.find((one) => name === one || name.startsWith(`${one}-`));
  return rule === undefined || !KEYS_IN_ORDER.includes(field) ? undefined : { rule, field };
}

/** Whether the working time is the sum of the stretches, to the nearest second, a half going up. */
function isSumOfStretches({ stretches, active_seconds: said }: EventFields): boolean {
  const milliseconds = stretches.reduce(
    (sum, { from, to }) => sum + Date.parse(String(to)) - Date.parse(String(from)),
    0,
  );
  return stretches.length === 0 || Math.round(milliseconds / 1000) === said;
}

/**
 * What the graph cannot show. A time that is none breaks these too, and does no
 * harm: `field-value`, which comes before them, is then broken and reported.
 */
function breachesOutsideTheGraph(event: EventFields, day: string): readonly Breach[] {
  const found: Breach[] = [];
  if (!String(event.started_at).startsWith(`${day}T`)) {
    found.push({ rule: 'start-and-day', field: 'started_at' });
  }
  if (!isSumOfStretches(event)) {
    found.push({ rule: 'stretches', field: 'active_seconds' });
  }
  return found;
}

/** The first breach by the order of the rules and, within a rule, by that of the fields. */
function firstOf(breaches: readonly Breach[]): Breach | undefined {
  const place = ({ rule, field }: Breach): number =>
    RULES.indexOf(rule) * KEYS_IN_ORDER.length + KEYS_IN_ORDER.indexOf(field);
  return breaches.toSorted((one, other) => place(one) - place(other))[0];
}

/** Hold an event whose fields are all there, and whose `id` is its file's name, to the other rules. */
async function checkValues(
  event: EventFields,
  path: string,
  { context, terms, shapes, ruleQueries }: EventOntology,
): Promise<Result<EventRefusal | undefined, CouldNotRunError>> {
  const graph = await toGraph(event, path, context);
  if (!graph.ok) {
    return graph;
  }
  const data = [...terms, ...graph.value];
  const found = await check({ data, shapes, ruleQueries, values: {} });
  if (!found.ok) {
    return couldNotCheck(path, `the rules could not be run (${found.error.name})`);
  }
  const breaches = [...breachesOutsideTheGraph(event, posix.dirname(path))];
  for (const finding of found.value) {
    const breach = toBreach(finding);
    if (breach === undefined) {
      return couldNotCheck(
        path,
        `${finding.rule} is not written as a rule of an event has to be, by its name or its message`,
      );
    }
    breaches.push(breach);
  }
  return ok(firstOf(breaches));
}

/**
 * Say whether a file holds an event.
 *
 * @param file - Its path is `<yyyy-mm-dd>/<id>.json`, from the folder of all
 *   events, since the rules look at both parts of it.
 * @returns Nothing for an event that breaks no rule, and otherwise the first
 *   rule that it breaks. An error is a fault of the program or of the rules.
 */
export async function checkEvent(
  { path, text }: TextFile,
  ontology: EventOntology,
): Promise<Result<EventRefusal | undefined, CouldNotRunError>> {
  const read = readEvent(text);
  if (!read.ok) {
    return ok(read.error);
  }
  const { id } = read.value;
  return posix.basename(path) === `${String(id)}.json` && isPlain(id)
    ? checkValues(read.value, path, ontology)
    : ok({ rule: 'event-id', field: 'id' });
}

/**
 * One line that says why a file holds no event: the file, the rule, and the
 * field at fault. An unknown key stands in quotes, since it can be any text.
 */
export function refusalLine(file: string, { rule, field }: EventRefusal): string {
  if (field === undefined) {
    return onOneLine(`${file}: ${rule}: it holds no JSON object`);
  }
  return onOneLine(`${file}: ${rule}: ${rule === 'unknown-key' ? JSON.stringify(field) : field}`);
}
