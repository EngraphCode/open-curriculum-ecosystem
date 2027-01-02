/**
 * The marks by which a changed plan is known, and a changed part of one.
 *
 * They are worked out from the statements that the loader makes of a plan, its page's sections
 * among them, and from the form that it gives of what a reader sees of the page. So the order and
 * the layout in which the front matter was typed make no difference, and nor does how the page's
 * Markdown was typed. Nothing else is left out unless it is named here.
 *
 * @packageDocumentation
 */

import { literal, namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { Quad } from '@oaknational/graph-core/term';
import {
  markOfExactText,
  type FrontMatterGraph,
  type PageForms,
} from '@oaknational/graph-ingest/front-matter';

import { inOrder } from './in-order.js';
import type { MarkTerms } from './mark-terms.js';
import { OF_THE_FILE, PLAN, PLAN_BASE, PLANNING, RDF_TYPE } from './vocabulary.js';

const ofPlan = (...names: readonly string[]): ReadonlySet<string> =>
  new Set(names.map((name) => PLAN + name));

/** Which text this is, which is in no mark. The plan's own id is left out too, as an address. */
const OF_THE_TEXT = ofPlan('hasVersion');
/** Who agreed to it, which the version covers, and which no agreement covers itself. */
const HAS_AGREEMENT = `${PLAN}hasAgreement`;
const TITLE = `${PLAN}pageHeading`;
const SUMMARY = `${PLAN}summary`;
/** What the outline mark leaves out of a plan, whatever its state. */
const NOT_IN_OUTLINE = ofPlan('hasCheckpoint', 'hasStage');

/** The marks of a plan, or of a part of one. */
export interface Marks {
  /**
   * Of the text. That of a plan is of all but its own `id` and `version`, and that of a
   * job card of all but its `agreed`, its `state`, its `requests`, each `at_commit` and a `paused` too, which no card may have, the text of its parts included. That of a part is of what the part itself says, but for its own `id`: a part
   * that it holds is named there by its id, and has a mark of its own.
   */
  readonly text: string;
  /** That of what an agreement to a plan covers: its text without its `agreed`, its `state`, its `requests`, its `paused` and each `at_commit`. A part has none. */
  readonly agreement?: string;
  /** That of what an agreement to a plan covers, without its `checkpoints` and its `stages`. A part has none. */
  readonly outline?: string;
}

/** The parts of a page that have anything in them, each by its property. */
type PageParts = readonly (readonly [property: string, form: string])[];

const digestOf = (said: unknown): string => markOfExactText(JSON.stringify(said));

/** Works out the marks of what the loader has made into statements. */
class Marker {
  readonly #statements = new Map<string, Quad[]>();
  readonly #terms: MarkTerms;
  readonly #pages: ReadonlyMap<string, PageForms>;
  /** The address of every plan and record, and of no part. */
  readonly wholes: ReadonlySet<string>;

  constructor({ quads, pages }: Pick<FrontMatterGraph, 'quads' | 'pages'>, terms: MarkTerms) {
    this.#terms = terms;
    this.#pages = pages;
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
    const { above, sections } = this.#pageOf(address);
    const ofThePage = new Set([...above, ...sections].map(([property]) => property));
    const own = this.#of(address).filter(
      ({ predicate: { value } }) => isWanted(value) && !ofThePage.has(value) && value !== SUMMARY,
    );
    const shown = (parts: PageParts): readonly string[] =>
      parts
        .filter(([property]) => isWanted(property))
        .map(([property, form]) => JSON.stringify([this.#terms.names.ofTerm(property), form]));
    // Each section stands under its own heading, so their order says nothing.
    const isSaidInPart = ({ predicate: { value } }: Quad): boolean =>
      !this.#terms.outsideAgreement.has(value) || isWanted(value);
    return digestOf([
      this.#said(own, address, isSaidInPart),
      shown(above),
      shown(sections).toSorted(inOrder),
    ]);
  }

  /** What stands above the sections of the page, and the sections. */
  #pageOf(address: string): { readonly above: PageParts; readonly sections: PageParts } {
    const page = this.#pages.get(address);
    if (page === undefined) {
      return { above: [], sections: [] };
    }
    const { title, summary, sections } = page;
    const known = sections.flatMap(({ heading, form }): readonly [string, string][] => {
      const property = this.#terms.sections.get(heading);
      return property === undefined ? [] : [[property, form]];
    });
    const above: readonly [string, string][] = [
      [TITLE, title],
      [SUMMARY, summary],
    ];
    return { above: above.filter(([, form]) => form !== ''), sections: known };
  }

  /** Whether an agreement to a plan covers a property, as the ontology says it. */
  isAgreed(property: string): boolean {
    return (
      isSaid(property) && property !== HAS_AGREEMENT && !this.#terms.outsideAgreement.has(property)
    );
  }

  /** Whether a plan is of a level. */
  isOf(address: string, level: string): boolean {
    return this.#of(address).some(
      ({ predicate, object }) => predicate.value === RDF_TYPE && object.value === level,
    );
  }

  #of(address: string): readonly Quad[] {
    return this.#statements.get(address) ?? [];
  }

  #said(
    statements: readonly Quad[],
    root: string,
    isSaidInPart: (statement: Quad) => boolean,
  ): readonly string[] {
    return statements
      .filter(isSaidInPart)
      .map((one) => JSON.stringify(this.#saidIn(one, root, isSaidInPart)))
      .toSorted(inOrder);
  }

  #saidIn(
    statement: Quad,
    root: string,
    isSaidInPart: (statement: Quad) => boolean,
  ): readonly unknown[] {
    const { predicate, object } = statement;
    const field = this.#terms.names.ofTerm(predicate.value);
    if (object.termType === 'Literal') {
      const { value, datatype, language } = object;
      return [field, value, datatype.value, language];
    }
    if (object.termType === 'BlankNode') {
      // A nameless node, as in a list, has another name at each reading.
      return [field, this.#said(this.#of(object.value), root, isSaidInPart)];
    }
    const id = this.#terms.names.ofObject(predicate.value, object.value);
    return this.isHolding(statement) && this.wholes.has(root)
      ? [field, id, this.#said(this.#of(object.value), root, isSaidInPart)]
      : [field, object.value === root ? '' : id];
  }
}

/** Whether a property says what a plan is, and not which text it is or how its file is. */
const isSaid = (property: string): boolean =>
  !OF_THE_FILE.has(property) && !OF_THE_TEXT.has(property);

const JOB_CARD = `${PLAN}JobCard`;

/** Give the marks of one plan or record, by what is left out of each. */
function marksOfWhole(address: string, marker: Marker): Marks {
  // A job card is the same card when it is done, and its id is made from the mark of its text.
  const isCard = marker.isOf(address, JOB_CARD);
  const isAgreed = (property: string): boolean => marker.isAgreed(property);
  return {
    text: marker.markOf(address, isCard ? isAgreed : isSaid),
    agreement: marker.markOf(address, isAgreed),
    outline: marker.markOf(
      address,
      (property) => isAgreed(property) && !NOT_IN_OUTLINE.has(property),
    ),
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
  graph: Pick<FrontMatterGraph, 'quads' | 'pages'>,
  terms: MarkTerms,
): ReadonlyMap<string, Marks> {
  const marker = new Marker(graph, terms);
  const parts = graph.quads
    .filter((one) => marker.isHolding(one))
    .map(({ object }) => object.value);
  return new Map([
    ...[...marker.wholes].map((address) => [address, marksOfWhole(address, marker)] as const),
    ...parts.map((address) => [address, { text: marker.markOf(address, () => true) }] as const),
  ]);
}

/**
 * Say the marks, each set of them of a node beside the plan or the part, which has no field for them.
 * The node is named by the id of what it marks, so it has one name today and on main.
 */
export function markFacts(marks: ReadonlyMap<string, Marks>): readonly Quad[] {
  return [...marks].flatMap(([address, { text, agreement, outline }]) => {
    const beside = namedNode(`${PLANNING}/mark/${address.slice(PLAN_BASE.length)}`);
    const says = (property: string, mark: string): Quad =>
      quad(beside, namedNode(PLAN + property), literal(mark));
    return [
      quad(beside, namedNode(RDF_TYPE), namedNode(`${PLAN}MarkOfPart`)),
      quad(beside, namedNode(`${PLAN}markOf`), namedNode(address)),
      says('textMark', text),
      ...(agreement === undefined ? [] : [says('agreementMark', agreement)]),
      ...(outline === undefined ? [] : [says('outlineMark', outline)]),
    ];
  });
}
