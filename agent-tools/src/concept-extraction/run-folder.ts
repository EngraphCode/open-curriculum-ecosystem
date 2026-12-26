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
import { joinFindings, type ScannedFinding } from './join-findings.js';
import { findingLine, findingsInPlace, intoFiles, type NamedFinding } from './reading-files.js';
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

/** One line of a workflow's journal that holds the result of a scan. */
const scanLineSchema = z.object({
  type: z.literal('result'),
  result: z.object({
    section: z.string(),
    kind: z.string(),
    findings: z.array(
      z.object({
        finding: z.string(),
        limit: z.string(),
        lead_in: z.string(),
        quotes: z.array(z.string()),
        steps: z.array(z.string()).optional(),
        changed_later: z.string().optional(),
      }),
    ),
  }),
});
type Scan = z.infer<typeof scanLineSchema>['result'];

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

/** The scans in some journals; where a pair was scanned twice, the last one counts. */
function scansIn(journals: readonly string[]): readonly Scan[] {
  const scans = new Map<string, Scan>();
  for (const line of journals.flatMap((path) => readFileSync(path, 'utf8').split('\n'))) {
    const parsed = line === '' ? null : scanLineSchema.safeParse(JSON.parse(line));
    if (parsed?.success === true) {
      const { result } = parsed.data;
      scans.set(`${result.section} ${result.kind}`, result);
    }
  }
  return [...scans.values()];
}

function findingsOf(scans: readonly Scan[], sections: ReadonlySet<string>): ScannedFinding[] {
  return scans
    .filter(({ section }) => sections.has(section))
    .flatMap(({ section, kind, findings }) =>
      findings.map(({ lead_in: leadIn, changed_later: changedLater, steps, ...rest }) => ({
        section,
        kind,
        leadIn,
        ...rest,
        ...(steps === undefined ? {} : { steps }),
        ...(changedLater === undefined ? {} : { changedLater }),
      })),
    );
}

/** Give each finding its id: the letter of its kind and a number. */
function nameFindings(joined: readonly Omit<NamedFinding, 'id'>[]): readonly NamedFinding[] {
  const counts = new Map<string, number>();
  return joined.map((one) => {
    const count = (counts.get(one.kind) ?? 0) + 1;
    counts.set(one.kind, count);
    const letter = BRIEFS.find(({ kind }) => kind === one.kind)?.letter ?? '?';
    return { ...one, id: `${letter}${number(count, 4)}` };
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
  readonly place: number;
  readonly kind: number;
}

/** Write the findings out: by text, in files for the readers, and all in one. */
function writeReading(
  folder: string,
  texts: readonly { readonly name: string; readonly text: string }[],
  named: readonly NamedFinding[],
  readSize: number,
): Pick<JoinTotals, 'place' | 'kind'> {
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
  const files = { place: intoFiles(places.flat(), readSize), kind: intoFiles(lines, readSize) };
  for (const sort of ['place', 'kind'] as const) {
    for (const [i, text] of files[sort].entries()) {
      write(folder, `read/${sort}-${number(i + 1, 3)}.md`, text);
    }
  }
  return { place: files.place.length, kind: files.kind.length };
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
    texts.flatMap(({ name, text }) => {
      const sections = manifest.sections.filter((section) => section.text === name);
      const findings = findingsOf(scans, new Set(sections.map(({ id }) => id)));
      return joinFindings({ text, sections, findings }).map((one) => ({ ...one, text: name }));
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
    ...files,
  };
}
