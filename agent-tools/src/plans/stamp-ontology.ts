/**
 * The version of the ontology, written into the file of its terms.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import type { TextFile } from './file-system.js';
import { ontologyMark } from './rule-facts.js';
import { versionOf, type Mint } from './uuid-v7.js';
import { VERSION_BASE } from './vocabulary.js';

const VERSION = /(owl:versionIRI\s+<)[^>]*(>)/u;
const TERMS = 'planning.ttl';

/** The file of the ontology's terms, with a new version in it. */
export interface StampedTerms extends TextFile {
  readonly version: string;
}

/** Give the file of terms the version of the text of all these files, or say why it cannot be. */
export function stampedTerms(
  versioned: readonly TextFile[],
  mint: Mint,
): Result<StampedTerms, string> {
  const terms = versioned.find((file) => file.path === TERMS);
  if (terms === undefined || !VERSION.test(terms.text)) {
    return err(`${TERMS} has no owl:versionIRI.`);
  }
  const version = `${VERSION_BASE}${versionOf(ontologyMark(versioned), mint)}`;
  const text = terms.text.replace(
    VERSION,
    (_all, before: string, after: string) => before + version + after,
  );
  return ok({ path: TERMS, text, version });
}
