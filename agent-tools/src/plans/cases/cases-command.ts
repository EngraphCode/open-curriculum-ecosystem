/**
 * The check of the planning ontology itself: every rule against its cases, and the list of themes
 * against its page.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { err, mapErr, ok, type Result } from '@oaknational/result';
import type { z } from 'zod';

import { readAnswerQueries } from '../answer-queries.js';
import {
  couldNotRun,
  wronglyCalled,
  type CommandInput,
  type CommandResult,
  type CouldNotRunError,
} from '../command-result.js';
import { readOne, type PlanFileSystem, type TextFile } from '../file-system.js';
import { readTree } from '../read-tree.js';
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
import { casesUsage } from './cases-usage.js';
import type { Choice, PlacedCases } from './choose-cases.js';
import type { Ground } from './lay-case.js';
import { readAsked } from './read-asked.js';
import { runCases, type AllCases } from './run-cases.js';
import {
  inOrderSaid,
  joinShares,
  runHere,
  type CasesRun,
  type RunShares,
  type Share,
} from './share-cases.js';
import { withBlocks } from './shared-blocks.js';

/** Where the cases are, from the repository's root. */
export const CASES_FOLDER = `${ONTOLOGY_FOLDER}/cases`;
/** The themes of the repository that the base set is of. This repository's own are read beside them, so that the rules hold them too. */
const BASE_THEMES = `${CASES_FOLDER}/themes.ttl`;
/** How the name of a file of cases ends, after the name of its family. */
const CASES_ENDING = '.json';

const USAGE = casesUsage(CASES_FOLDER);

/** How the name of a page of the base set ends, after the name that the page has in the set. No plan ends so, so none is read as a plan of this repository. */
const PAGE_ENDING = '.case';

const toMap = (files: readonly TextFile[]): ReadonlyMap<string, string> =>
  new Map(files.map((file) => [file.path.slice(0, -PAGE_ENDING.length), file.text]));

const isPage = (name: string): boolean => name.endsWith(`.md${PAGE_ENDING}`);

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

/** Read the cases, and judge one share of them. */
export async function runShare(
  { cwd, fileSystem }: Pick<CommandInput, 'cwd' | 'fileSystem'>,
  choice: Choice,
  share: Share,
): Promise<Result<CasesRun, CouldNotRunError>> {
  const ground = await readGround(cwd, fileSystem);
  if (!ground.ok) {
    return ground;
  }
  const cases = await readCases(cwd, fileSystem);
  return cases.ok ? runCases(cases.value, ground.value, choice, share) : cases;
}

async function checkCases(
  { cwd, fileSystem }: CommandInput,
  choice: Choice,
  share: Share,
  runShares: RunShares,
): Promise<CommandResult> {
  const run = joinShares(
    await runShares(choice, share, async (asked, part) =>
      runShare({ cwd, fileSystem }, asked, part),
    ),
    share,
  );
  if (!run.ok) {
    return couldNotRun(run.error);
  }
  const { wrong } = run.value;
  return wrong.length === 0
    ? { exitCode: 0, output: [inOrderSaid(run.value, share)], errors: [] }
    : { exitCode: 1, output: [], errors: wrong.map(onOneLine) };
}

/**
 * Run the check.
 *
 * @param runShares - How the cases are run: here, one after the other, unless the caller has threads for them.
 */
export async function runCasesCommand(
  input: CommandInput,
  runShares: RunShares = runHere,
): Promise<CommandResult> {
  const asked = readAsked(input.argv);
  if (!asked.ok) {
    return wronglyCalled(asked.error, USAGE);
  }
  if (asked.value.help) {
    return { exitCode: 0, output: [USAGE], errors: [] };
  }
  const { choice, share } = asked.value;
  const cases = await checkCases(input, choice, share, runShares);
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
