/**
 * Reads a graph of shapes, from each shape with a target to all that it leads
 * to, and refuses the graph unless every word of SHACL in it was read.
 *
 * A rule that its author believes is running, and that checks nothing, is worse
 * than no rule.
 */

import { err, ok, type Result } from '@oaknational/result';
import { Store, type Quad } from 'n3';

import { readList, readPath } from './shape-lists.js';
import { isShacl, isTarget, rowOf, sh, type Row } from './shape-table.js';
import type { GraphError } from './types.js';

const RDF_TYPE = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type';
const RDFS_CLASS = 'http://www.w3.org/2000/01/rdf-schema#Class';

/** A node of the shapes graph that is a shape. */
export type ShapeNode = Quad['subject'];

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

function nameOf(shape: ShapeNode): string {
  return shape.termType === 'NamedNode' ? `The shape ${shape.value}` : 'A shape with no address';
}

/** Refuse the two terms by which a shape would call on SPARQL. */
function refuseSparql(shapes: Store): GraphError | undefined {
  const [constraint] = shapes.getSubjects(sh('sparql'), null, null);
  if (constraint !== undefined) {
    return {
      name: 'sparql-in-shape',
      message: `${nameOf(constraint)} holds sh:sparql, which is not run here. Write the constraint as a rule query.`,
    };
  }
  const [target] = shapes.getSubjects(sh('target'), null, null);
  return (
    target && {
      name: 'target-in-shape',
      message: `${nameOf(target)} holds sh:target, which is not run here. Write sh:targetClass, sh:targetNode, sh:targetSubjectsOf or sh:targetObjectsOf, or write the rule as a rule query.`,
    }
  );
}

function fault(shape: ShapeNode, said: string): GraphError {
  return { name: 'unchecked-shape', message: `${nameOf(shape)} ${said}` };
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

function readStatement(reading: Reading, shape: ShapeNode, quad: Quad): GraphError | undefined {
  const { predicate, object } = quad;
  const row = rowOf(predicate.value);
  if (row === undefined) {
    return fault(shape, `holds ${predicate.value}, which is not supported here.`);
  }
  const count = (term: string): number => reading.shapes.countQuads(shape, term, null, null);
  const place = misplaced(row, count(predicate.value), (name) => count(sh(name)) > 0);
  if (place !== undefined) {
    return fault(shape, `holds ${predicate.value} ${place}`);
  }
  const said = readValues(reading, object, row);
  if (said !== undefined) {
    return fault(shape, `has ${show(object)} as its ${predicate.value}. It has to be ${said}.`);
  }
  reading.read.addQuad(quad);
  return undefined;
}

/** Whether a shape is one of these: a type it has, or a value of `sh:property`. */
function refuseForm({ shapes, read }: Reading, shape: ShapeNode): GraphError | undefined {
  const isA = (type: string): boolean => shapes.countQuads(shape, RDF_TYPE, sh(type), null) > 0;
  const hasPath = shapes.countQuads(shape, sh('path'), null, null) > 0;
  const isProperty =
    isA('PropertyShape') || shapes.countQuads(null, sh('property'), shape, null) > 0;
  if (isProperty && !hasPath) {
    return fault(shape, 'is a property shape and has no sh:path. Give it one.');
  }
  if (isA('NodeShape') && hasPath) {
    return fault(shape, 'is a sh:NodeShape and has a sh:path. Make it a sh:PropertyShape.');
  }
  for (const type of ['NodeShape', 'PropertyShape'].map(sh)) {
    read.addQuads(shapes.getQuads(shape, RDF_TYPE, type, null));
  }
  return undefined;
}

/** Whether a statement of a shape demands anything of a node. */
function demands({ predicate, object }: Quad): boolean {
  const row = rowOf(predicate.value);
  const isOff = predicate.value === sh('closed') && object.value === 'false';
  return row !== undefined && row.quiet !== true && !isOff;
}

function readShape(reading: Reading, shape: ShapeNode): GraphError | undefined {
  const said = reading.shapes
    .getQuads(shape, null, null, null)
    .filter(({ predicate }) => isShacl(predicate.value));
  for (const quad of said) {
    const refusal = readStatement(reading, shape, quad);
    if (refusal !== undefined) {
      return refusal;
    }
  }
  return said.some(demands)
    ? refuseForm(reading, shape)
    : fault(shape, 'is not among the shapes, or demands nothing of a node.');
}

/** The shapes with a target. A shape that is also a class has its members. */
function findRoots(shapes: Store): readonly ShapeNode[] {
  const isClass = (node: ShapeNode): boolean =>
    shapes.countQuads(node, RDF_TYPE, RDFS_CLASS, null) > 0;
  const roots = new Map<string, ShapeNode>();
  for (const { subject, predicate, object } of shapes.getQuads(null, null, null, null)) {
    const isTyped = object.value === sh('NodeShape') || object.value === sh('PropertyShape');
    if (isTarget(predicate.value) || (isTyped && isClass(subject))) {
      roots.set(subject.id, subject);
    }
  }
  return [...roots.values()];
}

/** Refuse the first statement that speaks of SHACL and was not read. */
function refuseUnread({ shapes, read }: Reading): GraphError | undefined {
  const left = shapes
    .getQuads(null, null, null, null)
    .find(
      (quad) =>
        [quad.subject, quad.predicate, quad.object].some(
          ({ termType, value }) => termType === 'NamedNode' && isShacl(value),
        ) && !read.has(quad),
    );
  return (
    left &&
    fault(
      left.subject,
      `says ${left.predicate.value} ${show(left.object)}, which nothing here would read: no shape with a target leads to it, or SHACL has no such word there. A rule needs a target, such as sh:targetClass.`,
    )
  );
}

/**
 * Read a graph of shapes, and return those with a target.
 */
export function readShapes(shapes: Store): Result<readonly ShapeNode[], GraphError> {
  const sparql = refuseSparql(shapes);
  if (sparql !== undefined) {
    return err(sparql);
  }
  const roots = findRoots(shapes);
  const met = new Map(roots.map((shape) => [shape.id, shape]));
  const reading: Reading = { shapes, read: new Store(), met };
  // A map gives the entries that are added while it is walked, each one time.
  for (const shape of met.values()) {
    const refusal = readShape(reading, shape);
    if (refusal !== undefined) {
      return err(refusal);
    }
  }
  const unread = refuseUnread(reading);
  if (unread !== undefined) {
    return err(unread);
  }
  return roots.length === 0 && shapes.size > 0
    ? err({ name: 'unchecked-shape', message: 'The graph of shapes holds no rule.' })
    : ok(roots);
}
