/**
 * The files of one run, all in one folder: what is written after the scan and after the judges.
 *
 * @packageDocumentation
 */

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { z } from 'zod';

import { BRIEFS } from './briefs.js';
import {
  comparedIdsIn,
  findingsOf,
  judgementsIn,
  readingsIn,
  readJournals,
  scansIn,
  type Journals,
} from './journals.js';
import { joinFindings, type JoinedFinding } from './join-findings.js';
import { findingLine, findingsInPlace, intoFiles, type NamedFinding } from './reading-files.js';
import { settle } from './settle.js';

const manifestSchema = z.object({
  size: z.number(),
  texts: z.array(z.string()),
  sections: z.array(
    z.object({
      id: z.string(),
      text: z.string(),
      set: z.union([z.literal(1), z.literal(2)]),
      ranges: z.array(z.object({ first: z.number(), last: z.number() })),
    }),
  ),
});
export type Manifest = z.infer<typeof manifestSchema>;

export function write(folder: string, file: string, text: string): void {
  const path = join(folder, file);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
}

const openJournals = (paths: readonly string[]): Journals =>
  readJournals(paths.map((path) => readFileSync(path, 'utf8')));

export const number = (count: number, width: number): string => String(count).padStart(width, '0');

/** Give each finding of the run its id: the letter of its kind and a number. */
function nameFindings(
  joined: readonly { readonly name: string; readonly findings: readonly JoinedFinding[] }[],
): readonly NamedFinding[] {
  const counts = new Map<string, number>();
  return joined.flatMap(({ name, findings }) => {
    const ids = findings.map(({ kind }) => {
      const count = (counts.get(kind) ?? 0) + 1;
      counts.set(kind, count);
      return `${BRIEFS.find((brief) => brief.kind === kind)?.letter ?? '?'}${number(count, 4)}`;
    });
    return findings.map(({ overlaps, ...one }, i) => ({
      ...one,
      id: ids[i] ?? '',
      text: name,
      mayMatch: overlaps.map((at) => ids[at] ?? ''),
    }));
  });
}

/** What a join came to. */
export interface JoinTotals {
  readonly scans: number;
  /** Lines of the journals that were cut off, and so skipped. */
  readonly brokenLines: number;
  readonly notScanned: readonly string[];
  readonly findings: number;
  readonly seenByTwo: number;
  readonly altered: number;
  readonly missing: number;
  /** How many files the findings were shared out over for the readers. */
  readonly files: number;
}

/** Write the findings out: by text, in files for the readers, and all in one. */
function writeReading(
  folder: string,
  texts: readonly { readonly name: string; readonly text: string }[],
  named: readonly NamedFinding[],
  readSize: number,
): number {
  const places = texts.map(({ name, text }) =>
    findingsInPlace(
      name,
      text,
      named.filter((one) => one.text === name),
    ),
  );
  for (const [i, { name }] of texts.entries()) {
    write(folder, `by-text/${name}.md`, `${(places[i] ?? []).join('\n\n')}\n`);
  }
  const lines = BRIEFS.flatMap(({ kind }) => named.filter((one) => one.kind === kind)).map(
    findingLine,
  );
  write(folder, 'findings.txt', `${lines.join('\n')}\n`);
  write(folder, 'findings.json', `${JSON.stringify(named, null, 1)}\n`);
  const files = intoFiles(places.flat(), readSize);
  for (const [i, text] of files.entries()) {
    write(folder, `read/r${number(i + 1, 3)}.md`, text);
  }
  const names = files.map((_, i) => `r${number(i + 1, 3)}`);
  write(folder, 'files.json', `${JSON.stringify(names)}\n`);
  return files.length;
}

/** Join the scans in some journals, and write the findings out for the agents that read them. */
export function writeJoin(input: {
  readonly folder: string;
  readonly journals: readonly string[];
  readonly readSize: number;
}): JoinTotals {
  const read = (file: string): string => readFileSync(join(input.folder, file), 'utf8');
  const manifest = manifestSchema.parse(JSON.parse(read('manifest.json')));
  const { results, brokenLines } = openJournals(input.journals);
  const scans = scansIn(results);
  const texts = manifest.texts.map((name) => ({ name, text: read(`texts/${name}.md`) }));
  const named = nameFindings(
    texts.map(({ name, text }) => {
      const sections = manifest.sections.filter((section) => section.text === name);
      const own = new Set(sections.map(({ id }) => id));
      const findings = scans.filter(({ section }) => own.has(section)).flatMap(findingsOf);
      return { name, findings: joinFindings({ text, sections, findings }) };
    }),
  );
  const files = writeReading(input.folder, texts, named, input.readSize);
  const scanned = new Set(scans.map(({ section, kind }) => `${section} ${kind}`));
  const pairs = manifest.sections.flatMap(({ id }) => BRIEFS.map(({ kind }) => `${id} ${kind}`));
  const tally = (state: string): number => named.filter((one) => one.quotation === state).length;
  return {
    scans: scans.length,
    brokenLines,
    notScanned: pairs.filter((pair) => !scanned.has(pair)),
    findings: named.length,
    seenByTwo: named.filter((one) => one.seenBy.length === 2).length,
    altered: tally('altered'),
    missing: tally('missing'),
    files,
  };
}

const namedSchema = z.custom<readonly NamedFinding[]>(Array.isArray);

function storedFindings(folder: string): readonly NamedFinding[] {
  return namedSchema.parse(JSON.parse(readFileSync(join(folder, 'findings.json'), 'utf8')));
}

/** Put the findings back into the judges' verdicts in some journals, as one page to read. */
export function writeSettled(input: {
  readonly folder: string;
  readonly journals: readonly string[];
}): { readonly judges: number; readonly brokenLines: number; readonly page: string } {
  const { results, brokenLines } = openJournals(input.journals);
  const judged = judgementsIn(results);
  const names = readFileSync(join(input.folder, 'files.json'), 'utf8');
  const page = settle({
    findings: storedFindings(input.folder),
    files: z.array(z.string()).parse(JSON.parse(names)),
    read: readingsIn(results),
    judged,
  });
  write(input.folder, 'settled.md', page);
  return { judges: judged.length, brokenLines, page: join(input.folder, 'settled.md') };
}

/** The ids that the comparers in some journals named and that no finding has. */
export function unknownIds(input: {
  readonly folder: string;
  readonly journals: readonly string[];
}): {
  readonly idsNamed: number;
  readonly brokenLines: number;
  readonly unknown: readonly string[];
} {
  const { results, brokenLines } = openJournals(input.journals);
  const known = new Set(storedFindings(input.folder).map(({ id }) => id));
  const named = [...new Set(comparedIdsIn(results))];
  return { idsNamed: named.length, brokenLines, unknown: named.filter((id) => !known.has(id)) };
}
