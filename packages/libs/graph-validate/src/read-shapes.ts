/**
 * Reads a graph of shapes, from each shape with a target to all that it leads
 * to, and refuses the graph unless every word of SHACL in it was read.
 *
 * A rule that its author believes is running, and that checks nothing, is worse
 * than no rule.
 */

import { err, ok, type Result } from '@oaknational/result';
import { Store, type Quad } from 'n3';

import { imported, refuseSparql } from './foreign-shapes.js';
import { askedOfStatements } from './shape-kinds.js';
import { readList, readPath } from './shape-lists.js';
import { nameOf, type ShapeNode } from './shape-names.js';
import { usesItself } from './shape-rings.js';
import { demands, isShacl, isTarget, rowOf, sh, type Row } from './shape-table.js';
import type { GraphError } from './types.js';

const RDF_TYPE = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type';
const RDFS = 'http://www.w3.org/2000/01/rdf-schema#';
const DCTERMS_IDENTIFIER = 'http://purl.org/dc/terms/identifier';

/** What a shape may say that is no word of SHACL: what it is, and the id that it keeps. */
const PLAIN: ReadonlySet<string> = new Set([
  RDF_TYPE,
  `${RDFS}label`,
  `${RDFS}comment`,
  DCTERMS_IDENTIFIER,
]);

/** What the reading has come to. */
interface Reading {
  readonly shapes: Store;
  /** The statements that have been read. */
  readonly read: Store;
  /** The shapes that have been met, in the order in which they are read. */
  readonly met: Map<string, ShapeNode>;
}

function show(term: Quad['object']): string {
  return term.termType === 'BlankNode' ? 'a node with no address' : `"${term.value}"`;
}

/** What is wrong with a shape, with the shape it is about. */
function fault(shapes: Store, shape: ShapeNode, said: string): string {
  return `${nameOf(shapes, shape)} ${said}`;
}

/** Meet a shape, to be read in its turn. */
function meet({ met }: Reading, term: Quad['object']): boolean {
  if (term.termType !== 'NamedNode' && term.termType !== 'BlankNode') {
    return false;
  }
  met.set(term.id, met.get(term.id) ?? term);
  return true;
}

/** Read one value, and say what it had to be where it is something else. */
function readValue(reading: Reading, term: Quad['object'], { value }: Row): string | undefined {
  if (value === 'path') {
    const said =
      'a path: a property, sh:inversePath of one, or a list of those, in which sh:zeroOrMorePath of a property may stand';
    return readPath(reading.shapes, term, reading.read) ? undefined : said;
  }
  if (value === 'shape') {
    return meet(reading, term) ? undefined : 'a shape';
  }
  return value.holds(term) ? undefined : value.said;
}

/** Read the value of a term, or each member of it where it is a list. */
function readValues(reading: Reading, term: Quad['object'], row: Row): string | undefined {
  const members = row.list === true ? readList(reading.shapes, term) : [term];
  if (members === undefined) {
    return 'a list that holds something, and that ends';
  }
  for (const member of members) {
    const said = readValue(reading, member, row);
    if (said !== undefined) {
      return row.list === true ? `a list, and each of its members ${said}` : said;
    }
  }
  return undefined;
}

/** Say what is wrong with a term beside the others that a shape holds. */
function misplaced(row: Row, count: number, holds: (name: string) => boolean): string | undefined {
  if (count > 1 && row.many !== true) {
    return 'more than one time. Write it one time.';
  }
  if (row.notByPath !== undefined && holds('path')) {
    return `beside its sh:path. ${row.notByPath}`;
  }
  const missing = row.needs?.find((names) => !names.some(holds));
  return missing && `and not sh:${missing.join(' or sh:')}, which it needs.`;
}

function readStatement(reading: Reading, shape: ShapeNode, quad: Quad): string | undefined {
  const { predicate, object } = quad;
  const row = rowOf(predicate.value);
  if (row === undefined) {
    return `holds ${predicate.value}, which is not supported here on a shape.`;
  }
  const count = (term: string): number => reading.shapes.countQuads(shape, term, null, null);
  const place = misplaced(row, count(predicate.value), (name) => count(sh(name)) > 0);
  if (place !== undefined) {
    return `holds ${predicate.value} ${place}`;
  }
  const said = readValues(reading, object, row);
  if (said !== undefined) {
    return `has ${show(object)} as its ${predicate.value}. It has to be ${said}.`;
  }
  reading.read.addQuad(quad);
  return undefined;
}

/** Say what is wrong with the type of a shape, beside its path. */
function misformed({ shapes, read }: Reading, shape: ShapeNode): string | undefined {
  const isA = (type: string): boolean => shapes.countQuads(shape, RDF_TYPE, sh(type), null) > 0;
  const hasPath = shapes.countQuads(shape, sh('path'), null, null) > 0;
  const isProperty =
    isA('PropertyShape') || shapes.countQuads(null, sh('property'), shape, null) > 0;
  if (isProperty && !hasPath) {
    return 'is a property shape and has no sh:path. Give it one.';
  }
  if (isA('NodeShape') && hasPath) {
    return 'is a sh:NodeShape and has a sh:path. Make it a sh:PropertyShape.';
  }
  for (const type of ['NodeShape', 'PropertyShape'].map(sh)) {
    read.addQuads(shapes.getQuads(shape, RDF_TYPE, type, null));
  }
  return undefined;
}

