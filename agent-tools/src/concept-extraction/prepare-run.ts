/**
 * Prepares a run: splits its texts and writes the sections into the run's folder.
 *
 * @packageDocumentation
 */

import { readFileSync } from 'node:fs';

import { flatMap, map, ok, type Result } from '@oaknational/result';

import { number, TEXT_MARK, write, type Manifest } from './run-folder.js';
import { decodeText, nameOf, refuseSameNames } from './source-texts.js';
import { splitText, type Section } from './split-text.js';

/** One section as the scanner reads it: where it belongs, then its text. */
function sectionFile(name: string, section: Section, place: string): string {
  const lines = section.ranges.map(({ first, last }) => `${first} to ${last}`).join(', then ');
  return `File: ${name}
Section: ${place}, lines ${lines}
Headings above it: ${section.headings.join(' > ') || 'none'}
The list that it begins in follows these words: ${section.leadIn ?? 'it begins in no list'}
${TEXT_MARK}${section.text}`;
}

/** Write the sections of one text, and enter them in the manifest. */
function writeSections(
  out: string,
  manifest: Manifest,
  name: string,
  sections: readonly Section[],
): void {
  for (const [i, section] of sections.entries()) {
    const id = `s${number(manifest.sections.length + 1, 3)}`;
    write(out, `sections/${id}.md`, sectionFile(name, section, `${i + 1} of ${sections.length}`));
    manifest.sections.push({ id, text: name, set: section.set, ranges: [...section.ranges] });
  }
}

/** What a split came to. */
interface SplitTotals {
  readonly sections: number;
  /** The lines of front matter that were left out of each text that has any. */
  readonly frontMatter: readonly string[];
  /** The texts that could not be read or cut, with the reason. They are in no section. */
  readonly refused: readonly string[];
}

/** Take one text into the run, or enter it in the manifest as refused. Gives its first line used. */
function takeIn(out: string, manifest: Manifest, path: string): number {
  const name = nameOf(path);
  const cut = flatMap(decodeText(readFileSync(path)), (text) =>
    map(splitText(text, manifest.size), (sections) => ({ text, sections })),
  );
  if (!cut.ok) {
    manifest.refused.push(`${name}: ${cut.error.message}`);
    return 1;
  }
  const { text, sections } = cut.value;
  write(out, `texts/${name}.md`, text);
  manifest.texts.push(name);
  writeSections(out, manifest, name, sections);
  return sections[0]?.ranges[0]?.first ?? 1;
}

/** Split each text and write the sections, the texts and the manifest into the run's folder. */
export function writeSplit(input: {
  readonly paths: readonly string[];
  readonly out: string;
  readonly size: number;
}): Result<SplitTotals, Error> {
  const names = refuseSameNames(input.paths);
  if (!names.ok) {
    return names;
  }
  const manifest: Manifest = { size: input.size, texts: [], refused: [], sections: [] };
  const frontMatter = input.paths.flatMap((path) => {
    const first = takeIn(input.out, manifest, path);
    return first > 1 ? [`${nameOf(path)}: lines 1 to ${first - 1}`] : [];
  });
  write(input.out, 'manifest.json', `${JSON.stringify(manifest, null, 1)}\n`);
  return ok({ sections: manifest.sections.length, frontMatter, refused: manifest.refused });
}
