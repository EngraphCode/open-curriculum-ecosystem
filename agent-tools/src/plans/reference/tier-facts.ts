/**
 * What the ontology says of each tier by itself: its note, its closed shape, its limits of size, where
 * its file lies, and what its five answers add.
 *
 * @packageDocumentation
 */

import type { Row } from '@oaknational/graph-validate';

import { textOf } from '../answer-rows.js';

/** Each tier, with its closed shape. */
export const TIERS_QUESTION = `SELECT ?tier ?note ?shape ?pattern ?answers ?lines ?characters ?frontMatter {
    ?tier rdfs:subClassOf plan:Plan .
    OPTIONAL { ?tier skos:scopeNote ?note }
    OPTIONAL { ?shape sh:targetClass ?tier ; sh:closed true }
    OPTIONAL { ?tier plan:filePattern ?pattern }
    OPTIONAL { ?tier plan:ownAnswers ?answers }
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
  /** Where its file lies in the folder of plans, such as `work-plans/<name>.ttl`. */
  readonly file: string | undefined;
  /** What the five answers say at this tier, and the plan above does not. */
  readonly answers: string | undefined;
}

/** The form of a path in words that an author reads, from the regular expression that a rule matches. A template is Turtle, so of the two endings it gives that of Turtle. */
const pathOf = (pattern: string): string =>
  pattern
    .replaceAll(/^\^|\$$/gu, '')
    .replaceAll('[^/]+', '<name>')
    .replaceAll('[.]', '.')
    .replaceAll('(md|ttl)', 'ttl');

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
  const pattern = textOf(row, 'pattern');
  return {
    tier: textOf(row, 'tier') ?? '',
    note: textOf(row, 'note'),
    shape: textOf(row, 'shape'),
    limits: readLimits(row),
    file: pattern === undefined ? undefined : pathOf(pattern),
    answers: textOf(row, 'answers'),
  };
}
