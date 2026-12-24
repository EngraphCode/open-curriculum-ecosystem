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

/** Each row that a case cites and no list has, with the first case that cites it. */
function rowsOnNoList(
  listed: ProofList['rows'],
  results: readonly CaseResult[],
): readonly string[] {
  const citing = new Map<number, string>();
  for (const { name, rows } of results) {
    for (const row of rows.filter((one) => !listed.has(one) && !citing.has(one))) {
      citing.set(row, name);
    }
  }
  return [...citing].map(
    ([row, name]) => `the row ${String(row)} is on no list, and the case "${name}" cites it`,
  );
}

/**
 * Hold a run of every case to what must be proved. Each sentence is a row with no
 * case, a rule that nothing breaks, a rule that is broken and is on no list or
 * has another severity there, with the first case that breaks it, or a row that is
 * on no list, with the first case that cites it.
 *
 * @param ruleNames - Every rule of the ontology. One that is on no list and that no
 *   case breaks would otherwise be seen by nobody.
 */
export function judgeList(
  { rows, rules }: ProofList,
  results: readonly CaseResult[],
  ruleNames: readonly string[],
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
    ...ruleNames
      .filter((rule) => !rules.has(rule) && !names.has(rule))
      .map((rule) => `the rule ${rule} is on no list, and no case breaks it`),
    ...rowsOnNoList(rows, results),
  ];
}
