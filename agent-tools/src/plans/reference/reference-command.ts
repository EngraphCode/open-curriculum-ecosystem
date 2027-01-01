/**
 * The command that makes the template of each tier from the ontology, and compares it with its file.
 *
 * Every text is made and proved before any file is compared or written. The proof sees what the
 * loader sees in a template: it stops at the values left empty, so it does not reach a field that
 * is misspelt.
 *
 * @packageDocumentation
 */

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
import type { PlanFileSystem } from '../file-system.js';
import type { PlaceFinder } from '../find-places.js';
import { NO_LISTS } from '../list-facts.js';
import { ONTOLOGY_FOLDER, readOntologyFiles } from '../read-ontology.js';
import { renderTemplate } from './render-template.js';
import { templateEntries, type TierEntries } from './template-entries.js';
import {
  difference,
  readTemplates,
  templateFile,
  TEMPLATES_FOLDER,
  type Template,
  type TemplatesFolder,
} from './template-files.js';

const COPIES =
  'Now run `pnpm skills:generate`, which copies the templates beside the adapters of the skill, and commit the files.';

const USAGE = `Usage: pnpm --filter @oaknational/agent-tools validate-planning-reference [--fix]

Makes the template of each tier of plan from the planning ontology, in ${ONTOLOGY_FOLDER},
and compares it with its file in ${TEMPLATES_FOLDER}.
Without an option, it also refuses a pronoun of one known person in the texts of the ontology,
of the plan skill and of the program.

Options:
  --fix   Write the files, in place of the comparison.
  --help  Print this.

Exit codes: 0 with nothing wrong; 1 where a file differs or is not there, or a page there is the
template of no tier; 2 when the templates could not be made or read, and then nothing is written, or
when a file could not be written, and then those named before it are.`;

/** What the command is run with. */
export interface ReferenceCommandInput extends CommandInput {
  /** Write a file, by its path from the repository's root, and make its folder where there is none. */
  readonly writeFile: (file: string, text: string) => Promise<void>;
}

/** What is read, or every reason that nothing can be done. */
type Attempt<T> = Result<T, readonly CouldNotRunError[]>;

const quoted = (files: readonly string[]): string => files.map((file) => `\`${file}\``).join(', ');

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

const NO_FILES: PlaceFinder = {
  repositories: [],
  isThere: async () => false,
  wasThere: () => false,
  plansAt: async () => [],
};

/** What the loader finds in a template beside the ids that are not yet written and the values left empty. */
async function otherFaults(
  { file, text }: Template,
  ontology: PlanningOntology,
): Promise<readonly CouldNotRunError[]> {
  const plans = [{ repository: 'templates', path: file, text }];
  const graph = await buildGraph(
    { plans, records: [], main: [], lists: NO_LISTS, repositories: ['templates'] },
    ontology,
    NO_FILES,
  );
  return (graph.ok ? [] : graph.error)
    .filter(({ name }) => name !== 'bad-id')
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
    text: toLfText(renderTemplate(tier)),
  }));
  const found = await Promise.all(templates.map((template) => otherFaults(template, ontology)));
  const faults = [...tiers.flatMap(endedComments), ...found.flat()];
  return faults.length === 0 ? ok(templates) : err(faults);
}

const leftAlone = ({ others }: TemplatesFolder): readonly string[] =>
  others.length === 0 ? [] : [`Left alone, being no template: ${quoted(others)}.`];

const tierlessPages = ({ tierless }: TemplatesFolder): readonly string[] =>
  tierless.map(
    (file) => `\`${file}\` is the template of no tier, and an author would copy it. Take it out.`,
  );

function compare(templates: readonly Template[], folder: TemplatesFolder): CommandResult {
  const errors = [
    ...templates.flatMap((template) => difference(template, folder)),
    ...tierlessPages(folder),
  ];
  if (errors.length > 0) {
    return { exitCode: 1, output: leftAlone(folder), errors };
  }
  const same = `The templates are what the ontology says: ${quoted(templates.map(({ file }) => file))}.`;
  return { exitCode: 0, output: [same, ...leftAlone(folder)], errors };
}

/** Write one file, or say why it could not be written. */
async function writeOne(
  { file, text }: Template,
  writeFile: ReferenceCommandInput['writeFile'],
): Promise<Result<void, CouldNotRunError>> {
  try {
    return ok(await writeFile(file, text));
  } catch (error) {
    const why = error instanceof Error ? error.message : String(error);
    return err({ name: 'unwritable', message: `\`${file}\` could not be written: ${why}` });
  }
}

async function write(
  templates: readonly Template[],
  folder: TemplatesFolder,
  writeFile: ReferenceCommandInput['writeFile'],
): Promise<CommandResult> {
  const output: string[] = [];
  for (const template of templates) {
    const written = await writeOne(template, writeFile);
    if (!written.ok) {
      return { ...couldNotMake([written.error]), output };
    }
    output.push(`Wrote \`${template.file}\`.`);
  }
  const errors = tierlessPages(folder);
  return {
    exitCode: errors.length === 0 ? 0 : 1,
    output: [...output, ...leftAlone(folder), COPIES],
    errors,
  };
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
    return couldNotMake([folder.error]);
  }
  return flags.value.fix === true
    ? write(templates.value, folder.value, writeFile)
    : compare(templates.value, folder.value);
}
