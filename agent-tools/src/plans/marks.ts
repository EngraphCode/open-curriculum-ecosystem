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
import { partRelationships } from './run-facts.js';
import {
  PLAN,
  PLAN_BASE,
  PLANNING,
  RDF_TYPE,
  RDFS_LABEL,
  RDFS_SUB_PROPERTY_OF,
} from './vocabulary.js';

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
  'frontMatterCommentCount',
  'tickedBoxCount',
);
/** Which text this is, and who agreed to it. The plan's own id is left out too, as an address. */
const OF_THE_TEXT = ofPlan('hasVersion', 'hasAgreement');
const STATE = `${PLAN}state`;
/** What may change in a plan that is agreed: its state, and which requests it answers. */
const NOT_AGREED = ofPlan('state', 'answersRequest');
const TITLE = `${PLAN}pageHeading`;
const SUMMARY = `${PLAN}summary`;
/** What a plan that is only named may hold: its name, its parent, its place, its intent and the criteria that it advances. */
const OUTLINE: ReadonlySet<string> = new Set([
  RDF_TYPE,
  ...ofPlan('title', 'pageHeading', 'serves', 'restores', 'place', 'intent', 'advances'),
]);

/** What the ontology says of the statements that the marks are made from. */
export interface MarkTerms {
  /** The relationships by which a plan holds a part. */
  readonly holding: ReadonlySet<string>;
  /** The property of each section of the page, by the section's heading. */
  readonly sections: ReadonlyMap<string, string>;
}

/** Read from the terms of the ontology what the marks are made by. */
export function markTermsOf(terms: readonly Quad[]): MarkTerms {
  const sections = new Set(
    terms
      .filter(
        ({ predicate, object }) =>
          predicate.value === RDFS_SUB_PROPERTY_OF && object.value === `${PLAN}section`,
      )
      .map(({ subject }) => subject.value),
  );
  const labels = terms.filter(
    ({ subject, predicate }) => predicate.value === RDFS_LABEL && sections.has(subject.value),
  );
  return {
    holding: partRelationships(terms),
    sections: new Map(labels.map(({ subject, object }) => [object.value, subject.value])),
  };
}

/** The marks of a plan, or of a part of one. */
export interface Marks {
  /**
   * Of the text. That of a plan is of all but its own `id`, `version` and `agreed`, and that of a
   * job card of all but its `state` too, the text of its parts included. That of a part is of what the part itself says, but for its own `id`: a part
   * that it holds is named there by its id, and has a mark of its own.
   */
  readonly text: string;
  /** That of what an agreement to a plan covers: its text without its `state` and its `requests`. A part has none. */
  readonly agreement?: string;
  /** That of what a plan holds that is only named. A part has none. */
  readonly outline?: string;
}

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
    const page = this.#pageOf(address);
    const ofThePage = new Set(page.map(([property]) => property));
    const own = this.#of(address).filter(
      ({ predicate: { value } }) => isWanted(value) && !ofThePage.has(value) && value !== SUMMARY,
    );
    const shown = page.filter(([property]) => isWanted(property));
    return digestOf([this.#said(own, address), shown]);
  }

  /** The form of each part of the page that has anything in it, by its property, in the order of the page. */
  #pageOf(address: string): readonly (readonly [property: string, form: string])[] {
    const page = this.#pages.get(address);
    if (page === undefined) {
      return [];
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
    return [...above.filter(([, form]) => form !== ''), ...known];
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

  #said(statements: readonly Quad[], root: string): readonly string[] {
    return statements.map((one) => JSON.stringify(this.#saidIn(one, root))).toSorted(inOrder);
  }

  #saidIn(statement: Quad, root: string): readonly unknown[] {
    const { predicate, object } = statement;
    if (object.termType === 'Literal') {
      const { value, datatype, language } = object;
      return [predicate.value, value, datatype.value, language];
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

const JOB_CARD = `${PLAN}JobCard`;

/** Give the marks of one plan or record, by what is left out of each. */
function marksOfWhole(address: string, marker: Marker): Marks {
  // A job card is the same card when it is done, and its id is made from the mark of its text.
  const isCard = marker.isOf(address, JOB_CARD);
  return {
    text: marker.markOf(address, (property) => isSaid(property) && !(isCard && property === STATE)),
    agreement: marker.markOf(address, (property) => isSaid(property) && !NOT_AGREED.has(property)),
    outline: marker.markOf(address, (property) => OUTLINE.has(property)),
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
