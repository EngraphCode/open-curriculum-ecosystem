/**
 * What a template needs and the ontology does not say, and the joining of what was read with it.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import { shortName } from './ontology-facts.js';

/** Something that a template needs and the ontology does not say. */
export interface TemplateGap {
  readonly name: 'template-gap';
  /** The term that lacks it, such as `plan:title`. */
  readonly term: string;
  /** The tier or the part in which the term stands. */
  readonly within: string;
  readonly lacks:
    | 'a definition'
    | 'a spelling'
    | 'a closed shape'
    | 'a message in its rule'
    | 'a rule or an example';
  readonly message: string;
}

/** What is read, or every gap that is in the way. */
export type Read<T> = Result<T, readonly TemplateGap[]>;

/** The gap of a term that lacks something, or none where it lacks nothing. */
export function gapWhere(
  isLacking: boolean,
  term: string,
  within: string,
  lacks: TemplateGap['lacks'],
): readonly TemplateGap[] {
  if (!isLacking) {
    return [];
  }
  const short = shortName(term);
  const message = `${within}: ${short} lacks ${lacks}.`;
  return [{ name: 'template-gap', term: short, within, lacks, message }];
}

export function gapsOf(read: Read<unknown>): readonly TemplateGap[] {
  return read.ok ? [] : read.error;
}

/** Put together everything that was read, or every gap in any of it. */
export function together<T>(reads: readonly Read<T>[]): Read<readonly T[]> {
  const gaps = reads.flatMap(gapsOf);
  return gaps.length === 0 ? ok(reads.flatMap((read) => (read.ok ? [read.value] : []))) : err(gaps);
}
