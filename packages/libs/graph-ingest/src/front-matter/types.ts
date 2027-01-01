/**
 * What the front-matter loader takes and gives, and what its parts hand to
 * each other.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';

import type { PageForms } from './page-form.js';

/** One file, as its caller read it. */
export interface PlanText {
  /** The name given to the root that the file was read from. */
  readonly repository: string;
  /** The file's path, by which a fault names it. It is passed through and never read. */
  readonly path: string;
  /** The path that the graph is told, where that is another. */
  readonly pathInGraph?: string;
  readonly text: string;
  /** The id that this file had before, there or where it was moved from, where that is known. */
  readonly idBefore?: string;
  /** True for a file that is no plan, whose page may have any headings. */
  readonly isRecord?: boolean;
}

export interface FrontMatterOptions {
  /** The text of a JSON-LD document whose `@context` maps the fields to their terms. */
  readonly context: string;
  /** The address under which each plan stands, by its `id`. It ends in a slash. */
  readonly base: string;
  /** Every level-two heading that any plan may have. Each is a term of the context. */
  readonly headings: readonly string[];
  /**
   * True for files as they stood at another time, which may not have today's form. What that form
   * cannot take is then left out and named, and the rest is read. A link to none of the files is no
   * fault, since they may be a part of the set. A file with no front matter, with YAML that cannot
   * be read, with no id or with the id of another is refused all the same.
   */
  readonly asFarAsItGoes?: boolean;
  /** True where the files are only a part of the set, so that a link to none of them is no fault. */
  readonly isPartOfSet?: boolean;
  /** The ids that stand in files of the set which are not given. A link to one of them is no fault. */
  readonly idsElsewhere?: ReadonlySet<string>;
  /**
   * The fields, by the word that is typed, whose link may lead to something that none of the files
   * gives. Such a link is no fault here, so whoever reads the graph has to say that it leads nowhere.
   */
  readonly mayLeadOutside?: ReadonlySet<string>;
  /**
   * The fields at the top of a file, by the word that is typed, that may be an empty list. A graph
   * has no statement for one, so its word is given as `left_empty`. Any other empty list is a fault.
   */
  readonly mayBeEmpty?: ReadonlySet<string>;
}

/** Where a subject was written. */
export interface PlanOrigin {
  readonly repository: string;
  readonly path: string;
}

/** A single value of the front matter, under the field that it is typed in. */
export interface TypedValue {
  readonly key: string;
  readonly value: string;
  /** The line of the file on which the value starts, counted from 1. */
  readonly line: number;
}

/** The values of one file. */
export interface TypedFile extends PlanOrigin {
  readonly values: readonly TypedValue[];
}

export interface FrontMatterGraph {
  readonly quads: readonly Quad[];
  /**
   * The file of every subject, by its address.
   */
  readonly origins: ReadonlyMap<string, PlanOrigin>;
  /** What a reader sees of the page of every plan, by the plan's address. */
  readonly pages: ReadonlyMap<string, PageForms>;
  /** What each file gives in its front matter, and on which lines. */
  readonly typed: readonly TypedFile[];
  /** What is not in today's form in files that are read as far as they go. None in any others. */
  readonly leftOut: readonly LeftOutField[];
}

/** A fault, with the file that it is in. */
export type FileFault = PlanFault & PlanOrigin;

/** A field or a section that is left out of what a file says, or a fault of a page that is read as it was typed. */
export type LeftOutField = FileFault & {
  /** The address that the context has for it. One that lacks its `id` is known by the field that it stands in. */
  readonly property?: string;
};

/**
 * A fault in what the loader was given. `bad-context` and `bad-repository`
 * belong to no file, and each is returned before any file is read.
 */
export type FrontMatterError =
  | ({ readonly name: 'bad-context'; readonly message: string } & Caused)
  | ({
      readonly name: 'bad-repository';
      readonly message: string;
      /** The name that can be no part of an address. */
      readonly repository: string;
    } & Caused)
  | FileFault;

interface Caused {
  /**
   * What a library threw or reported underneath, where that is how the fault was
   * found. It may hold text of the file that `message` leaves out, so it is to
   * be printed only where the file itself may be shown.
   */
  readonly cause?: Error;
}

/**
 * Every fault that belongs to one file.
 *
 * `bad-value` is a value left empty, an empty list that would leave no trace,
 * one that YAML or the processor would change or cut short, a single value
 * where the context has a group of fields, a date or a time
 * that there is not, a time without a zone, or text that cannot be an address where the context asks
 * for one. A value that reads back as typed and is of the wrong kind, such as
 * `1234567` for a name, is not refused here: it reaches the graph as a number,
 * for the field's own rule to refuse.
 *
 * `second-front-matter` is a `---` that is the first line with anything on it
 * after the front matter. The fields after it would be read by nothing.
 *
 * `links-nowhere` is a link by id to a plan, or to a part of one, that no file
 * gives. Text that is no such id is not taken for a broken link.
 *
 * `unclosed-block` is a fenced block or a comment without its end.
 *
 * `long-row` is a row of a table with more cells than its header, which Markdown leaves out.
 *
 * `raw-html` is any HTML on a plan's page but a comment.
 */
export type PlanFileErrorName = (typeof PLAN_FILE_ERROR_NAMES)[number];

/** The names of them all, so that a caller can hold itself to a case of each. */
export const PLAN_FILE_ERROR_NAMES = [
  'no-front-matter',
  'bad-front-matter',
  'second-front-matter',
  'bad-id',
  'duplicate-id',
  'unknown-key',
  'program-key',
  'heading-as-field',
  'bad-value',
  'links-nowhere',
  'unknown-heading',
  'repeated-heading',
  'unclosed-block',
  'long-row',
  'raw-html',
] as const;

/** A fault in one file, before the file is named beside it. */
export interface PlanFault extends Caused {
  readonly name: PlanFileErrorName;
  readonly message: string;
  /** The field, the heading or the id at fault, where there is one. */
  readonly key?: string;
  /** The fields that `key` stands in, the outermost first, where it stands in any. */
  readonly under?: readonly string[];
}

/** One value of the front matter, as its author typed it. */
export type FrontMatterNode = FrontMatterScalar | FrontMatterList | FrontMatterMap;

export interface FrontMatterScalar {
  readonly kind: 'scalar';
  /** The line of the file on which the value starts, counted from 1. */
  readonly line: number;
  readonly value: string | number | boolean;
}

interface FrontMatterList {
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
