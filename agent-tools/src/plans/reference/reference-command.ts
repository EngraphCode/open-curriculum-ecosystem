/**
 * The command that holds the template of each tier to the ontology: its comments are those that the
 * ontology makes, and its plan passes every rule.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import { parseFlags } from '../../core/parse-flags.js';
import { hasRules, readOntology, type PlanningOntology } from '../build-graph.js';
import {
  noRuleIn,
  wronglyCalled,
  type CommandInput,
  type CommandResult,
  type CouldNotRunError,
} from '../command-result.js';
import type { PlanFileSystem } from '../file-system.js';
import { ONTOLOGY_FOLDER, readOntologyFiles } from '../read-ontology.js';
import { stampTurtle } from '../stamp-turtle.js';
import type { Mint } from '../uuid-v7.js';
import { faultsOf } from './check-templates.js';
import { renderTemplate } from './render-template.js';
import { templateEntries, type TemplateWords, type TierEntries } from './template-entries.js';
import {
  difference,
  planPath,
  PROJECT,
  PROJECT_FOLDER,
  readTemplates,
  type Template,
  type TemplatesFolder,
} from './template-files.js';
import { blocksOf, valueOf, withoutComments } from './turtle-blocks.js';

const COPIES =
  'Now run `pnpm skills:generate`, which copies the templates beside the adapters of the skill, and commit the files.';

const USAGE = `Usage: pnpm --filter @oaknational/agent-tools validate-planning-reference [--fix]

Holds the template of each tier of plan, in ${PROJECT_FOLDER}, to the planning ontology, in
${ONTOLOGY_FOLDER}: its comments are those that the ontology makes, and its plan passes every rule.
Without an option, it also refuses a pronoun of one known person in the texts of the ontology,
of the plan skill and of the program.

Options:
  --fix   Write the comments and the versions of the templates first. What a plan says is never changed.
  --help  Print this.

Exit codes: 0 with nothing wrong; 1 where a template is not as the ontology makes it, breaks a rule
or is missing, or where something else lies there; 2 when the templates could not be read, made or written.`;

/** What the command is run with. */
export interface ReferenceCommandInput extends CommandInput {
  /** Write a file, by its path from the repository's root. */
  readonly writeFile: (file: string, text: string) => Promise<void>;
  /** The time, for the rules that ask for it and for new versions, and chance, for new versions. */
  readonly mint: Mint;
}

/** What is read, or every reason that nothing can be done. */
type Attempt<T> = Result<T, readonly CouldNotRunError[]>;

/** The ontology, and what the templates are made by. */
interface Read extends TemplateWords {
  readonly ontology: PlanningOntology;
}

async function readWords(cwd: string, fileSystem: PlanFileSystem): Promise<Attempt<Read>> {
  const files = await readOntologyFiles(cwd, fileSystem);
  const ontology = files.ok ? readOntology(files.value) : files;
  if (!ontology.ok) {
    return err([ontology.error]);
  }
  if (!hasRules(ontology.value)) {
    return err([noRuleIn(ONTOLOGY_FOLDER)]);
  }
  const words = templateEntries(ontology.value);
  if (!words.ok) {
    return words;
  }
  return words.value.tiers.length === 0
    ? err([{ name: 'no-tier', message: `There is no tier of plan in ${ONTOLOGY_FOLDER}.` }])
    : ok({ ontology: ontology.value, ...words.value });
}

/** Whether a template is the plan of a tier. */
const isOfTier = ({ text }: Template, { type }: TierEntries): boolean =>
  blocksOf(withoutComments(text)).some((block) => valueOf(block, 'a') === `p:${type}`);

/** What is wrong with the files that are there: each tier has one template, and nothing else lies there. */
const wrongFiles = (
  { templates, strays }: TemplatesFolder,
  tiers: readonly TierEntries[],
): readonly string[] => [
  ...tiers.flatMap((tier) => {
    const count = templates.filter((template) => isOfTier(template, tier)).length;
    return count === 1
      ? []
      : [
          `${PROJECT_FOLDER} has ${String(count)} templates of a \`p:${tier.type}\`. Have one: a plan of the made-up project, in Turtle.`,
        ];
  }),
  ...strays.map((file) => `\`${file}\` is no template, and an author could copy it. Take it out.`),
];

