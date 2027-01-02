/**
 * The `graph-check` command: checks files of Turtle against every rule of an ontology.
 *
 * @packageDocumentation
 */

import path from 'node:path';
import { parseArgs } from 'node:util';

import { err, ok, type Result } from '@oaknational/result';

import type { GitRunner } from '../coordination/git.js';
import type { CommandRun } from '../core/terminal-output.js';
import { checkFiles } from './check-files.js';
import { findFiles, readOntologyFolder, type Disk, type Found } from './find-files.js';
import { shortId } from './read-before.js';
import { lastWord } from './read-turtle.js';
import type { Checked, Finding } from './types.js';

const USAGE = `graph-check --ontology <folder> [--against <commit or branch>] <glob>...

Checks each Turtle file that a glob finds against every rule of an ontology, and prints every error of every file.
A glob starts at the root of the repository. Put it in quotes, so that the shell leaves it as it is. It finds names
that begin with a dot too. A file that git ignores is not found, even by its own name.

  --ontology  The folder of the ontology: its terms, its \`shapes/\` and its \`queries/\`.
  --against   What the rules compare with. Default: origin/main.

A rule can ask whether a path is there in the checkout, now or at the commit. For that the terms of the ontology
declare <https://example.org/oce/graph-check#fileThere>, for files and links, or the same with \`folderThere\`.
A file that git ignores is not told as there. What was there at the commit is told only where the ontology also
declares a graph for what was there before, as an \`sd:Graph\`.

A file that cannot be read today is an error. One that cannot be read at the commit is compared by its newest version
before it that can, and a warning names the commit of that one. So a branch can mend it, and not lose what it held.
Where no version at its path can be read, nothing is compared for it, and the warning says so. It is an error only where
git does not show which version is the newest that can be read. The error says why: a clone without the whole history,
for one, which is then to be fetched.

The last line says how many files there were, now and at the commit, and how many rules ran.
Ends with 0 where no error is found, 1 with any error, and 2 where nothing could be checked.`;

/** What the command is run with. */
export interface CommandInput {
  readonly argv: readonly string[];
  readonly cwd: string;
  /** The present time, as an `xsd:dateTime`. */
  readonly now: string;
  readonly runGit: GitRunner;
  readonly disk: Disk;
}

/** What was asked for. */
interface Asked {
  readonly ontology: string;
  readonly against: string;
  readonly globs: readonly string[];
}

function readArguments(argv: readonly string[]): Result<Asked, string> {
  try {
    const { values, positionals } = parseArgs({
      args: [...argv],
      allowPositionals: true,
      options: {
        ontology: { type: 'string' },
        against: { type: 'string', default: 'origin/main' },
      },
    });
    const { ontology, against } = values;
    return ontology === undefined || positionals.length === 0
      ? err('Give the folder of an ontology, and one glob or more.')
      : ok({ ontology, against, globs: positionals });
  } catch (error) {
    return err(error instanceof Error ? error.message : String(error));
  }
}

const couldNotRun = (...errors: readonly string[]): CommandRun => ({
  exitCode: 2,
  output: [],
  errors,
});

/** A finding as one line, whatever its parts hold. */
const lineOf = ({ rule, severity, subject, files, message, property }: Finding): string =>
  [
    severity,
    files.join(', ') || '(no file)',
    rule,
    property === undefined ? subject : `${subject} > ${lastWord(property)}`,
    message,
  ]
    .join(': ')
    .replaceAll(/[\r\n]+/gu, ' ');

const counted = (count: number, what: string): string =>
  `${count} ${what}${count === 1 ? '' : 's'}`;

/** Say what was checked, so that nobody takes an empty comparison for a clean one. */
function amountOf({ files, before, commit }: Found, { rulesRun, compares }: Checked): string {
  const at = `at the commit ${shortId(commit)}`;
  return [
    `${counted(files.length, 'file')} of today`,
    compares
      ? `${counted(before.length, 'file')} ${at}`
      : `none ${at}, since the ontology declares no graph for it`,
    `${counted(rulesRun, 'rule')} run`,
  ].join(', ');
}

/** Print every finding, and then how much was checked and how many there are. */
function report(found: Found, checked: Checked): CommandRun {
  const findings = [...found.faults, ...checked.findings];
  const errors = findings.filter(({ severity }) => severity === 'error').length;
  const warnings = findings.length - errors;
  return {
    exitCode: errors === 0 ? 0 : 1,
    output: [
      ...findings.map(lineOf),
      `${amountOf(found, checked)}: ${counted(errors, 'error')}, ${counted(warnings, 'warning')}.`,
    ],
    errors: [],
  };
}

/** Run the command. */
export async function runGraphCheck(input: CommandInput): Promise<CommandRun> {
  const { argv, cwd, now, runGit, disk } = input;
  const asked = readArguments(argv);
  if (!asked.ok) {
    return couldNotRun(asked.error, '', USAGE);
  }
  const { against, globs } = asked.value;
  const ontology = await readOntologyFolder(path.resolve(cwd, asked.value.ontology), disk);
  if (!ontology.ok) {
    return couldNotRun(`The ontology could not be read: ${ontology.error.message}`);
  }
  const top = runGit(['rev-parse', '--show-toplevel'], cwd);
  if (!top.ok) {
    return couldNotRun(`This is no checkout of a repository: ${top.error.message}`);
  }
  const found = await findFiles({ top: top.value.trimEnd(), globs, against, runGit, disk });
  if (!found.ok) {
    return couldNotRun(`git gave no answer: ${found.error.message}`);
  }
  const { files, before, olderOf, there, thereBefore } = found.value;
  const checked = await checkFiles({
    ontology: ontology.value,
    files,
    before,
    olderOf,
    there,
    thereBefore,
    now,
  });
  if (!checked.ok) {
    return couldNotRun(checked.error.message);
  }
  return report(found.value, checked.value);
}
