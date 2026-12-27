/**
 * The files of one run, all in one folder: what is written after the scan and after the judges.
 *
 * @packageDocumentation
 */

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { err, ok, type Result } from '@oaknational/result';
import { z } from 'zod';

import { BRIEFS } from './briefs.js';
import { coverageOf, type Coverage } from './coverage.js';
import {
  comparedIn,
  findingsOf,
  judgementsIn,
  readingsIn,
  readJournals,
  scansIn,
  type Compared,
  type Journals,
} from './journals.js';
import { joinFindings, type JoinedFinding } from './join-findings.js';
import { markOf, resultsOfOtherJoins } from './join-mark.js';
import { findingLine, findingsInPlace, intoFiles, type NamedFinding } from './reading-files.js';
import { settle } from './settle.js';

const manifestSchema = z.object({
  size: z.number(),
  texts: z.array(z.string()),
  /** The texts that could not be read or cut, with the reason. They are in no section. */
  refused: z.array(z.string()),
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

/** What stands above the text in the file of a section. */
export const TEXT_MARK = '\n=== TEXT ===\n';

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
interface JoinTotals extends Omit<Coverage<never>, 'counted'> {
  /** The mark of this join, which the later workflows are given and give back. */
  readonly join: string;
  readonly scans: number;
  /** Lines of the journals that were cut off, and so skipped. */
  readonly brokenLines: number;
  readonly findings: number;
  readonly seenByTwo: number;
  readonly altered: number;
  readonly missing: number;
  /** How many files the findings were shared out over for the readers. */
  readonly files: number;
}

const handedSchema = z.object({ join: z.string(), files: z.array(z.string()) });
/** What a join hands to the readers: its mark, and the names of their files. */
type Handed = z.infer<typeof handedSchema>;

/** Write the findings out: by text, in files for the readers, and all in one. */
function writeReading(
  folder: string,
  texts: readonly { readonly name: string; readonly text: string }[],
  named: readonly NamedFinding[],
  readSize: number,
): Handed {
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
  const handed = { join: markOf(files), files: files.map((_, i) => `r${number(i + 1, 3)}`) };
  write(folder, 'handed-out.json', `${JSON.stringify(handed)}\n`);
  return handed;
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
  const { counted, ...coverage } = coverageOf({
    pairs: manifest.sections.flatMap(({ id }) => BRIEFS.map(({ kind }) => `${id} ${kind}`)),
    sections: manifest.sections.map(({ id }) => {
      const file = read(`sections/${id}.md`);
      return { id, body: file.slice(file.indexOf(TEXT_MARK) + TEXT_MARK.length) };
    }),
    scans: scansIn(results),
  });
  const texts = manifest.texts.map((name) => ({ name, text: read(`texts/${name}.md`) }));
  const named = nameFindings(
    texts.map(({ name, text }) => {
      const sections = manifest.sections.filter((section) => section.text === name);
      const own = new Set(sections.map(({ id }) => id));
      const findings = counted.flatMap((scan, i) =>
        own.has(scan.section) ? findingsOf(scan, i) : [],
      );
      return { name, findings: joinFindings({ text, sections, findings }) };
    }),
  );
  const handed = writeReading(input.folder, texts, named, input.readSize);
  const tally = (state: string): number => named.filter((one) => one.quotation === state).length;
  return {
    join: handed.join,
    scans: counted.length,
    brokenLines,
    ...coverage,
    findings: named.length,
    seenByTwo: named.filter((one) => one.seenBy.length === 2).length,
    altered: tally('altered'),
    missing: tally('missing'),
    files: handed.files.length,
  };
}

const namedSchema = z.custom<readonly NamedFinding[]>(Array.isArray);

function storedFindings(folder: string): readonly NamedFinding[] {
  return namedSchema.parse(JSON.parse(readFileSync(join(folder, 'findings.json'), 'utf8')));
}

/** The results in some journals, where they are all on the findings of the last join. */
function openLater(input: {
  readonly folder: string;
  readonly journals: readonly string[];
}): Result<Journals & Handed, Error> {
  const file = readFileSync(join(input.folder, 'handed-out.json'), 'utf8');
  const handed = handedSchema.parse(JSON.parse(file));
  const journals = openJournals(input.journals);
  const others = resultsOfOtherJoins(journals.results, handed.join);
  return others.length === 0
    ? ok({ ...journals, ...handed })
    : err(
        new Error(
          `these journals hold results on the findings of another join (${others.join(', ')}), whose ids now stand for other findings. The last join is ${handed.join}: start the workflow again on it`,
        ),
      );
}

/** Put the findings back into the judges' verdicts in some journals, as one page to read. */
export function writeSettled(input: {
  readonly folder: string;
  readonly journals: readonly string[];
}): Result<
  { readonly judges: number; readonly brokenLines: number; readonly page: string },
  Error
> {
  const opened = openLater(input);
  if (!opened.ok) {
    return opened;
  }
  const { results, brokenLines, files } = opened.value;
  const judged = judgementsIn(results);
  const manifest = readFileSync(join(input.folder, 'manifest.json'), 'utf8');
  const page = settle({
    findings: storedFindings(input.folder),
    files,
    refused: manifestSchema.parse(JSON.parse(manifest)).refused,
    read: readingsIn(results),
    judged,
  });
  write(input.folder, 'settled.md', page);
  return ok({ judges: judged.length, brokenLines, page: join(input.folder, 'settled.md') });
}

/** Hold what the comparers in some journals came back with against the last join. */
export function checkCompared(input: {
  readonly folder: string;
  readonly journals: readonly string[];
}): Result<Compared & { readonly brokenLines: number }, Error> {
  const opened = openLater(input);
  if (!opened.ok) {
    return opened;
  }
  const { results, brokenLines, files } = opened.value;
  const ids = storedFindings(input.folder).map(({ id }) => id);
  return ok({ brokenLines, ...comparedIn(results, { ids, files }) });
}
