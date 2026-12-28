/**
 * What the ontology says of each tier by itself: its note, its closed shape and its limits of size.
 *
 * @packageDocumentation
 */

import type { Row } from '@oaknational/graph-validate';

import { textOf } from '../answer-rows.js';

/** Each tier, with its closed shape. */
export const TIERS_QUESTION = `SELECT ?tier ?note ?shape ?lines ?characters ?frontMatter {
    ?tier rdfs:subClassOf plan:Plan .
    OPTIONAL { ?tier skos:scopeNote ?note }
    OPTIONAL { ?shape sh:targetClass ?tier ; sh:closed true }
    OPTIONAL { ?tier plan:maxLines ?lines ; plan:maxCharacters ?characters ; plan:maxFrontMatter ?frontMatter }
  } ORDER BY ?tier`;

/** The most that a file of a tier may hold. */
export interface SizeLimits {
  /** The lines of the page, the front matter left out. */
  readonly lines: number;
  /** The characters of the page, the front matter left out. */
  readonly characters: number;
  /** The characters of the front matter. */
  readonly frontMatter: number;
}

/** A tier, by its address. */
export interface TierFacts {
  readonly tier: string;
  readonly note: string | undefined;
  /** The address of its closed shape. */
  readonly shape: string | undefined;
  /** Its limits of size. That every tier has each is a rule of the ontology itself, `ontology-levels`. */
  readonly limits: SizeLimits | undefined;
}

function readLimits(row: Row): SizeLimits | undefined {
  const lines = textOf(row, 'lines');
  const characters = textOf(row, 'characters');
  const frontMatter = textOf(row, 'frontMatter');
  return lines === undefined || characters === undefined || frontMatter === undefined
    ? undefined
    : {
        lines: Number(lines),
        characters: Number(characters),
        frontMatter: Number(frontMatter),
      };
}

/** Read a row of {@link TIERS_QUESTION}. */
export function readTierFacts(row: Row): TierFacts {
  return {
    tier: textOf(row, 'tier') ?? '',
    note: textOf(row, 'note'),
    shape: textOf(row, 'shape'),
    limits: readLimits(row),
  };
}
