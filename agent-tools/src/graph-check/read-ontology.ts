/**
 * Reads an ontology from its files: its terms, its shapes, its relations and the queries that are its rules.
 *
 * What a file is for is told by its folder alone:
 *
 * - `shapes/`: SHACL shapes, as Turtle.
 * - `queries/relations/`: what is derived before the rules are run.
 * - `queries/answers/`: questions, which are no rules and are passed over.
 * - `queries/`, in any other folder: a rule each, which has the name of its file in the namespace of the shapes.
 * - `cases/`: examples, which are passed over.
 * - Every other Turtle file: terms, which the rules can ask for beside the files that are checked.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import type { NamedNode, Quad } from '@oaknational/graph-core/term';
import { literal, namedNode } from '@oaknational/graph-core/data-factory';
import {
  check,
  readyRelations,
  type QueryValues,
  type ReadyRelation,
  type RuleQuery,
  type Vocabulary,
} from '@oaknational/graph-validate';
import { err, map, mapErr, ok, type Result } from '@oaknational/result';

import { lastWord, readTurtle, type ReadFile } from './read-turtle.js';
import { OWN_RULES, type Finding, type OntologyError, type TextFile } from './types.js';

const RDF_TYPE = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type';
const OWL = 'http://www.w3.org/2002/07/owl#';
const NODE_SHAPE = 'http://www.w3.org/ns/shacl#NodeShape';
const NAMED_GRAPH = 'http://www.w3.org/ns/sparql-service-description#Graph';
const DATE_TIME = 'http://www.w3.org/2001/XMLSchema#dateTime';

/** An ontology that is ready to be used any number of times. */
export interface Ontology {
  readonly terms: readonly ReadFile[];
  readonly shapes: readonly Quad[];
  readonly rules: readonly RuleQuery[];
  readonly relations: readonly ReadyRelation[];
  /** The graph that the ontology declares for what the files held before. None where it declares none. */
  readonly before?: NamedNode;
  /** Each rule and each relation that cannot be run, whatever the files hold. */
  readonly notRun: readonly Finding[];
}

/** The values that a rule may ask for. */
export const valuesAt = (now: string): QueryValues => ({ now: literal(now, namedNode(DATE_TIME)) });

/** Say that a part of the ontology could not be run. */
export const notRun = (subject: string, files: readonly string[], why: string): Finding => ({
  rule: OWN_RULES.ruleNotRun,
  severity: 'error',
  subject,
  files,
  message: `This could not be run, so nothing is known of what it looks for. The ontology is at fault, or asks for what this program does not give. ${why}`,
});

/** What a file held when it was last read. The same file is read once, in however many ontologies it stands. */
const parsed = new WeakMap<TextFile, Result<ReadFile, OntologyError>>();

function parseOnce(file: TextFile): Result<ReadFile, OntologyError> {
  const known = parsed.get(file);
  if (known !== undefined) {
    return known;
  }
  const read = mapErr(readTurtle(file), (why): OntologyError => ({
    name: 'bad-ontology',
    message: `${file.path} of the ontology is no Turtle: ${why}`,
  }));
  parsed.set(file, read);
  return read;
}

function parseAll(files: readonly TextFile[]): Result<readonly ReadFile[], OntologyError> {
  const all: ReadFile[] = [];
  for (const file of files) {
    const read = parseOnce(file);
    if (!read.ok) {
      return read;
    }
    all.push(read.value);
  }
  return ok(all);
}

/** Every address that is declared to be of a type, or of any where none is given. */
const typed = (quads: readonly Quad[], type?: string): readonly string[] =>
  quads
    .filter(
      ({ subject, predicate, object }) =>
        predicate.value === RDF_TYPE &&
        subject.termType === 'NamedNode' &&
        (type === undefined || object.value === type),
    )
    .map(({ subject }) => subject.value);

/** The one thing in a list, whatever number of times it stands there. */
function oneOf(found: readonly string[], what: string): Result<string, OntologyError> {
  const [one, ...more] = new Set(found);
  return one !== undefined && more.length === 0
    ? ok(one)
    : err({
        name: 'bad-ontology',
        message: `The ontology has to have one ${what}, and has ${[...new Set(found)].join(' , ') || 'none'}.`,
      });
}

const namespaceOf = (address: string): string => address.slice(0, -lastWord(address).length);

