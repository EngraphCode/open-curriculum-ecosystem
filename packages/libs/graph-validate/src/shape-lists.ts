/**
 * Reads the lists and the paths that shapes hold.
 */

import { DataFactory, type Quad, type Store } from 'n3';

import { sh } from './shape-table.js';

type Term = Quad['object'];

const RDF = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#';
const NIL = `${RDF}nil`;
const NOWHERE = DataFactory.namedNode(NIL);

/**
 * The members of a list, or `undefined` for one that is empty, is broken or comes
 * back to itself: the engine finds no fault for the first two, and never ends on the
 * last. A cell of a list may have an address, which changes nothing in what the list is.
 */
export function readList(shapes: Store, head: Term): readonly Term[] | undefined {
  const members: Term[] = [];
  const seen = new Set<string>();
  let node = head;
  while (node.value !== NIL) {
    const firsts = shapes.getObjects(node, `${RDF}first`, null);
    const rests = shapes.getObjects(node, `${RDF}rest`, null);
    const [[first], [rest]] = [firsts, rests];
    if (seen.has(node.id) || first === undefined || rest === undefined) {
      return undefined;
    }
    if (firsts.length + rests.length !== 2) {
      return undefined;
    }
    seen.add(node.id);
    members.push(first);
    node = rest;
  }
  return members.length === 0 ? undefined : members;
}

/** Whether a term is a cell of a list, well formed or not. */
export function isList(shapes: Store, term: Term): boolean {
  return ['first', 'rest'].some((part) => shapes.countQuads(term, RDF + part, null, null) > 0);
}

/** Whether a term is the address of a property, and not of a list. */
function isProperty(shapes: Store, term: Term): boolean {
  return term.termType === 'NamedNode' && term.value !== NIL && !isList(shapes, term);
}

/** Whether a term is one step: a property, or one of these on a property. */
function readStep(shapes: Store, term: Term, kinds: readonly string[], read: Store): boolean {
  if (term.termType !== 'BlankNode') {
    return isProperty(shapes, term);
  }
  const [step, ...others] = shapes.getQuads(term, null, null, null);
  if (step === undefined || others.length > 0 || !isProperty(shapes, step.object)) {
    return false;
  }
  read.addQuad(step);
  return kinds.map(sh).includes(step.predicate.value);
}

/**
 * Whether a term is a path that is supported here: a property, a property taken
 * backwards, or a sequence of those, in which a property may also be taken any
 * number of times.
 */
export function readPath(shapes: Store, term: Term, read: Store): boolean {
  if (!isList(shapes, term)) {
    return readStep(shapes, term, ['inversePath'], read);
  }
  const steps = readList(shapes, term) ?? [NOWHERE];
  return steps.every((step) => readStep(shapes, step, ['inversePath', 'zeroOrMorePath'], read));
}

/** One step of a path: the property that it takes, and how, where that is not straight on. */
interface Step {
  readonly property: string;
  /** The address of `sh:inversePath` or `sh:zeroOrMorePath`. */
  readonly way?: string;
}

/** The steps of a path that {@link readPath} has taken. */
export function stepsOf(shapes: Store, path: Term): readonly Step[] {
  return (readList(shapes, path) ?? [path]).map((term) => {
    const [step] = term.termType === 'BlankNode' ? shapes.getQuads(term, null, null, null) : [];
    return step === undefined
      ? { property: term.value }
      : { property: step.object.value, way: step.predicate.value };
  });
}
