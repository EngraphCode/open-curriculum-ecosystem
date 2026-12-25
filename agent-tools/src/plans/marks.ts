/**
 * The marks by which a changed plan is known, and a changed part of one.
 *
 * They are worked out from the statements that the loader makes of a plan, its page's sections
 * among them, and from nothing else. So the order and the layout in which the front matter was
 * typed make no difference, and nothing that a rule can read of the text is left out unless it is
 * named here.
 *
 * @packageDocumentation
 */

import { createHash } from 'node:crypto';

import { literal, namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { Quad } from '@oaknational/graph-core/term';
import type { FrontMatterGraph } from '@oaknational/graph-ingest/front-matter';

import { inOrder } from './in-order.js';
import { partRelationships } from './run-facts.js';
import { PLAN, PLANNING, RDF_TYPE, RDFS_SUB_PROPERTY_OF } from './vocabulary.js';

const DIGITS = 15;

const ofPlan = (...names: readonly string[]): ReadonlySet<string> =>
  new Set(names.map((name) => PLAN + name));

/** What the loader says of a file and its text, and no author typed. */
const OF_THE_FILE = ofPlan(
  'readFrom',
  'filePath',
  'idBefore',
  'lineCount',
  'characterCount',
  'frontMatterCount',
  'contentMark',
  'substanceMark',
);
/** Which text this is, and who agreed to it. The plan's own id is left out too, as an address. */
const OF_THE_TEXT = ofPlan('hasVersion', 'hasAgreement');
const STATE = ofPlan('state');
/** What a plan that is only named may hold: its name, its parent, its place, its intent and the criteria that it advances. */
const OUTLINE: ReadonlySet<string> = new Set([
  RDF_TYPE,
  ...ofPlan('title', 'pageHeading', 'serves', 'restores', 'place', 'intent', 'advances'),
]);

/** What the ontology says of the statements that the marks are made from. */
export interface MarkTerms {
  /** The relationships by which a plan holds a part. */
  readonly holding: ReadonlySet<string>;
  /** The properties whose value is text of the page, in which a formatter may change the white space. */
  readonly ofThePage: ReadonlySet<string>;
}

/** Read from the terms of the ontology what the marks are made by. */
export function markTermsOf(terms: readonly Quad[]): MarkTerms {
  const sections = terms
    .filter(
      ({ predicate, object }) =>
        predicate.value === RDFS_SUB_PROPERTY_OF && object.value === `${PLAN}section`,
    )
    .map(({ subject }) => subject.value);
  return {
    holding: partRelationships(terms),
    ofThePage: new Set([...sections, ...ofPlan('summary', 'pageHeading')]),
  };
}

/** The marks of a plan, or of a part of one. */
export interface Marks {
  /**
   * Of the text. That of a plan is of all but its own `id`, `version` and `agreed`, the text of its
   * parts included. That of a part is of what the part itself says, but for its own `id`: a part
   * that it holds is named there by its id, and has a mark of its own.
   */
  readonly text: string;
  /**
   * The marks that an agreement to a plan may carry: of its text without its `state`, and of what
   * its outline holds. A part has none.
   */
  readonly agreement: readonly string[];
}

const digestOf = (said: unknown): string =>
  createHash('sha256').update(JSON.stringify(said), 'utf8').digest('hex').slice(0, DIGITS);

/** The loader gives every plan a summary, and an empty one where its page has none. */
const isNoSummary = ({ predicate, object }: Quad): boolean =>
  predicate.value === `${PLAN}summary` && object.value === '';

const withEvenSpace = (text: string): string => text.replaceAll(/\s+/gu, ' ').trim();

/** Works out the marks of what the loader has made into statements. */
class Marker {
  readonly #statements = new Map<string, Quad[]>();
  readonly #terms: MarkTerms;
  /** The address of every plan and record, and of no part. */
  readonly wholes: ReadonlySet<string>;

  constructor(quads: readonly Quad[], terms: MarkTerms) {
    this.#terms = terms;
    this.wholes = new Set(
      quads
        .filter(({ predicate }) => predicate.value === `${PLAN}readFrom`)
        .map(({ subject }) => subject.value),
    );
    for (const one of quads) {
      const held = this.#statements.get(one.subject.value) ?? [];
      held.push(one);
      this.#statements.set(one.subject.value, held);
    }
  }

  /** Whether a statement says that a plan or a part holds a part, and not only an address, such as a version. */
  isHolding({ predicate, object }: Quad): boolean {
    return (
      this.#terms.holding.has(predicate.value) &&
      this.#statements.has(object.value) &&
      !this.wholes.has(object.value)
    );
  }

  /** Give the mark of what is said of an address, in the statements that are wanted. */
  markOf(address: string, isWanted: (property: string) => boolean): string {
    const own = this.#of(address).filter(
      (one) => isWanted(one.predicate.value) && !isNoSummary(one),
    );
    return digestOf(this.#said(own, address));
  }

  #of(address: string): readonly Quad[] {
    return this.#statements.get(address) ?? [];
  }

  #said(statements: readonly Quad[], root: string): readonly string[] {
    return statements.map((one) => JSON.stringify(this.#saidIn(one, root))).toSorted(inOrder);
  }

  #saidIn(statement: Quad, root: string): readonly unknown[] {
    const { predicate, object } = statement;
    if (object.termType === 'Literal') {
      const { value, datatype, language } = object;
      const said = this.#terms.ofThePage.has(predicate.value) ? withEvenSpace(value) : value;
      return [predicate.value, said, datatype.value, language];
    }
    if (object.termType === 'BlankNode') {
      // A nameless node, as in a list, has another name at each reading.
      return [predicate.value, this.#said(this.#of(object.value), root)];
    }
    return this.isHolding(statement) && this.wholes.has(root)
      ? [predicate.value, object.value, this.#said(this.#of(object.value), root)]
      : [predicate.value, object.value === root ? '' : object.value];
  }
}

/** Whether a property says what a plan is, and not which text it is, who agreed to it or how its file is. */
const isSaid = (property: string): boolean =>
  !OF_THE_FILE.has(property) && !OF_THE_TEXT.has(property);

/** Give the marks of one plan or record, by what is left out of each. */
function marksOfWhole(address: string, marker: Marker): Marks {
  return {
    text: marker.markOf(address, isSaid),
    agreement: [
      marker.markOf(address, (property) => isSaid(property) && !STATE.has(property)),
      marker.markOf(address, (property) => OUTLINE.has(property)),
    ],
  };
}

/**
 * Give the marks of every plan and of every part of one, by its address.
 *
 * It takes what the loader gives, before anything is added to it. What the program adds, such as
 * the class of a part, is no text of the plan, and would give an unchanged part another mark. The
 * plans of today and those of the main branch are both marked here, so that the marks compare.
 */
export function marksOf(
  { quads }: Pick<FrontMatterGraph, 'quads'>,
  terms: MarkTerms,
): ReadonlyMap<string, Marks> {
  const marker = new Marker(quads, terms);
  const parts = quads.filter((one) => marker.isHolding(one)).map(({ object }) => object.value);
  return new Map([
    ...[...marker.wholes].map((address) => [address, marksOfWhole(address, marker)] as const),
    ...parts.map(
      (address) => [address, { text: marker.markOf(address, () => true), agreement: [] }] as const,
    ),
  ]);
}

/** Say the marks, each set of them of a node beside the plan or the part, which has no field for them. */
export function markFacts(marks: ReadonlyMap<string, Marks>): readonly Quad[] {
  return [...marks].flatMap(([address, { text, agreement }], index) => {
    const beside = namedNode(`${PLANNING}/mark/${String(index + 1)}`);
    const says = (property: string, mark: string): Quad =>
      quad(beside, namedNode(PLAN + property), literal(mark));
    return [
      quad(beside, namedNode(RDF_TYPE), namedNode(`${PLAN}Mark`)),
      quad(beside, namedNode(`${PLAN}markOf`), namedNode(address)),
      says('textMark', text),
      ...agreement.map((mark) => says('agreementMark', mark)),
    ];
  });
}
