/**
 * Prepares a run: splits its texts and writes the sections into the run's folder.
 *
 * @packageDocumentation
 */

import { readFileSync } from 'node:fs';
import { basename, extname } from 'node:path';

import { err, ok, type Result } from '@oaknational/result';

import { number, write, type Manifest } from './run-folder.js';
import { splitText, type Section } from './split-text.js';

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
  /** The texts that could not be cut, with the reason. They are in no section. */
  readonly refused: readonly string[];
}

/** Split each text and write the sections, the texts and the manifest into the run's folder. */
export function writeSplit(input: {
  readonly paths: readonly string[];
  readonly out: string;
  readonly size: number;
}): Result<SplitTotals, Error> {
  const texts = input.paths.map((path) => ({
    name: nameOf(path),
    text: readFileSync(path, 'utf8'),
  }));
  if (new Set(texts.map(({ name }) => name)).size !== texts.length) {
    return err(new Error('two of the texts have the same file name'));
  }
  const manifest: Manifest = { size: input.size, texts: [], sections: [] };
  const frontMatter: string[] = [];
  const refused: string[] = [];
  for (const { name, text } of texts) {
    const sections = splitText(text, input.size);
    if (sections.ok) {
      write(input.out, `texts/${name}.md`, text);
      manifest.texts.push(name);
      writeSections(input.out, manifest, name, sections.value);
      const skipped = (sections.value[0]?.ranges[0]?.first ?? 1) - 1;
      frontMatter.push(...(skipped > 0 ? [`${name}: lines 1 to ${skipped}`] : []));
    } else {
      refused.push(`${name}: ${sections.error.message}`);
    }
  }
  write(input.out, 'manifest.json', `${JSON.stringify(manifest, null, 1)}\n`);
  return ok({ sections: manifest.sections.length, frontMatter, refused });
}
