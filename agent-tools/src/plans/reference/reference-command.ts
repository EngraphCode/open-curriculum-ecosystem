/**
 * The command that makes the template of each tier from the ontology, and compares it with its file.
 *
 * Every text is made and proved before any file is compared or written. The proof sees what the
 * loader sees in a template: it stops at the values left empty, so it does not reach a field that
 * is misspelt.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { err, ok, type Result } from '@oaknational/result';

import { toLfText } from '../../core/lf-text.js';
import { parseFlags } from '../../core/parse-flags.js';
import { buildGraph, readOntology, type PlanningOntology } from '../build-graph.js';
import {
  wronglyCalled,
  type CommandInput,
  type CommandResult,
  type CouldNotRunError,
} from '../command-result.js';
import { LEFT_BY_MACOS, readFolder, readOne, type PlanFileSystem } from '../file-system.js';
import { ONTOLOGY_FOLDER, readOntologyFiles } from '../read-ontology.js';
import { renderTemplate } from './render-template.js';
import { templateEntries, type TierEntries } from './template-entries.js';

/** Where the templates are, from the repository's root. */
export const TEMPLATES_FOLDER = '.agent/skills/planning/plan/assets';

const FIX = 'pnpm --filter @oaknational/agent-tools validate-planning-reference:fix';

const USAGE = `Usage: pnpm --filter @oaknational/agent-tools validate-planning-reference [--fix]

Makes the template of each tier of plan from the planning ontology, in ${ONTOLOGY_FOLDER},
and compares it with its file in ${TEMPLATES_FOLDER}.

Options:
  --fix   Write the files, in place of the comparison.
  --help  Print this.

Exit codes: 0 with nothing wrong, 1 where a file differs or is not there, 2 when no template could
be made or read. Nothing is then written.`;

/** What the command is run with. */
export interface ReferenceCommandInput extends CommandInput {
  /** Write a file, by its path from the repository's root, and make its folder where there is none. */
  readonly writeFile: (file: string, text: string) => Promise<void>;
}

/** A file that the command makes, by its path from the repository's root. */
interface Template {
  readonly file: string;
  readonly text: string;
}

/** What is read, or every reason that nothing can be done. */
type Attempt<T> = Result<T, readonly CouldNotRunError[]>;

const quoted = (files: readonly string[]): string => files.map((file) => `\`${file}\``).join(', ');

const fileOf = (name: string): string => `${TEMPLATES_FOLDER}/${name}`;
const templateFile = (tier: string): string => fileOf(`${tier}.md`);

/** A comment of the page would end inside its own words, and a section left unfilled would count as filled. */
function endedComments({ name, headings }: TierEntries): readonly CouldNotRunError[] {
  return headings
    .filter(({ definition, message, example }) =>
      [definition, message, example].some((words) => words?.includes('-->')),
    )
    .map(({ word }) => ({
      name: 'unsound-template',
      message: `\`${templateFile(name)}\`: the words of the heading "${word}" hold -->, which would end their comment. Change them in the ontology.`,
    }));
}

/** What the loader finds in a template beside the values that are left empty. */
async function otherFaults(
  { file, text }: Template,
  ontology: PlanningOntology,
): Promise<readonly CouldNotRunError[]> {
  const plans = [{ repository: 'templates', path: file, text }];
  const graph = await buildGraph({ plans, repositories: ['templates'] }, ontology);
  return (graph.ok ? [] : graph.error)
    .filter(({ name, message }) => name !== 'bad-value' || !message.includes('is left empty'))
    .map(({ message }) => ({ name: 'unsound-template', message: `\`${file}\`: ${message}` }));
}

async function readTiers(
  cwd: string,
  fileSystem: PlanFileSystem,
): Promise<Attempt<{ ontology: PlanningOntology; tiers: readonly TierEntries[] }>> {
  const files = await readOntologyFiles(cwd, fileSystem);
  if (!files.ok) {
    return err([files.error]);
  }
  const ontology = readOntology(files.value);
  if (!ontology.ok) {
    return err([ontology.error]);
  }
  const tiers = templateEntries(ontology.value);
  if (!tiers.ok) {
    return tiers;
  }
  return tiers.value.length === 0
    ? err([{ name: 'no-tier', message: `There is no tier of plan in ${ONTOLOGY_FOLDER}.` }])
    : ok({ ontology: ontology.value, tiers: tiers.value });
}