/** Say that a shape is not there, or that it demands nothing. */
function idle(shapes: Store, shape: ShapeNode): string | undefined {
  const said = shapes.getQuads(shape, null, null, null);
  if (said.length === 0) {
    return 'is used, and is not among the shapes. Hand it over with them, or mend its name.';
  }
  return said.some(demands)
    ? undefined
    : 'demands nothing of a node. If it is there so that a closed shape allows a field, name the field in the sh:ignoredProperties of that shape.';
}

/** Read a shape, and say all that is wrong with it. */
function readShape(reading: Reading, shape: ShapeNode): readonly string[] {
  const { shapes } = reading;
  const nothing = idle(shapes, shape);
  const faults = [
    ...shapes
      .getQuads(shape, null, null, null)
      .filter(({ predicate }) => !PLAIN.has(predicate.value))
      .map((quad) => readStatement(reading, shape, quad)),
    // A shape that is not there has no form either.
    nothing ?? misformed(reading, shape),
  ];
  return faults.flatMap((said) => (said === undefined ? [] : [fault(shapes, shape, said)]));
}

/** The shapes with a target. A shape that is also a class has its members. */
function findRoots(shapes: Store): readonly ShapeNode[] {
  const isClass = (node: ShapeNode): boolean =>
    shapes.countQuads(node, RDF_TYPE, `${RDFS}Class`, null) > 0;
  const roots = new Map<string, ShapeNode>();
  for (const { subject, predicate, object } of shapes.getQuads(null, null, null, null)) {
    const isTyped = object.value === sh('NodeShape') || object.value === sh('PropertyShape');
    if (isTarget(predicate.value) || (isTyped && isClass(subject))) {
      roots.set(subject.id, subject);
    }
  }
  return [...roots.values()];
}

/** Whether a statement speaks of SHACL, or was meant to. */
function speaksOfShapes({ subject, predicate, object }: Quad): boolean {
  const isWord = [subject, predicate, object].some(
    ({ termType, value }) => termType === 'NamedNode' && isShacl(value),
  );
  return isWord || (predicate.value === RDF_TYPE && /(?:Node|Property)Shape$/.test(object.value));
}

/** Say which statement speaks of SHACL and was not read. */
function unread({ shapes, read }: Reading): readonly string[] {
  const left = shapes
    .getQuads(null, null, null, null)
    .find((quad) => speaksOfShapes(quad) && !read.has(quad));
  return left === undefined
    ? []
    : [
        fault(
          shapes,
          left.subject,
          `says ${left.predicate.value} ${show(left.object)}, which nothing here would read: no shape with a target leads to it, or SHACL has no such word there. A rule needs a target, such as sh:targetClass.`,
        ),
      ];
}

/** Name each shape on which the engine might never come to an end. */
function endless({ shapes, met }: Reading): readonly string[] {
  return [...met.values()]
    .filter((shape) => usesItself(shapes, shape))
    .map((shape) =>
      fault(
        shapes,
        shape,
        'leads back to itself, so on data that does so too it would never end. Write its steps out, or make the rule a query.',
      ),
    );
}

/** Walk from the shapes with a target, and say all that is wrong. */
function findFaults(shapes: Store, roots: readonly ShapeNode[]): readonly string[] {
  const met = new Map(roots.map((shape) => [shape.id, shape]));
  const reading: Reading = { shapes, read: new Store(), met };
  const faults = [...imported(shapes)];
  // A map gives the entries that are added while it is walked, each one time.
  for (const shape of met.values()) {
    for (const said of readShape(reading, shape)) {
      faults.push(said);
    }
  }
  // A shape is followed to the shapes it uses only once each is known to be one.
  const left =
    faults.length > 0 ? faults : [...endless(reading), ...askedOfStatements(shapes, met.values())];
  if (left.length > 0) {
    return left;
  }
  return roots.length === 0 && shapes.size > 0
    ? [...unread(reading), 'The graph of shapes holds no rule.']
    : unread(reading);
}

/**
 * Read a graph of shapes, and return those with a target, or every fault in
 * them, each on a line of the message.
 */
export function readShapes(shapes: Store): Result<readonly ShapeNode[], GraphError> {
  const sparql = refuseSparql(shapes);
  if (sparql !== undefined) {
    return err(sparql);
  }
  const roots = findRoots(shapes);
  const faults = findFaults(shapes, roots);
  return faults.length === 0
    ? ok(roots)
    : err({ name: 'unchecked-shape', message: faults.join('\n') });
}
