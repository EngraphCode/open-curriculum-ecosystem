/**
 * The two ways of the `plans` command that write: versions into the plans, and that of the ontology.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import type { Result } from '@oaknational/result';

import { couldNotRun, type CommandResult } from './command-result.js';
import type { PlanWriter, ReadError, TextFile } from './file-system.js';
import { inOrder } from './in-order.js';
import { ONTOLOGY_FOLDER, readOntologyFiles } from './read-ontology.js';
import { readRoots, type Root } from './read-roots.js';
import { ontologyMark } from './rule-facts.js';
import { stamp } from './stamp.js';
import { versionOf, type Mint } from './uuid-v7.js';
import { VERSION_BASE } from './vocabulary.js';

const said = (output: readonly string[]): CommandResult => ({ exitCode: 0, output, errors: [] });

/** Write an id for each `id: new`, and a new version into each plan whose text has changed. */
export async function stampPlans(
  roots: readonly Root[],
  fileSystem: PlanWriter,
  mint: Mint,
): Promise<CommandResult> {
  const read = await readRoots(roots, fileSystem);
  if (!read.ok) {
    return couldNotRun(read.error);
  }
  const folders = new Map(roots.map(({ repository, folder }) => [repository, folder]));
  const written: string[] = [];
  for (const { repository, path: file, text } of read.value.plans) {
    const stamped = stamp(text, mint);
    if (stamped !== text) {
      await fileSystem.writeFile(path.join(folders.get(repository) ?? '', file), stamped);
      written.push(`${repository}/${file}`);
    }
  }
  return said([
    `Stamped ${String(written.length)} of ${String(read.value.plans.length)} plans`,
    ...written.toSorted(inOrder).map((file) => `- ${file}`),
  ]);
}

const VERSION = /(owl:versionIRI\s+<)[^>]*(>)/u;
const TERMS = 'planning.ttl';

const termsIn = (files: readonly TextFile[]): TextFile | undefined =>
  files.find((file) => file.path === TERMS);

/** Write a version of the text of the ontology's files into the file of its terms. */
export async function stampOntology(
  cwd: string,
  fileSystem: PlanWriter,
  mint: Mint,
): Promise<CommandResult> {
  const files: Result<{ versioned: readonly TextFile[] }, ReadError> = await readOntologyFiles(
    cwd,
    fileSystem,
  );
  if (!files.ok) {
    return couldNotRun(files.error);
  }
  const terms = termsIn(files.value.versioned);
  const version = `${VERSION_BASE}${versionOf(ontologyMark(files.value.versioned), mint)}`;
  if (terms === undefined || !VERSION.test(terms.text)) {
    return couldNotRun({ name: 'no-version', message: `${TERMS} has no owl:versionIRI.` });
  }
  const text = terms.text.replace(
    VERSION,
    (_all, before: string, after: string) => before + version + after,
  );
  await fileSystem.writeFile(path.join(cwd, ONTOLOGY_FOLDER, TERMS), text);
  return said([`The version of the ontology is ${version}`]);
}
