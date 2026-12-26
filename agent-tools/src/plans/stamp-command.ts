/**
 * The two ways of the `plans` command that write: versions into the plans, and that of the ontology.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import type { FrontMatterError, PlanText } from '@oaknational/graph-ingest/front-matter';
import { ok, type Result } from '@oaknational/result';

import type { PlanningOntology } from './build-graph.js';
import { couldNotRun, type CommandResult, type CouldNotRunError } from './command-result.js';
import type { PlanWriter, ReadError, TextFile } from './file-system.js';
import { inOrder } from './in-order.js';
import { foldersNotRead } from './plan-lists.js';
import { fileOf } from './places.js';
import { printLists } from './print-lists.js';
import { onOneLine, section } from './print.js';
import { checkoutOf, readCheckout, type Sources } from './read-lists.js';
import { ONTOLOGY_FOLDER, readOntologyFiles } from './read-ontology.js';
import { fromPlans, readRoots, type Root } from './read-roots.js';
import { stamp } from './stamp.js';
import { stampedVersion } from './stamp-ontology.js';
import type { Mint } from './uuid-v7.js';

const said = (output: readonly string[]): CommandResult => ({ exitCode: 0, output, errors: [] });

/** What the plans are read and written with. */
export interface Stamping extends Sources {
  readonly fileSystem: PlanWriter;
  readonly mint: Mint;
  readonly ontology: PlanningOntology;
}

/** The plans of a repository that lie outside its folder of plans, and what is said of where they were looked for. */
interface Elsewhere {
  readonly plans: readonly PlanText[];
  readonly lines: readonly string[];
}

/** Find the plans of a root that lie outside its folder. Without a checkout there is nowhere to look. */
async function findElsewhere(
  root: Root,
  inFolder: readonly PlanText[],
  sources: Sources,
): Promise<Result<Elsewhere, CouldNotRunError>> {
  const { repository } = root;
  const checkout = checkoutOf(root, sources);
  if (!checkout.ok) {
    const line = `${repository}: only the plans in its folder were looked for, since it is in no checkout of git.`;
    return ok({ plans: [], lines: [onOneLine(line)] });
  }
  const ofFolder = inFolder.map((plan) => ({
    path: path.posix.join(checkout.value.plansFolder, plan.path),
    text: plan.text,
  }));
  const found = await readCheckout(root, checkout.value, ofFolder, sources);
  if (!found.ok) {
    return found;
  }
  const { lists, elsewhere } = found.value;
  return ok({
    plans: elsewhere.map((file) => ({
      repository,
      path: fromPlans(checkout.value, file.path),
      text: file.text,
    })),
    // Which entries are new to the main branch is for the check to say, which reads it.
    lines: printLists([{ ...lists, onMain: new Set(foldersNotRead(lists.lists)) }]),
  });
}

/** A plan, and the folder that its path is from. */
interface Found {
  readonly folder: string;
  readonly plan: PlanText;
}

/** Find every plan of the roots, wherever it lies in its checkout. */
async function findAll(
  roots: readonly Root[],
  sources: Sources,
): Promise<
  Result<{ readonly found: readonly Found[]; readonly lines: readonly string[] }, CouldNotRunError>
> {
  const read = await readRoots(roots, sources.fileSystem);
  if (!read.ok) {
    return read;
  }
  const found: Found[] = [];
  const lines: string[] = [];
  for (const root of roots) {
    const own = read.value.plans.filter(({ repository }) => repository === root.repository);
    const elsewhere = await findElsewhere(root, own, sources);
    if (!elsewhere.ok) {
      return elsewhere;
    }
    const { folder } = root;
    found.push(...[...own, ...elsewhere.value.plans].map((plan) => ({ folder, plan })));
    lines.push(...elsewhere.value.lines);
  }
  return ok({ found, lines });
}

/** A file that was not stamped, with a line for each cause. */
const notStamped = (
  plan: PlanText,
  faults: readonly FrontMatterError[],
): { readonly file: string; readonly lines: readonly string[] } => ({
  file: fileOf(plan),
  lines: faults.map(({ name, message }) => onOneLine(`- ${fileOf(plan)}: ${name}: ${message}`)),
});

/**
 * Write an id for each `id: new`, and a new version into each plan whose text has changed, wherever
 * the plan lies. A plan that cannot be read is named with its faults, and the run ends as a failure.
 */
export async function stampPlans(
  roots: readonly Root[],
  stamping: Stamping,
): Promise<CommandResult> {
  const { fileSystem, mint, ontology } = stamping;
  const all = await findAll(roots, stamping);
  if (!all.ok) {
    return couldNotRun(all.error);
  }
  const { found, lines } = all.value;
  const written: string[] = [];
  const left: ReturnType<typeof notStamped>[] = [];
  for (const { folder, plan } of found) {
    const stamped = await stamp(plan, mint, ontology);
    if (!stamped.ok) {
      left.push(notStamped(plan, stamped.error));
    } else if (stamped.value !== plan.text) {
      await fileSystem.writeFile(path.join(folder, plan.path), stamped.value);
      written.push(fileOf(plan));
    }
  }
  const causes = left.toSorted((a, b) => inOrder(a.file, b.file)).flatMap((one) => one.lines);
  const output = [
    ...lines,
    `Stamped ${String(written.length)} of ${String(found.length)} plans`,
    ...written.toSorted(inOrder).map((file) => onOneLine(`- ${file}`)),
  ];
  return left.length === 0
    ? said(output)
    : {
        exitCode: 1,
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
  await fileSystem.writeFile(path.join(cwd, ONTOLOGY_FOLDER, file), text);
  return said([`The version of the ontology is ${version}`]);
}
