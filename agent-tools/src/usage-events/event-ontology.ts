/**
 * The usage events ontology, from its files to what an event is checked with.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import type { JsonLdContext } from '@oaknational/graph-core/jsonld';
import type { Quad } from '@oaknational/graph-core/term';
import { parseTurtle } from '@oaknational/graph-ingest/turtle';
import { check, type RuleQuery } from '@oaknational/graph-validate';
import { err, ok, type Result } from '@oaknational/result';

import { getJsonValue, isJsonObject, parseJsonTextResult } from '../core/json.js';
import { noRuleIn, type CouldNotRunError } from '../plans/command-result.js';
import {
  LEFT_BY_MACOS,
  readOne,
  readTree,
  type PlanFileSystem,
  type ReadError,
  type TextFile,
} from '../plans/file-system.js';
import { RULE_BASE } from './vocabulary.js';

/** Where the ontology is, from the repository's root. */
export const ONTOLOGY_FOLDER = '.agent/ontologies/usage-events';

const QUERY_ENDING = '.rq';

/** The ontology, read once for any number of events. */
export interface EventOntology {
  readonly context: JsonLdContext;
  /** What each word means, the roles among them. The rules read each closed list from here. */
  readonly terms: readonly Quad[];
  readonly shapes: readonly Quad[];
  readonly ruleQueries: readonly RuleQuery[];
}

/** An object is taken for a context here, and the JSON-LD processor judges what is in it. */
function isContext(value: unknown): value is JsonLdContext {
  return isJsonObject(value);
}

function readContext({ path: file, text }: TextFile): Result<JsonLdContext, CouldNotRunError> {
  const json = parseJsonTextResult(text, file);
  if (!json.ok) {
    return err({ name: 'bad-context', message: json.error.message });
  }
  const context = isJsonObject(json.value) ? getJsonValue(json.value, '@context') : undefined;
  return isContext(context)
    ? ok(context)
    : err({ name: 'bad-context', message: `${file} has no @context that is an object.` });
}

function readTurtle(files: readonly TextFile[]): Result<readonly Quad[], CouldNotRunError> {
  const quads: Quad[] = [];
  for (const { path: file, text } of files) {
    const parsed = parseTurtle(text);
    if (!parsed.ok) {
      const { error } = parsed;
      const why =
        error.kind === 'turtle-syntax'
          ? error.message
          : `a ${error.termType} cannot be the ${error.position} of a statement`;
      return err({ name: 'bad-turtle', message: `${file}: ${why}` });
    }
    quads.push(...parsed.value.dataset);
  }
  return ok(quads);
}

/** A query has the name of its file. */
function toRuleQuery({ path: file, text }: TextFile): RuleQuery {
  return { rule: `${RULE_BASE}${path.posix.basename(file, QUERY_ENDING)}`, text };
}

/** Read a folder of rules. What is no rule there is refused, since it may be one under another ending. */
async function readRules(
  fileSystem: PlanFileSystem,
  folder: string,
  ending: string,
): Promise<Result<readonly TextFile[], CouldNotRunError>> {
  const files = await readTree(
    fileSystem,
    folder,
    (name) => name.endsWith(ending),
    (name) =>
      name === LEFT_BY_MACOS ? undefined : `is no rule: each file there ends in ${ending}.`,
  );
  return files.ok && files.value.length === 0 ? err(noRuleIn(folder)) : files;
}

/** Read the files of these names, and stop at the first that cannot be read. */
async function readNamed(
  fileSystem: PlanFileSystem,
  folder: string,
  names: readonly string[],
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
 * Run the rules over the terms alone, with no event.
 *
 * Whatever is wrong with the rules themselves is said here in full. Once there
 * is an event, what an engine says is not passed on, since it can quote a value.
 */
async function tryRules(ontology: EventOntology): Promise<Result<EventOntology, CouldNotRunError>> {
  const { terms, shapes, ruleQueries } = ontology;
  const tried = await check({ data: terms, shapes, ruleQueries, values: {} });
  return tried.ok ? ok(ontology) : tried;
}

/** Read the ontology of the repository at `cwd`. */
export async function readEventOntology(
  cwd: string,
  fileSystem: PlanFileSystem,
): Promise<Result<EventOntology, CouldNotRunError>> {
  const folder = path.join(cwd, ONTOLOGY_FOLDER);
  const contextFile = await readOne(fileSystem, folder, 'context.jsonld');
  const context = contextFile.ok ? readContext(contextFile.value) : contextFile;
  if (!context.ok) {
    return context;
  }
  const termFiles = await readNamed(fileSystem, folder, ['usage-events.ttl', 'roles.ttl']);
  const terms = termFiles.ok ? readTurtle(termFiles.value) : termFiles;
  if (!terms.ok) {
    return terms;
  }
  const shapeFiles = await readRules(fileSystem, path.join(folder, 'shapes'), '.ttl');
  const shapes = shapeFiles.ok ? readTurtle(shapeFiles.value) : shapeFiles;
  if (!shapes.ok) {
    return shapes;
  }
  const queries = await readRules(fileSystem, path.join(folder, 'queries', 'form'), QUERY_ENDING);
  return queries.ok
    ? tryRules({
        context: context.value,
        terms: terms.value,
        shapes: shapes.value,
        ruleQueries: queries.value.map(toRuleQuery),
      })
    : queries;
}
