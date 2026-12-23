/**
 * What the front-matter loader takes and gives, and what its parts hand to
 * each other.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';

/** One file, as its caller read it. */
export interface PlanText {
  /** The name given to the root that the file was read from. */
  readonly repository: string;
  /** The file's path from that root. It is passed through and never read. */
  readonly path: string;
  readonly text: string;
}

export interface FrontMatterOptions {
  /** The text of a JSON-LD document whose `@context` maps the fields to their terms. */
  readonly context: string;
  /** The address under which each plan stands, by its `id`. It ends in a slash. */
  readonly base: string;
  /** Every level-two heading that any plan may have. Each is a term of the context. */
  readonly headings: readonly string[];
}

/** Where a subject was written. */
export interface PlanOrigin {
  readonly repository: string;
  readonly path: string;
}

export interface FrontMatterGraph {
  readonly quads: readonly Quad[];
  /**
   * The file of every subject, and of every part that is only pointed to, by
   * its value. A nameless part is among them, by its label. The labels are
   * unique in one graph, and differ from one run to the next.
   */
  readonly origins: ReadonlyMap<string, PlanOrigin>;
}

/**
 * A fault in what the loader was given. `bad-context` belongs to no file and
 * is returned alone.
 */
export type FrontMatterError =
  { readonly name: 'bad-context'; readonly message: string } | (PlanFault & PlanOrigin);

/**
 * Every fault that belongs to one file.
 *
 * `bad-value` is a value left empty, an empty list that would leave no trace,
 * one that YAML or the processor would change or cut short, a date or a time
 * that there is not, a time without a zone, or text that cannot be an address where the context asks
 * for one. A value that reads back as typed and is of the wrong kind, such as
 * `1234567` for a name, is not refused here: it reaches the graph as a number,
 * for the field's own rule to refuse.
 *
 * `links-nowhere` is a link by id to a plan, or to a part of one, that no file
 * gives. Text that is no such id is not taken for a broken link.
 *
 * `unclosed-marker` is a generated list, a fenced block or a comment without
 * its end.
 */
export type PlanFileErrorName =
  | 'no-front-matter'
  | 'bad-front-matter'
  | 'bad-id'
  | 'duplicate-id'
  | 'unknown-key'
  | 'program-key'
  | 'heading-as-field'
  | 'bad-value'
  | 'links-nowhere'
  | 'unknown-heading'
  | 'repeated-heading'
  | 'unclosed-marker';

/** A fault in one file, before the file is named beside it. */
export interface PlanFault {
  readonly name: PlanFileErrorName;
  readonly message: string;
  /** The field, the heading or the id at fault, where there is one. */
  readonly key?: string;
}

/** One value of the front matter, as its author typed it. */
export type FrontMatterNode = FrontMatterScalar | FrontMatterList | FrontMatterMap;

export interface FrontMatterScalar {
  readonly kind: 'scalar';
  /** The line of the file on which the value starts, counted from 1. */
  readonly line: number;
  readonly value: string | number | boolean;
}

export interface FrontMatterList {
  readonly kind: 'list';
  /** The line of the file on which the list starts, counted from 1. */
  readonly line: number;
  readonly items: readonly FrontMatterNode[];
}

export interface FrontMatterMap {
  readonly kind: 'map';
  readonly fields: readonly FrontMatterField[];
}

export interface FrontMatterField {
  readonly key: string;
  /** The line of the file, counted from 1. */
  readonly line: number;
  readonly value: FrontMatterNode;
}
