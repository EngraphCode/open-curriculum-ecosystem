/**
 * The check of the planning ontology itself: every rule against its cases, and the list of themes
 * against its page.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { err, mapErr, ok, type Result } from '@oaknational/result';
import type { z } from 'zod';

import { parseFlags } from '../../core/parse-flags.js';
import { readAnswerQueries } from '../answer-queries.js';
import {
  couldNotRun,
  wronglyCalled,
  type CommandInput,
  type CommandResult,
  type CouldNotRunError,
} from '../command-result.js';
import { readOne, readTree, type PlanFileSystem, type TextFile } from '../file-system.js';
import { onOneLine } from '../print.js';
import { readJson } from '../read-json.js';
import { ONTOLOGY_FOLDER, readOntologyFiles } from '../read-ontology.js';
import { checkThemes } from '../themes.js';
import {
  caseFile,
  groundFile,
  printFile,
  relationFile,
  type GroundFacts,
  type RelationCases,
} from './case-form.js';
import type { Choice, PlacedCases } from './choose-cases.js';
import type { Ground } from './lay-case.js';
import { runCases, type AllCases } from './run-cases.js';
import { withBlocks } from './shared-blocks.js';

/** Where the cases are, from the repository's root. */
export const CASES_FOLDER = `${ONTOLOGY_FOLDER}/cases`;
/** The themes of the repository that the base set is of. This repository's own are read beside them, so that the rules hold them too. */
const BASE_THEMES = `${CASES_FOLDER}/themes.ttl`;
/** How the name of a file of cases ends, after the name of its family. */
const CASES_ENDING = '.json';

const USAGE = `Usage: pnpm --filter @oaknational/agent-tools validate-planning-ontology [--rule <name>]... [--family <name>]...

Runs every case in ${CASES_FOLDER}: for each rule, sets of plans that it has to
refuse, and near twins of them that no rule may refuse. It fails too where a rule has no case, or has
its cases in another file than <family>.json, and where a relation does not make of its
own sets, in relations.json beside them, what they say. What the plans command prints of some of the sets
is compared, word for word. Then it compares the list of themes with its page.

With --rule or --family, only the cases that they choose are run, over the base set, and nothing printed is compared.

Options:
  --rule <name>    Run the cases of this rule. May be given more than once.
  --family <name>  Run the cases of the rules of this family, which has the name of their file in rules/ or
                   shapes/, or is reading, for the faults of a page. May be given more than once.
  --help           Print this.

Exit codes: 0 with every case as it says, 1 with one that is not or a name that is no rule's or family's, 2 when the check could not be made.`;

const toMap = (files: readonly TextFile[]): ReadonlyMap<string, string> =>
  new Map(files.map((file) => [file.path, file.text]));

const isPage = (name: string): boolean => name.endsWith('.md');

async function readFacts(
  fileSystem: PlanFileSystem,
  folder: string,
): Promise<Result<GroundFacts, CouldNotRunError>> {
  const file = await readOne(fileSystem, folder, 'ground.json');
  return file.ok ? readForm(file.value, groundFile) : file;
}

/** Read a file of JSON of this form. */
function readForm<TSchema extends z.ZodType>(
  { path: label, text }: TextFile,
  schema: TSchema,
): Result<z.output<TSchema>, CouldNotRunError> {
  return mapErr(readJson(label, text, schema), ({ message, cause }) => ({
    name: 'bad-case',
    message,
    ...(cause instanceof Error && { cause }),
  }));
}

export async function readGround(
  cwd: string,
  fileSystem: PlanFileSystem,
): Promise<Result<Ground, CouldNotRunError>> {
  const folder = path.join(cwd, CASES_FOLDER);
  const facts = await readFacts(fileSystem, folder);
  if (!facts.ok) {
    return facts;
  }
  const ontology = await readOntologyFiles(cwd, fileSystem, [BASE_THEMES]);
  if (!ontology.ok) {
    return ontology;
  }
  const plans = await readTree(fileSystem, path.join(folder, 'plans'), isPage);
  if (!plans.ok) {
    return plans;
  }
  const ended = await readTree(fileSystem, path.join(folder, 'plans-that-ended'), isPage);
  if (!ended.ok) {
    return ended;
  }
  const records = await readTree(fileSystem, path.join(folder, 'records'), isPage);
  return records.ok
    ? ok({
        plans: toMap(plans.value),
        ended: toMap(ended.value),
        records: toMap(records.value),
        ontology: ontology.value,
        facts: facts.value,
      })
    : records;
}

