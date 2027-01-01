/**
 * The way of the `plans` command that starts a plan: it copies the template of a level into a new
 * file, and says what its author has to put in.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { couldNotRun, type CommandResult } from '../command-result.js';
import { onOneLine } from '../print.js';
import { PROJECT_FOLDER, readTemplates } from '../reference/template-files.js';
import { holdsPlanOf } from '../reference/turtle-blocks.js';
import type { Mint } from '../uuid-v7.js';
import { createOne, type PlanWriter } from '../write-file.js';
import { printMissing } from './print-missing.js';
import type { AskedNew } from './read-new.js';
import { startPlan } from './start-plan.js';

/** What a plan is started with. */
interface Starting {
  /** The repository's root. */
  readonly cwd: string;
  readonly fileSystem: PlanWriter;
  readonly mint: Mint;
}

/** Write a new plan of a level, where no file is yet. */
export async function writeNewPlan(
  { level, file }: AskedNew,
  { cwd, fileSystem, mint }: Starting,
): Promise<CommandResult> {
  const folder = await readTemplates(cwd, fileSystem);
  if (!folder.ok) {
    return couldNotRun(folder.error);
  }
  const [template, ...others] = folder.value.templates.filter(({ text }) =>
    holdsPlanOf(text, level.type),
  );
  if (template === undefined || others.length > 0) {
    const count = template === undefined ? 0 : others.length + 1;
    const message = `${PROJECT_FOLDER} has ${String(count)} templates of a \`p:${level.type}\`, and a plan is started from one.`;
    return couldNotRun({ name: 'no-template', message });
  }
  const started = startPlan(template.text, level, mint);
  const made = await createOne(fileSystem, path.resolve(cwd, file), started.text);
  return made.ok
    ? { exitCode: 0, output: printMissing(started, level, file).map(onOneLine), errors: [] }
    : couldNotRun({ ...made.error, message: onOneLine(`${file}: ${made.error.message}`) });
}
