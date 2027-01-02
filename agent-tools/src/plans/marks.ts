/**
 * The marks by which a changed plan is known, and a changed part of one.
 *
 * They are worked out from the statements that the loader makes of a plan, its page's sections
 * among them, and from the form that it gives of what a reader sees of the page. So the order and
 * the layout in which the front matter was typed make no difference, and nor does how the page's
 * Markdown was typed. Nor does the way in which a line ends in any text, since git may give a file
 * the line ends of Windows. Nothing else is left out unless it is named here.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';
import {
  markOfExactText,
  type FrontMatterGraph,
  type PageForms,
} from '@oaknational/graph-ingest/front-matter';

import type { WithEntries } from './file-system.js';
import { inOrder } from './in-order.js';
import type { MarkTerms } from './mark-terms.js';
import { OF_THE_FILE, PLAN } from './vocabulary.js';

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
   * Of the text. That of a plan is of all but its own `id` and `version`, the text of its parts
   * and what its file says beside its page included, such as which entries its prose stands in. That of a part is of what the part itself says, but for its own `id`: a part
   * that it holds is named there by its id, and has a mark of its own.
   */
  readonly text: string;
  /** That of what an agreement to a plan covers, and of what the id of a job card is made from: its text without its `agreed`, its `state`, its `requests`, its `paused` and each `at_commit`. A part has none. */
  readonly agreement?: string;
  /** That of what an agreement to a plan covers, without its `checkpoints` and its `stages`. A part has none. */
  readonly outline?: string;
}

/** The parts of a page that have anything in them, each by its property. */
type PageParts = readonly (readonly [property: string, form: string])[];

const digestOf = (said: unknown): string => markOfExactText(JSON.stringify(said));

/** A text with each of its line ends as one sign, whichever its file has. */
const withOneLineEnd = (text: string): string => text.replaceAll(/\r\n?/gu, '\n');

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

  /** Give the mark of what is said of an address, in the statements that are wanted, and of what its file says beside its page. */
  markOf(address: string, isWanted: (property: string) => boolean, beside?: WithEntries): string {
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
      ...this.#besideOf(address, beside),
    ]);
  }

  /**
   * What a file says beside the page of its plan: each statement with what it is said of, in no order, and the
   * gains in theirs, in which the page has their texts. Nothing where there is none.
   */
  #besideOf(root: string, { setAside = [], gains = [] }: WithEntries = {}): readonly unknown[] {
    const nameOf = ({ termType, value }: Quad['subject'] | Quad['object']): unknown => {
      const id = value === root ? '' : this.#terms.names.ofObject('', value);
      return termType === 'BlankNode' ? [] : id;
    };
    const said = setAside.map((one) =>
      JSON.stringify([nameOf(one.subject), this.#saidIn(one, root, () => true)]),
    );
    return said.length + gains.length === 0
      ? []
      : [said.toSorted(inOrder), gains.map(({ object }) => nameOf(object))];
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
      return [field, withOneLineEnd(value), datatype.value, language];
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

/** Give the marks of one plan or record, by what is left out of each. */
function marksOfWhole(address: string, marker: Marker, beside?: WithEntries): Marks {
  const isAgreed = (property: string): boolean => marker.isAgreed(property);
  return {
    text: marker.markOf(address, isSaid, beside),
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
 *
 * @param besideOf - what the file of a plan says beside its page, by the address of the plan. A page of Markdown has nothing beside it.
 */
export function marksOf(
  graph: Pick<FrontMatterGraph, 'quads' | 'pages'>,
  terms: MarkTerms,
  besideOf: (plan: string) => WithEntries | undefined = () => undefined,
): ReadonlyMap<string, Marks> {
  const marker = new Marker(graph, terms);
  const parts = graph.quads
    .filter((one) => marker.isHolding(one))
    .map(({ object }) => object.value);
  return new Map([
    ...[...marker.wholes].map(
      (address) => [address, marksOfWhole(address, marker, besideOf(address))] as const,
    ),
    ...parts.map((address) => [address, { text: marker.markOf(address, () => true) }] as const),
  ]);
}
