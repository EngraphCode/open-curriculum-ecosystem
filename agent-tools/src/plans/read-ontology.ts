/**
 * The files of the ontology: its context, its terms, its rules, and the themes.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { ok, type Result } from '@oaknational/result';

import { withSlashes } from '../core/path-separators.js';
import {
  LEFT_BY_MACOS,
  readFolder,
  readOne,
  type PlanFileSystem,
  type ReadError,
  type TextFile,
} from './file-system.js';
import { readTree } from './read-tree.js';

/** Where the ontology and its rules are, from the repository's root. */
export const ONTOLOGY_FOLDER = '.agent/ontologies/planning';

/**
 * The rules, as text: shapes in Turtle, one query for each rule that shapes cannot state, and what is
 * said of the queries, in a file for each family of them.
 */
interface RuleFiles {
  readonly shapes: readonly TextFile[];
  readonly ruleQueries: readonly TextFile[];
  readonly families: readonly TextFile[];
  readonly relations: readonly TextFile[];
}

/** The files of the ontology, as text. */
export interface OntologyFiles extends Omit<RuleFiles, 'families' | 'relations'> {
  readonly context: TextFile;
  /**
   * The file of terms, that of the version, and each family of rules. Each is read by itself, as
   * Turtle.
   */
  readonly terms: readonly TextFile[];
  /** The queries that the answers are made of, which are no rules, and no part of the version. */
  readonly answerQueries: readonly TextFile[];
  /** Each list of themes, as Turtle. It holds a scheme and its concepts, and nothing else. */
  readonly themes: readonly TextFile[];
  /**
   * Every file whose text the version of the ontology is of, the queries of {@link RELATIONS} among
   * them. The themes are each repository's own.
   */
  readonly versioned: readonly TextFile[];
}

/** Where the list of the repository's themes is, from its root. */
export const THEMES_PATH = `${ONTOLOGY_FOLDER}/themes.ttl`;

/** The file that holds the version of the ontology, and nothing else. */
export const VERSION_FILE = 'version.ttl';

/** The terms, those that are borrowed, the states that a shape or an answer means, and the version. */
const OWN_TERMS = ['planning.ttl', 'borrowed-terms.ttl', 'states-meant.ttl', VERSION_FILE] as const;

/** The folder of what is said of the rules that are queries. */
const FAMILIES = 'rules';

/** The folder of the queries of the answers. */
const ANSWERS = 'queries/answers';

/** The folder of the relations that are derived before the rules are run, a query for each. */
export const RELATIONS = 'queries/relations';

const TURTLE_ENDING = '.ttl';

/** How the name of a file that holds one query ends. */
export const QUERY_ENDING = '.rq';

/**
 * Read the files of one folder of rules, which has to be there: without it, everything would pass.
 *
 * Anything else in it is refused, since it may be a rule under another ending, but for what
 * macOS writes into a folder.
 */
export async function readRuleFolder(
  fileSystem: PlanFileSystem,
  folder: string,
  ending: string,
): Promise<Result<readonly TextFile[], ReadError>> {
  return readTree(
    fileSystem,
    folder,
    (name) => name.endsWith(ending),
    (name) =>
      name === LEFT_BY_MACOS
        ? undefined
        : `is no rule: each file of rules in ${withSlashes(folder)} ends in ${ending}. Rename it if it holds rules, or move it out of there.`,
  );
}

/** The same files, each by its path from the folder of the ontology. */
const under = (folder: string, files: readonly TextFile[]): readonly TextFile[] =>
  files.map(({ path: name, text }) => ({ path: `${folder}/${name}`, text }));

/** Read the relations. An ontology that derives none has no folder for them. */
async function readRelationFiles(
  fileSystem: PlanFileSystem,
  folder: string,
): Promise<Result<readonly TextFile[], ReadError>> {
  const there = await readFolder(fileSystem, folder);
  if (!there.ok) {
    return there.error.name === 'missing-file' ? ok([]) : there;
  }
  const files = await readRuleFolder(fileSystem, folder, QUERY_ENDING);
  return files.ok ? ok(under(RELATIONS, files.value)) : files;
}