/** The text of a template as the ontology makes it. One of no tier is given as it stands, and the rules refuse it. */
function madeOf(template: Template, { tiers, definitions }: TemplateWords): string {
  const tier = tiers.find((one) => isOfTier(template, one));
  return tier === undefined ? template.text : renderTemplate(tier, definitions, template.text);
}

/** Give a template the version and the comments that it is due, and write it where that changes it. */
async function mend(
  template: Template,
  read: Read,
  { mint, writeFile }: ReferenceCommandInput,
): Promise<Attempt<Template>> {
  const { file } = template;
  const text = withoutComments(template.text);
  const plan = { repository: PROJECT, path: planPath(file), text };
  const stamped = await stampTurtle(plan, mint, read.ontology);
  if (!stamped.ok) {
    return err(
      stamped.error.map(({ name, message }) => ({ name, message: `${file}: ${message}` })),
    );
  }
  const mended = { file, text: madeOf({ file, text: stamped.value }, read) };
  if (mended.text === template.text) {
    return ok(template);
  }
  try {
    await writeFile(file, mended.text);
    return ok(mended);
  } catch (error) {
    const why = error instanceof Error ? error.message : String(error);
    return err([{ name: 'unwritable', message: `\`${file}\` could not be written: ${why}` }]);
  }
}

/** Mend every template, one after another, and stop at the first that cannot be. */
async function mendAll(
  templates: readonly Template[],
  read: Read,
  input: ReferenceCommandInput,
): Promise<Attempt<readonly Template[]>> {
  const mended: Template[] = [];
  for (const template of templates) {
    const one = await mend(template, read, input);
    if (!one.ok) {
      return one;
    }
    mended.push(one.value);
  }
  return ok(mended);
}

const couldNotMake = (why: readonly CouldNotRunError[]): CommandResult => ({
  exitCode: 2,
  output: [],
  errors: why.map(({ name, message }) => `${name}: ${message}`),
});

/** Judge the templates as they stand. */
async function judge(
  folder: TemplatesFolder,
  read: Read,
  { cwd, fileSystem, mint }: ReferenceCommandInput,
): Promise<CommandResult> {
  const { templates } = folder;
  const faults = await faultsOf(templates, read.ontology, { cwd, fileSystem, now: mint.now });
  if (!faults.ok) {
    return couldNotMake([faults.error]);
  }
  const errors = [
    ...wrongFiles(folder, read.tiers),
    ...templates.flatMap((template) => difference(template, madeOf(template, read))),
    ...faults.value,
  ];
  const right = `The ${String(templates.length)} templates are as the ontology makes them, and pass every rule.`;
  return {
    exitCode: errors.length === 0 ? 0 : 1,
    output: errors.length === 0 ? [right] : [],
    errors,
  };
}

/** Hold the templates to the ontology, with `--fix` after their comments and versions are written. */
export async function runReferenceCommand(input: ReferenceCommandInput): Promise<CommandResult> {
  const options = { fix: { type: 'boolean' }, help: { type: 'boolean' } } as const;
  const flags = parseFlags({ args: [...input.argv], options });
  if (!flags.ok) {
    return wronglyCalled(flags.error.message, USAGE);
  }
  if (flags.value.help === true) {
    return { exitCode: 0, output: [USAGE], errors: [] };
  }
  const read = await readWords(input.cwd, input.fileSystem);
  if (!read.ok) {
    return couldNotMake(read.error);
  }
  const folder = await readTemplates(input.cwd, input.fileSystem);
  if (!folder.ok) {
    return couldNotMake([folder.error]);
  }
  if (flags.value.fix !== true) {
    return judge(folder.value, read.value, input);
  }
  const templates = await mendAll(folder.value.templates, read.value, input);
  if (!templates.ok) {
    return couldNotMake(templates.error);
  }
  const judged = await judge({ ...folder.value, templates: templates.value }, read.value, input);
  return { ...judged, output: [...judged.output, COPIES] };
}
