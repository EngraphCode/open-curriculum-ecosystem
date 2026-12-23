/**
 * The files of the ontology: its context, its terms, its themes, and its rules.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { err, ok, type Result } from '@oaknational/result';

import {
  readOne,
  readTree,
  type PlanFileSystem,
  type ReadError,
  type TextFile,
} from './file-system.js';

/** Where the ontology and its rules are, from the repository's root. */
export const ONTOLOGY_FOLDER = '.agent/ontologies/planning';

/** The rules, as text: shapes in Turtle, and one query for each rule that shapes cannot state. */
interface RuleFiles {
  readonly shapes: readonly TextFile[];
  readonly ruleQueries: readonly TextFile[];
}

/** The files of the ontology, as text. */
export interface OntologyFiles extends RuleFiles {
  readonly context: TextFile;
  /** The file of terms, then the lists of themes. Each is read by itself, as Turtle. */
  readonly terms: readonly TextFile[];
}

/** Where the list of the repository's themes is, from its root. */
export const THEMES_PATH = `${ONTOLOGY_FOLDER}/themes.ttl`;

const SHAPES_ENDING = '.ttl';
const QUERY_ENDING = '.rq';

const isShapes = (name: string): boolean => name.endsWith(SHAPES_ENDING);
const isQuery = (name: string): boolean => name.endsWith(QUERY_ENDING);

/**
 * Read the files of one folder of rules, which is not there before its first rule is written.
 *
 * Anything else in it is refused, since it may be a rule under another ending, but for what
 * macOS writes into a folder.
 */
async function readRuleFolder(
  fileSystem: PlanFileSystem,
  folder: string,
  ending: string,
): Promise<Result<readonly TextFile[], ReadError>> {
  const files = await readTree(
    fileSystem,
    folder,
    (name) => name.endsWith(ending),
    (name) =>
      name === '.DS_Store'
        ? undefined
        : `is no rule: each file of rules in ${folder} ends in ${ending}. Rename it if it holds rules, or move it out of there.`,
  );
  return !files.ok && files.error.name === 'missing-file' ? ok([]) : files;
}

/** Read every rule of the repository at `cwd`. There may be none. */
async function readAllRules(
  cwd: string,
  fileSystem: PlanFileSystem,
): Promise<Result<RuleFiles, ReadError>> {
  const folder = path.join(cwd, ONTOLOGY_FOLDER);
  const shapes = await readRuleFolder(fileSystem, path.join(folder, 'shapes'), SHAPES_ENDING);
  if (!shapes.ok) {
    return shapes;
  }
  const queries = await readRuleFolder(
    fileSystem,
    path.join(folder, 'queries', 'rules'),
    QUERY_ENDING,
  );
  return queries.ok ? ok({ shapes: shapes.value, ruleQueries: queries.value }) : queries;
}

/** Read one file by its path, from `cwd` or a whole one. It is known by its name alone. */
async function readByPath(
  fileSystem: PlanFileSystem,
  cwd: string,
  file: string,
): Promise<Result<TextFile, ReadError>> {
  return readOne(fileSystem, path.resolve(cwd, path.dirname(file)), path.basename(file));
}

/** Read the rules of these files alone: `.ttl` for shapes, `.rq` for a rule's query. */
async function readRules(
  files: readonly string[],
  cwd: string,
  fileSystem: PlanFileSystem,
): Promise<Result<RuleFiles, ReadError>> {
  const read: TextFile[] = [];
  for (const file of files) {
    if (!isShapes(file) && !isQuery(file)) {
      return err({
        name: 'unreadable',
        message: `${file} holds no rules: it is no .ttl and no .rq.`,
      });
    }
    const text = await readByPath(fileSystem, cwd, file);
    if (!text.ok) {
      return text;
    }
    read.push(text.value);
  }
  return ok({
    shapes: read.filter((file) => isShapes(file.path)),
    ruleQueries: read.filter((file) => isQuery(file.path)),
  });
}

/**
 * Read the ontology of the repository at `cwd`.
 *
 * @param ruleFiles - The files that hold the rules, in place of all of them.
 * @param themesPath - The file that lists the themes of each repository whose
 *   plans are read, from `cwd` or as a whole path, in place of the ontology's own.
 */
export async function readOntologyFiles(
  cwd: string,
  fileSystem: PlanFileSystem,
  ruleFiles?: readonly string[],
  themesPath: string = THEMES_PATH,
): Promise<Result<OntologyFiles, ReadError>> {
  const folder = path.join(cwd, ONTOLOGY_FOLDER);
  const context = await readOne(fileSystem, folder, 'context.jsonld');
  if (!context.ok) {
    return context;
  }
  const terms = await readOne(fileSystem, folder, 'planning.ttl');
  if (!terms.ok) {
    return terms;
  }
  const themes = await readByPath(fileSystem, cwd, themesPath);
  if (!themes.ok) {
    return themes;
  }
  const rules = await (ruleFiles === undefined
    ? readAllRules(cwd, fileSystem)
    : readRules(ruleFiles, cwd, fileSystem));
  return rules.ok
    ? ok({ context: context.value, terms: [terms.value, themes.value], ...rules.value })
    : rules;
}
