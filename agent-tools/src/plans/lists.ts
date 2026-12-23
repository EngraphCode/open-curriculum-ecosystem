/**
 * The lists of what must be proved: the rows that need a case, and the rules that
 * a case has to break. A run of every case is held to them.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';
import { typeSafeEntries } from '@oaknational/type-helpers';
import { z } from 'zod';

import { SeveritySchema } from './expectation.js';
import type { TextFile } from './file-system.js';
import { readJson } from './read-json.js';
import type { BrokenRule, CaseResult } from './run-cases.js';

const ListSchema = z.strictObject({
  rows: z.array(z.int().positive()),
  rules: z.record(z.string().min(1), SeveritySchema),
});

/** What must be proved, from every list that is there. */
export interface ProofList {
  readonly rows: ReadonlySet<number>;
  /** Each rule by its name, with the severity that it has to have. */
  readonly rules: ReadonlyMap<string, BrokenRule['severity']>;
}

/** Read the lists as one. A rule may be on two of them, with one severity. */
export function readLists(files: readonly TextFile[]): Result<ProofList, Error> {
  const rows = new Set<number>();
  const rules = new Map<string, BrokenRule['severity']>();
  for (const { path, text } of files) {
    const list = readJson(path, text, ListSchema);
    if (!list.ok) {
      return list;
    }
    const entries = typeSafeEntries(list.value.rules);
    const other = entries.find(([rule, severity]) => (rules.get(rule) ?? severity) !== severity);
    if (other !== undefined) {
      const [rule, severity] = other;
      return err(
        new Error(`${path} gives ${rule} the severity ${severity}, and a list before it another`),
      );
    }
    list.value.rows.forEach((row) => rows.add(row));
    entries.forEach(([rule, severity]) => rules.set(rule, severity));
  }
  return ok({ rows, rules });
}

/** What is wrong with a rule that a case broke, or nothing. */
function judgeRule(
  { rule, severity }: BrokenRule,
  name: string,
  rules: ProofList['rules'],
): readonly string[] {
  const listed = rules.get(rule);
  if (listed === undefined) {
    return [`the rule ${rule} is on no list, and the case "${name}" breaks it`];
  }
  return listed === severity
    ? []
    : [
        `the rule ${rule} is on the list with the severity ${listed}, and the case "${name}" breaks it with the severity ${severity}`,
      ];
}

/**
 * Hold a run of every case to what must be proved. Each sentence is a row with no
 * case, a rule that nothing breaks, or a rule that is broken and is on no list or
 * has another severity there, with the first case that breaks it.
 */
export function judgeList(
  { rows, rules }: ProofList,
  results: readonly CaseResult[],
): readonly string[] {
  const proved = new Set(results.flatMap((result) => result.rows));
  const broken = new Map<string, readonly string[]>();
  const names = new Set<string>();
  for (const { name, found } of results) {
    for (const one of found) {
      const key = `${one.rule} ${one.severity}`;
      names.add(one.rule);
      broken.set(key, broken.get(key) ?? judgeRule(one, name, rules));
    }
  }
  return [
    ...[...rows].filter((row) => !proved.has(row)).map((row) => `row ${String(row)} has no case`),
    ...[...rules.keys()]
      .filter((rule) => !names.has(rule))
      .map((rule) => `no case breaks the rule ${rule}`),
    ...[...broken.values()].flat(),
  ];
}
