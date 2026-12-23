/**
 * Parts, one by one: a list of single changes to the plans of the base set, each
 * a case of its own.
 *
 * @packageDocumentation
 */

import type { PlanText } from '@oaknational/graph-ingest/front-matter';
import { collect, err, map, mapErr, ok, type Result } from '@oaknational/result';
import { z } from 'zod';

import { removeField, setField } from './change-field.js';
import { removeSection } from './change-section.js';
import { BreaksSchema } from './expectation.js';
import type { TextFile } from './file-system.js';
import { fileOf } from './places.js';
import type { CaseFiles } from './read-case.js';
import { readJson } from './read-json.js';
import type { PlanSet } from './read-roots.js';

const EntrySchema = z.strictObject({
  /** A plan of the base set, as `<repository>/<path>`. */
  file: z.string().min(1),
  /** A path with dots and positions from 0, or a heading as the page has it. */
  part: z.string().min(1),
  change: z.union([z.literal('remove'), z.strictObject({ set: z.json() })], {
    error: 'a change is "remove", or { "set": <value> }',
  }),
  breaks: BreaksSchema,
});
const PartsSchema = z.array(EntrySchema).min(1);

type Entry = z.output<typeof EntrySchema>;

const MARK = '---';

function changeField(yaml: string, { part, change }: Entry): Result<string, string> {
  return change === 'remove' ? removeField(yaml, part) : setField(yaml, part, change.set);
}

function changePage(page: string, { part, change }: Entry): Result<string, string> {
  return change === 'remove'
    ? removeSection(page, part)
    : err('is a heading, which can be taken out and not set');
}

/** Make the change in the front matter, or in the page after it when the part is a heading. */
function changePlan(text: string, entry: Entry): Result<string, string> {
  const lines = text.split('\n');
  const end = lines.findIndex((line, index) => index > 0 && line.trimEnd() === MARK);
  if (lines[0]?.trimEnd() !== MARK || end === -1) {
    return err('cannot be changed, since the plan has no front matter');
  }
  const open = lines[0];
  const yaml = lines.slice(1, end).join('\n');
  const rest = lines.slice(end).join('\n');
  return entry.part.startsWith('#')
    ? map(changePage(rest, entry), (page) => [open, yaml, page].join('\n'))
    : map(changeField(yaml, entry), (fields) => [open, fields, rest].join('\n'));
}

function toCase(label: string, entry: Entry, plan: PlanText): Result<CaseFiles, string> {
  const { file, part, change, breaks } = entry;
  const changed = changePlan(plan.text, entry);
  if (!changed.ok) {
    return err(`${label}: ${part} ${changed.error} (${file})`);
  }
  const what = change === 'remove' ? 'taken out' : `set to ${JSON.stringify(change.set)}`;
  return ok({
    name: `${label}: ${part} of ${file}, ${what}`,
    expectation: JSON.stringify({ rows: [], breaks }),
    repositories: [],
    plans: [{ ...plan, text: changed.value }],
  });
}

/**
 * Make a case of each entry of a list of parts: the plan of the base set that it
 * names, with one change made in its text and the rest as it was.
 *
 * An entry whose plan, field or heading is not there is an error, and the error
 * names every one. A field that is not there and is set is added.
 */
export function expandParts(file: TextFile, base: PlanSet): Result<readonly CaseFiles[], Error> {
  const entries = readJson(file.path, file.text, PartsSchema);
  if (!entries.ok) {
    return entries;
  }
  const plans = new Map(base.plans.map((plan) => [fileOf(plan), plan]));
  const made = entries.value.map((entry, index) => {
    const label = `${file.path} [${String(index)}]`;
    const plan = plans.get(entry.file);
    return plan === undefined
      ? err(`${label}: ${entry.file} is not in the base set`)
      : toCase(label, entry, plan);
  });
  const faults = made.flatMap((one) => (one.ok ? [] : [one.error]));
  return faults.length === 0
    ? mapErr(collect(made), (message) => new Error(message))
    : err(new Error(faults.join('\n')));
}