async function readRules(
  cwd: string,
  fileSystem: PlanFileSystem,
): Promise<Result<readonly PlacedCases[], CouldNotRunError>> {
  const folder = path.join(cwd, CASES_FOLDER, 'rules');
  const files = await readTree(fileSystem, folder, (name) => name.endsWith(CASES_ENDING));
  if (!files.ok) {
    return files;
  }
  const cases: PlacedCases[] = [];
  for (const file of files.value) {
    const read = readForm(file, caseFile);
    if (!read.ok) {
      return read;
    }
    const whole = withBlocks(read.value);
    if (!whole.ok) {
      return err({ name: 'bad-case', message: `${file.path}: ${whole.error}.` });
    }
    const family = file.path.slice(0, -CASES_ENDING.length);
    cases.push(...whole.value.map((one) => ({ ...one, family })));
  }
  return ok(cases);
}

/** Read the cases of the relations. An ontology that derives none has no file of them. */
async function readRelationCases(
  folder: string,
  fileSystem: PlanFileSystem,
): Promise<Result<readonly RelationCases[], CouldNotRunError>> {
  const file = await readOne(fileSystem, folder, 'relations.json');
  if (!file.ok) {
    return file.error.name === 'missing-file' ? ok([]) : file;
  }
  const read = readForm(file.value, relationFile);
  return read.ok ? ok(read.value.cases) : read;
}

/** Read the cases of the rules, those of the relations, those of the print, and the queries that the print is made from. */
export async function readCases(
  cwd: string,
  fileSystem: PlanFileSystem,
): Promise<Result<AllCases, CouldNotRunError>> {
  const rules = await readRules(cwd, fileSystem);
  if (!rules.ok) {
    return rules;
  }
  const folder = path.join(cwd, CASES_FOLDER);
  const relations = await readRelationCases(folder, fileSystem);
  if (!relations.ok) {
    return relations;
  }
  const file = await readOne(fileSystem, folder, 'prints.json');
  const print = file.ok ? readForm(file.value, printFile) : file;
  if (!print.ok) {
    return print;
  }
  const queries = await readAnswerQueries(cwd, fileSystem);
  return queries.ok
    ? ok({
        rules: rules.value,
        relations: relations.value,
        prints: print.value.prints,
        queries: queries.value,
      })
    : queries;
}

async function checkCases(
  { cwd, fileSystem }: CommandInput,
  choice: Choice,
): Promise<CommandResult> {
  const ground = await readGround(cwd, fileSystem);
  if (!ground.ok) {
    return couldNotRun(ground.error);
  }
  const cases = await readCases(cwd, fileSystem);
  const run = cases.ok ? await runCases(cases.value, ground.value, choice) : cases;
  if (!run.ok) {
    return couldNotRun(run.error);
  }
  const { sets, rules, wrong } = run.value;
  return wrong.length === 0
    ? {
        exitCode: 0,
        output: [`cases: OK (${String(rules)} rules, ${String(sets)} sets of plans).`],
        errors: [],
      }
    : { exitCode: 1, output: [], errors: wrong.map(onOneLine) };
}

/** Run the check. */
export async function runCasesCommand(input: CommandInput): Promise<CommandResult> {
  const flags = parseFlags({
    args: [...input.argv],
    options: {
      rule: { type: 'string', multiple: true },
      family: { type: 'string', multiple: true },
      help: { type: 'boolean' },
    },
  });
  if (!flags.ok) {
    return wronglyCalled(flags.error.message, USAGE);
  }
  if (flags.value.help === true) {
    return { exitCode: 0, output: [USAGE], errors: [] };
  }
  const { rule: rules = [], family: families = [] } = flags.value;
  const cases = await checkCases(input, { rules, families });
  if (cases.exitCode === 2) {
    return cases;
  }
  const themes = await checkThemes(input);
  return {
    exitCode: themes.exitCode === 0 ? cases.exitCode : themes.exitCode,
    output: [...cases.output, ...themes.output],
    errors: [...cases.errors, ...themes.errors],
  };
}