/** Make the template of every tier, or say everything that is wrong with any of them. */
async function makeTemplates(
  cwd: string,
  fileSystem: PlanFileSystem,
): Promise<Attempt<readonly Template[]>> {
  const read = await readTiers(cwd, fileSystem);
  if (!read.ok) {
    return read;
  }
  const { ontology, tiers } = read.value;
  const templates = tiers.map((tier) => ({
    file: templateFile(tier.name),
    text: renderTemplate(tier),
  }));
  const found = await Promise.all(templates.map((template) => otherFaults(template, ontology)));
  const faults = [...tiers.flatMap(endedComments), ...found.flat()];
  return faults.length === 0 ? ok(templates) : err(faults);
}

/** What the folder of the templates holds. */
interface Folder {
  /** The text of each template that is there, by its path. */
  readonly texts: ReadonlyMap<string, string>;
  /** The path of everything that no tier has. */
  readonly others: readonly string[];
}

/** Read the folder, which need not be there. */
async function readTemplates(
  templates: readonly Template[],
  cwd: string,
  fileSystem: PlanFileSystem,
): Promise<Attempt<Folder>> {
  const entries = await readFolder(fileSystem, path.join(cwd, TEMPLATES_FOLDER));
  if (!entries.ok) {
    return entries.error.name === 'missing-file'
      ? ok({ texts: new Map(), others: [] })
      : err([entries.error]);
  }
  const made = new Set(templates.map(({ file }) => file));
  const there = entries.value
    .filter(({ name }) => name !== LEFT_BY_MACOS)
    .map(({ name }) => fileOf(name));
  const texts = new Map<string, string>();
  for (const file of there.filter((one) => made.has(one))) {
    const read = await readOne(fileSystem, cwd, file);
    if (!read.ok) {
      return err([read.error]);
    }
    texts.set(file, toLfText(read.value.text));
  }
  return ok({ texts, others: there.filter((file) => !made.has(file)) });
}

/** The number of the first line that differs, its end counted as part of it. */
function firstDifference(one: string, other: string): number {
  const lines = one.split(/(?<=\n)/u);
  const others = other.split(/(?<=\n)/u);
  const length = Math.max(lines.length, others.length);
  return 1 + Array.from({ length }).findIndex((_, index) => lines[index] !== others[index]);
}

/** What is wrong with the file of a template, in a line, or nothing. */
function difference({ file, text }: Template, { texts }: Folder): readonly string[] {
  const there = texts.get(file);
  if (there === undefined) {
    return [`\`${file}\` is not there. Run \`${FIX}\` and commit the file.`];
  }
  return there === text
    ? []
    : [
        `\`${file}\` differs from the ontology from line ${firstDifference(there, text)}. If the file was edited, change the ontology in its place. Then run \`${FIX}\` and commit the file.`,
      ];
}

const leftAlone = ({ others }: Folder): readonly string[] =>
  others.length === 0 ? [] : [`Left alone, since no tier has them: ${quoted(others)}.`];

function compare(templates: readonly Template[], folder: Folder): CommandResult {
  const errors = templates.flatMap((template) => difference(template, folder));
  if (errors.length > 0) {
    return { exitCode: 1, output: [], errors };
  }
  const same = `The templates are what the ontology says: ${quoted(templates.map(({ file }) => file))}.`;
  return { exitCode: 0, output: [same, ...leftAlone(folder)], errors };
}

async function write(
  templates: readonly Template[],
  folder: Folder,
  writeFile: ReferenceCommandInput['writeFile'],
): Promise<CommandResult> {
  for (const { file, text } of templates) {
    await writeFile(file, text);
  }
  const output = [...templates.map(({ file }) => `Wrote \`${file}\`.`), ...leftAlone(folder)];
  return { exitCode: 0, output, errors: [] };
}

function couldNotMake(why: readonly CouldNotRunError[]): CommandResult {
  return { exitCode: 2, output: [], errors: why.map(({ name, message }) => `${name}: ${message}`) };
}

/** Compare the templates with the ontology or, with `--fix`, write them. */
export async function runReferenceCommand({
  argv,
  cwd,
  fileSystem,
  writeFile,
}: ReferenceCommandInput): Promise<CommandResult> {
  const options = { fix: { type: 'boolean' }, help: { type: 'boolean' } } as const;
  const flags = parseFlags({ args: [...argv], options });
  if (!flags.ok) {
    return wronglyCalled(flags.error.message, USAGE);
  }
  if (flags.value.help === true) {
    return { exitCode: 0, output: [USAGE], errors: [] };
  }
  const templates = await makeTemplates(cwd, fileSystem);
  if (!templates.ok) {
    return couldNotMake(templates.error);
  }
  const folder = await readTemplates(templates.value, cwd, fileSystem);
  if (!folder.ok) {
    return couldNotMake(folder.error);
  }
  return flags.value.fix === true
    ? write(templates.value, folder.value, writeFile)
    : compare(templates.value, folder.value);
}
