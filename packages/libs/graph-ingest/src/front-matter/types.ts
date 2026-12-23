/**
 * What the front-matter loader's parts hand to each other.
 *
 * @packageDocumentation
 */

/** Every fault that belongs to one file. */
export type PlanFileErrorName =
  | 'no-front-matter'
  | 'bad-front-matter'
  | 'unknown-key'
  | 'program-key'
  | 'heading-as-field'
  | 'bad-value'
  | 'unknown-heading'
  | 'repeated-heading'
  | 'unclosed-marker';

/** A fault in one file, before the file is named beside it. */
export interface PlanFault {
  readonly name: PlanFileErrorName;
  readonly message: string;
  /** The field or the heading at fault, where there is one. */
  readonly key?: string;
}

/** One value of the front matter, as its author typed it. */
export type FrontMatterNode = FrontMatterScalar | FrontMatterList | FrontMatterMap;

export interface FrontMatterScalar {
  readonly kind: 'scalar';
  readonly value: string | number | boolean;
}

export interface FrontMatterList {
  readonly kind: 'list';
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
