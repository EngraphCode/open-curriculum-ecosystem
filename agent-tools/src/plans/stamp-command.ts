/**
 * The two ways of the `plans` command that write: versions into the plans, and that of the ontology.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import type { FrontMatterError, PlanText } from '@oaknational/graph-ingest/front-matter';
import type { Result } from '@oaknational/result';

import type { PlanningOntology } from './build-graph.js';
import { couldNotRun, type CommandResult } from './command-result.js';
import { findEveryPlan, type PlansOfRepository } from './every-plan.js';
import type { ReadError, TextFile } from './file-system.js';
import { inOrder } from './in-order.js';
import { foldersNotRead } from './plan-lists.js';
import { fileOf } from './places.js';
import { printLists } from './print-lists.js';
import { onOneLine, section } from './print.js';
import type { Sources } from './read-lists.js';
import { ONTOLOGY_FOLDER, readOntologyFiles } from './read-ontology.js';
import { planIn, type Root } from './read-roots.js';
import { stamp } from './stamp.js';
import { stampedVersion } from './stamp-ontology.js';
import type { Mint } from './uuid-v7.js';
import { writeOne, type PlanWriter, type WriteError } from './write-file.js';

const said = (output: readonly string[]): CommandResult => ({ exitCode: 0, output, errors: [] });

/** What the plans are read and written with. */
export interface Stamping extends Sources {
  readonly fileSystem: PlanWriter;
  readonly mint: Mint;
  readonly ontology: PlanningOntology;
}

/** A file that was not stamped, with a line for each cause. */
const notStamped = (
  plan: PlanText,
  faults: readonly (FrontMatterError | WriteError)[],
): { readonly file: string; readonly lines: readonly string[] } => ({
  file: fileOf(plan),
  lines: faults.map(({ name, message }) => onOneLine(`- ${fileOf(plan)}: ${name}: ${message}`)),
});

/** What the lists say. What is new to the main branch is for the check to say, which reads it. */
const listLines = (all: readonly Pick<PlansOfRepository, 'lists'>[]): readonly string[] =>
  printLists(
    all.map(({ lists }) => ({
      ...lists,
      onMain: new Set(foldersNotRead(lists.lists)),
      leftOnMain: new Map(),
    })),
  );

/**
 * Write an id for each `id: new`, and a new version into each plan whose text has changed, wherever
 * the plan lies. A plan that cannot be read or written is named with why, the others are stamped,
 * and the run ends as a failure.
 */
export async function stampPlans(
  roots: readonly Root[],
  stamping: Stamping,
): Promise<CommandResult> {
  const { fileSystem, mint, ontology } = stamping;
  const all = await findEveryPlan(roots, stamping);
  if (!all.ok) {
    return couldNotRun(all.error);
  }
  const found = all.value.flatMap(({ repository, checkout, plans }) =>
    plans.map((file) => ({
      file: path.join(checkout.top, file.path),
      plan: planIn(repository, checkout, file),
    })),
  );
  const written: string[] = [];
  const left: ReturnType<typeof notStamped>[] = [];
  let isClosed = false;
  for (const { file, plan } of found) {
    const stamped = await stamp(plan, mint, ontology);
    if (!stamped.ok) {
      left.push(notStamped(plan, stamped.error));
    } else if (stamped.value !== plan.text) {
      const put = await writeOne(fileSystem, file, stamped.value);
      if (put.ok) {
        written.push(fileOf(plan));
      } else {
        isClosed = true;
        left.push(notStamped(plan, [put.error]));
      }
    }
  }
  const causes = left.toSorted((a, b) => inOrder(a.file, b.file)).flatMap((one) => one.lines);
  const output = [
    ...listLines(all.value),
    `Stamped ${String(written.length)} of ${String(found.length)} plans`,
    ...written.toSorted(inOrder).map((file) => onOneLine(`- ${file}`)),
  ];
  return left.length === 0
    ? said(output)
    : {
        // A plan is at fault with 1, and not where the disk is.
        exitCode: isClosed ? 2 : 1,
        output: [...output, '', ...section('Not stamped', causes, String(left.length))],
        errors: [],
      };
}

/**
 * Write a version of the text of the ontology's files into the file that holds it.
 *
 * @param versionBase - as {@link stampedVersion} takes it
 */
export async function stampOntology(
  cwd: string,
  fileSystem: PlanWriter,
  mint: Mint,
  versionBase?: string,
): Promise<CommandResult> {
  const files: Result<{ versioned: readonly TextFile[] }, ReadError> = await readOntologyFiles(
    cwd,
    fileSystem,
  );
  if (!files.ok) {
    return couldNotRun(files.error);
  }
  const stamped = stampedVersion(files.value.versioned, mint, versionBase);
  if (!stamped.ok) {
    return couldNotRun({ name: 'no-version', message: stamped.error });
  }
  const { path: file, text, version } = stamped.value;
  const place = path.join(cwd, ONTOLOGY_FOLDER, file);
  const put = await writeOne(fileSystem, place, text);
  return put.ok
    ? said([`The version of the ontology is ${version}`])
    : couldNotRun({ ...put.error, message: `${place}: ${put.error.message}` });
}