/** Ask each rule of an empty graph, so that one that can never be run is found, and is named by itself. */
async function readRules(
  files: readonly TextFile[],
  namespace: string,
): Promise<Pick<Ontology, 'rules' | 'notRun'>> {
  const rules: RuleQuery[] = [];
  const faults: Finding[] = [];
  const values = valuesAt('2000-01-01T00:00:00Z');
  for (const { path, text } of files) {
    const query = { rule: namespace + posix.basename(path, '.rq'), text };
    const tried = await check({ data: [], shapes: [], ruleQueries: [query], values });
    if (tried.ok) {
      rules.push(query);
    } else {
      faults.push(notRun(query.rule, [path], tried.error.message));
    }
  }
  return { rules, notRun: faults };
}

/** Read each relation by itself, and then all together, since each has to come after those that make what it asks for. */
function readRelations(
  files: readonly TextFile[],
  vocabulary: Vocabulary,
): Pick<Ontology, 'relations' | 'notRun'> {
  const faults: Finding[] = [];
  const good = files.filter(({ path, text }) => {
    const ready = readyRelations([{ name: path, text }], vocabulary);
    if (!ready.ok) {
      faults.push(notRun(path, [path], ready.error.message));
    }
    return ready.ok;
  });
  const all = readyRelations(
    good.map(({ path, text }) => ({ name: path, text })),
    vocabulary,
  );
  return all.ok
    ? { relations: all.value, notRun: faults }
    : {
        relations: [],
        notRun: [
          ...faults,
          notRun(
            'queries/relations',
            good.map(({ path }) => path),
            all.error.message,
          ),
        ],
      };
}

/** The shapes, where they can be used. They lead to each other, so a fault in one stops them all. */
async function readShapes(
  files: readonly ReadFile[],
): Promise<Pick<Ontology, 'shapes' | 'notRun'>> {
  const shapes = files.flatMap(({ quads }) => quads);
  const tried = await check({ data: [], shapes, ruleQueries: [], values: {} });
  return tried.ok
    ? { shapes, notRun: [] }
    : {
        shapes: [],
        notRun: [
          notRun(
            'shapes',
            files.map(({ path }) => path),
            tried.error.message,
          ),
        ],
      };
}

/** The name of the graph for what the files held before, as the ontology declares it. */
function beforeIn(terms: readonly Quad[]): Result<Pick<Ontology, 'before'>, OntologyError> {
  const declared = typed(terms, NAMED_GRAPH);
  if (declared.length === 0) {
    return ok({});
  }
  const name = oneOf(declared, 'graph for what the files held before');
  return name.ok ? ok({ before: namedNode(name.value) }) : name;
}

/** The Turtle files of the ontology: its terms and its shapes. */
function readGraphs(
  files: readonly TextFile[],
): Result<Record<'terms' | 'shapes', readonly ReadFile[]>, OntologyError> {
  const graphs = files.filter(({ path }) => path.endsWith('.ttl') && !path.startsWith('cases/'));
  const isShapes = ({ path }: Pick<TextFile, 'path'>) => path.startsWith('shapes/');
  return map(parseAll(graphs), (read) => ({
    terms: read.filter((file) => !isShapes(file)),
    shapes: read.filter(isShapes),
  }));
}

const quadsOf = (files: readonly ReadFile[]): readonly Quad[] =>
  files.flatMap(({ quads }) => quads);

/** Read an ontology. */
export async function readOntology(
  files: readonly TextFile[],
): Promise<Result<Ontology, OntologyError>> {
  const graphs = readGraphs(files);
  if (!graphs.ok) {
    return graphs;
  }
  const terms = quadsOf(graphs.value.terms);
  const shapeNames = typed(quadsOf(graphs.value.shapes), NODE_SHAPE);
  const namespace = oneOf(shapeNames.map(namespaceOf), 'namespace for its shapes');
  if (!namespace.ok) {
    return namespace;
  }
  const before = beforeIn(terms);
  if (!before.ok) {
    return before;
  }
  const queries = files.filter(({ path }) => /^queries\/(?!answers\/).*\.rq$/u.test(path));
  const isRelation = ({ path }: TextFile) => path.startsWith('queries/relations/');
  const shapes = await readShapes(graphs.value.shapes);
  const { relations, notRun: notDerived } = readRelations(queries.filter(isRelation), {
    terms: new Set(typed(terms)),
    relations: new Set(typed(terms, `${OWL}ObjectProperty`)),
    texts: new Set(typed(terms, `${OWL}DatatypeProperty`)),
  });
  const rules = await readRules(
    queries.filter((query) => !isRelation(query)),
    namespace.value,
  );
  return ok({
    ...before.value,
    terms: graphs.value.terms,
    shapes: shapes.shapes,
    relations,
    rules: rules.rules,
    notRun: [...shapes.notRun, ...notDerived, ...rules.notRun],
  });
}
