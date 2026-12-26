/**
 * The files of one run, all in one folder: what `split` writes and what `join` reads and writes.
 *
 * @packageDocumentation
 */

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join } from 'node:path';

import { err, ok, type Result } from '@oaknational/result';
import { z } from 'zod';

import { BRIEFS } from './briefs.js';
import { findingsOf, judgementsIn, scansIn } from './journals.js';
import { joinFindings, type JoinedFinding } from './join-findings.js';
import { findingLine, findingsInPlace, intoFiles, type NamedFinding } from './reading-files.js';
import { settle } from './settle.js';
import { splitText, type Section } from './split-text.js';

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
type Manifest = z.infer<typeof manifestSchema>;

function write(folder: string, file: string, text: string): void {
  const path = join(folder, file);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
}

const number = (count: number, width: number): string => String(count).padStart(width, '0');

/** One section as the scanner reads it: where it belongs, then its text. */
function sectionFile(name: string, section: Section, place: string): string {
  const lines = section.ranges.map(({ first, last }) => `${first} to ${last}`).join(', then ');
  return `File: ${name}
Section: ${place}, lines ${lines}
Headings above it: ${section.headings.join(' > ') || 'none'}
The list that it begins in follows these words: ${section.leadIn ?? 'it begins in no list'}

=== TEXT ===
${section.text}`;
}

function nameOf(path: string): string {
  return basename(path, extname(path)).replaceAll(/\s+/g, '-');
}

/** Split each text and write the sections, the texts and the manifest into the run's folder. */
export function writeSplit(input: {
  readonly paths: readonly string[];
  readonly out: string;
  readonly size: number;
}): Result<Manifest, Error> {
  const texts = input.paths.map((path) => ({
    name: nameOf(path),
    text: readFileSync(path, 'utf8'),
  }));
  if (new Set(texts.map(({ name }) => name)).size !== texts.length) {
    return err(new Error('two of the texts have the same file name'));
  }
  const manifest: Manifest = {
    size: input.size,
    texts: texts.map((one) => one.name),
    sections: [],
  };
  for (const { name, text } of texts) {
    const sections = splitText(text, input.size);
    if (!sections.ok) {
      return err(new Error(`${name}: ${sections.error.message}`));
    }
    write(input.out, `texts/${name}.md`, text);
    for (const [i, section] of sections.value.entries()) {
      const id = `s${number(manifest.sections.length + 1, 3)}`;
      const place = `${i + 1} of ${sections.value.length}`;
      write(input.out, `sections/${id}.md`, sectionFile(name, section, place));
      manifest.sections.push({ id, text: name, set: section.set, ranges: [...section.ranges] });
    }
  }
  write(input.out, 'manifest.json', `${JSON.stringify(manifest, null, 1)}\n`);
  return ok(manifest);
}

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
  const scans = scansIn(input.journals);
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
    notScanned: pairs.filter((pair) => !scanned.has(pair)),
    findings: named.length,
    seenByTwo: named.filter((one) => one.seenBy.length === 2).length,
    altered: tally('altered'),
    missing: tally('missing'),
    files,
  };
}

const namedSchema = z.custom<readonly NamedFinding[]>(Array.isArray);

/** Put the findings back into the judges' verdicts in some journals, as one page to read. */
export function writeSettled(input: {
  readonly folder: string;
  readonly journals: readonly string[];
}): { readonly judges: number; readonly page: string } {
  const stored = readFileSync(join(input.folder, 'findings.json'), 'utf8');
  const judged = judgementsIn(input.journals);
  write(input.folder, 'settled.md', settle(namedSchema.parse(JSON.parse(stored)), judged));
  return { judges: judged.length, page: join(input.folder, 'settled.md') };
}