/** Read every rule of the repository at `cwd`, and the relations that the rules may ask for. */
async function readAllRules(
  cwd: string,
  fileSystem: PlanFileSystem,
): Promise<Result<RuleFiles, ReadError>> {
  const folder = path.join(cwd, ONTOLOGY_FOLDER);
  const shapes = await readRuleFolder(fileSystem, path.join(folder, 'shapes'), TURTLE_ENDING);
  if (!shapes.ok) {
    return shapes;
  }
  const queries = await readRuleFolder(
    fileSystem,
    path.join(folder, 'queries', 'rules'),
    QUERY_ENDING,
  );
  if (!queries.ok) {
    return queries;
  }
  const relations = await readRelationFiles(fileSystem, path.join(folder, RELATIONS));
  if (!relations.ok) {
    return relations;
  }
  const families = await readRuleFolder(fileSystem, path.join(folder, FAMILIES), TURTLE_ENDING);
  return families.ok
    ? ok({
        shapes: shapes.value,
        ruleQueries: queries.value,
        relations: relations.value,
        families: under(FAMILIES, families.value),
      })
    : families;
}

/** Read files by their paths from a folder, and stop at the first that cannot be read. */
async function readAll(
  names: readonly string[],
  fileSystem: PlanFileSystem,
  folder: string,
): Promise<Result<readonly TextFile[], ReadError>> {
  const files: TextFile[] = [];
  for (const name of names) {
    const file = await readOne(fileSystem, folder, name);
    if (!file.ok) {
      return file;
    }
    files.push(file.value);
  }
  return ok(files);
}

/**
 * Read the ontology of the repository at `cwd`.
 *
 * @param moreThemes - Files with the themes of other repositories, from `cwd`, read
 *   beside this repository's own.
 */
export async function readOntologyFiles(
  cwd: string,
  fileSystem: PlanFileSystem,
  moreThemes: readonly string[] = [],
): Promise<Result<OntologyFiles, ReadError>> {
  const folder = path.join(cwd, ONTOLOGY_FOLDER);
  const context = await readOne(fileSystem, folder, 'context.jsonld');
  if (!context.ok) {
    return context;
  }
  const own = await readAll(OWN_TERMS, fileSystem, folder);
  if (!own.ok) {
    return own;
  }
  const themes = await readAll([THEMES_PATH, ...moreThemes], fileSystem, cwd);
  if (!themes.ok) {
    return themes;
  }
  const answers = await readRuleFolder(fileSystem, path.join(folder, ANSWERS), QUERY_ENDING);
  if (!answers.ok) {
    return answers;
  }
  const rules = await readAllRules(cwd, fileSystem);
  if (!rules.ok) {
    return rules;
  }
  const { shapes, ruleQueries, families, relations } = rules.value;
  return ok({
    context: context.value,
    terms: [...own.value, ...families],
    answerQueries: under(ANSWERS, answers.value),
    themes: themes.value,
    versioned: [context.value, ...own.value, ...families, ...shapes, ...ruleQueries, ...relations],
    shapes,
    ruleQueries,
  });
}

/** The ontology with another text in one of its files. */
export function withFile(
  { answerQueries, context, terms, themes, shapes, ruleQueries, versioned }: OntologyFiles,
  path: string,
  text: string,
): OntologyFiles {
  const put = (files: readonly TextFile[]): readonly TextFile[] =>
    files.map((file) => (file.path === path ? { path, text } : file));
  return {
    context: context.path === path ? { path, text } : context,
    terms: put(terms),
    themes: put(themes),
    answerQueries: put(answerQueries),
    shapes: put(shapes),
    ruleQueries: put(ruleQueries),
    versioned: put(versioned),
  };
}
