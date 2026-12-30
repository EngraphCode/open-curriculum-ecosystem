/**
 * The two ways of the `plans` command that write: versions into the plans, and that of the ontology.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import type { PlanOrigin, PlanText } from '@oaknational/graph-ingest/front-matter';
import { err, ok, type Result } from '@oaknational/result';

import type { PlanningOntology } from './build-graph.js';
import { couldNotRun, type CommandResult } from './command-result.js';
import { findEveryPlan, type PlansOfRepository } from './every-plan.js';
import { readOne, type ReadError, type TextFile } from './file-system.js';
import { stampGoals } from './goals/stamp-goals.js';
import { inOrder } from './in-order.js';
import { foldersNotRead } from './plan-lists.js';
import { fileOf } from './places.js';
import { printLists } from './print-lists.js';
import { onOneLine, section } from './print.js';
import type { Sources } from './read-lists.js';
import { ONTOLOGY_FOLDER, readOntologyFiles } from './read-ontology.js';
import { planIn, type Root } from './read-roots.js';
import { stamp } from './stamp.js';
import type { Fault } from './stamp-edit.js';
import { stampedVersion } from './stamp-ontology.js';
import { stampTurtle } from './stamp-turtle.js';
import type { Mint } from './uuid-v7.js';
import { isTurtle } from './turtle-page.js';
import { writeOne, type PlanWriter } from './write-file.js';

const said = (output: readonly string[]): CommandResult => ({ exitCode: 0, output, errors: [] });

/** What the plans are read and written with. */
export interface Stamping extends Sources {
  readonly fileSystem: PlanWriter;
  readonly mint: Mint;
  readonly ontology: PlanningOntology;
}

/** The faults that are the disk's, and not the plan's. */
const OF_THE_DISK: ReadonlySet<string> = new Set(['unwritable', 'unreadable', 'missing-file']);

/** A file that was not stamped, with a line for each cause. */
const notStamped = (
  plan: PlanOrigin,
  faults: readonly Fault[],
): {
  readonly file: string;
  readonly lines: readonly string[];
  /** Whether the disk did not give it or take it. */
  readonly isClosed: boolean;
} => ({
  file: fileOf(plan),
  isClosed: faults.some(({ name }) => OF_THE_DISK.has(name)),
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

/** A plan that was found, and where its file is. What is judged of one in Turtle is its page. */
interface Found {
  readonly top: string;
  readonly plan: PlanText;
}

/** Stamp the file of one plan, and say whether it had to be written. */
async function stampFile(
  { top, plan }: Found,
  { fileSystem, mint, ontology }: Stamping,
): Promise<Result<boolean, readonly Fault[]>> {
  const held = isTurtle(plan.path) ? await readOne(fileSystem, top, plan.path) : ok(plan);
  if (!held.ok) {
    return err([held.error]);
  }
  const { text } = held.value;
  const stamped = isTurtle(plan.path)
    ? await stampTurtle({ ...plan, text }, mint, ontology)
    : await stamp(plan, mint, ontology);
  if (!stamped.ok || stamped.value === text) {
    return stamped.ok ? ok(false) : stamped;
  }
  const put = await writeOne(fileSystem, path.join(top, plan.path), stamped.value);
  return put.ok ? ok(true) : err([put.error]);
}

/** Write the mark of each signature that waits for one into the files of goals. With no such file there is no line. */
async function stampFilesOfGoals(
  all: readonly Pick<PlansOfRepository, 'checkout' | 'goals'>[],
  fileSystem: PlanWriter,
): Promise<{
  readonly lines: readonly string[];
  readonly left: readonly ReturnType<typeof notStamped>[];
}> {
  const written: string[] = [];
  const left: ReturnType<typeof notStamped>[] = [];
  const found = all.flatMap(({ checkout: { top }, goals }) => goals.map((file) => ({ top, file })));
  for (const { top, file } of found) {
    const stamped = stampGoals(file.text);
    if (!stamped.ok) {
      left.push(notStamped(file, [{ name: 'bad-goals', message: stamped.error }]));
      continue;
    }
    if (stamped.value === file.text) {
      continue;
    }
    const put = await writeOne(fileSystem, path.join(top, file.path), stamped.value);
    if (put.ok) {
      written.push(onOneLine(`- ${fileOf(file)}`));
    } else {
      left.push(notStamped(file, [put.error]));
    }
  }
  const lines =
    found.length === 0
      ? []
      : [
          `Stamped ${String(written.length)} of ${String(found.length)} files of goals`,
          ...written.toSorted(inOrder),
        ];
  return { lines, left };
}

/**
 * Write an id for each `id: new` of a page, and a new version into each plan whose text has changed,
 * wherever the plan lies. A plan that cannot be read or written is named with why, the others are stamped,
 * and the run ends as a failure.
 */
export async function stampPlans(
  roots: readonly Root[],
  stamping: Stamping,
): Promise<CommandResult> {
  const all = await findEveryPlan(roots, stamping);
  if (!all.ok) {
    return couldNotRun(all.error);
  }
  const found = all.value.flatMap(({ repository, checkout, plans }) =>
    plans.map((file) => ({ top: checkout.top, plan: planIn(repository, checkout, file) })),
  );
  const written: string[] = [];
  const left = all.value.flatMap(({ repository, unread }) =>
    unread.map(({ path: file, error }) => notStamped({ repository, path: file }, [error])),
  );
  const count = found.length + left.length;
  for (const one of found) {
    const isWritten = await stampFile(one, stamping);
    if (!isWritten.ok) {
      left.push(notStamped(one.plan, isWritten.error));
    } else if (isWritten.value) {
      written.push(fileOf(one.plan));
    }
  }
  const goals = await stampFilesOfGoals(all.value, stamping.fileSystem);
  left.push(...goals.left);
  const causes = left.toSorted((a, b) => inOrder(a.file, b.file)).flatMap((one) => one.lines);
  const output = [
    ...listLines(all.value),
    `Stamped ${String(written.length)} of ${String(count)} plans`,
    ...written.toSorted(inOrder).map((file) => onOneLine(`- ${file}`)),
    ...goals.lines,
  ];
  return left.length === 0
    ? said(output)
    : {
        // A plan is at fault with 1, and not where the disk is.
        exitCode: left.some(({ isClosed }) => isClosed) ? 2 : 1,
        output: [...output, '', ...section('Not stamped', causes, String(left.length))],
        errors: [],
      };
}

/** Write a version of the text of the ontology's files into the file that holds it. */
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
  const stamped = stampedVersion(files.value.versioned, mint);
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
