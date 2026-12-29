/**
 * The version of the ontology, written into the file that holds it alone.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import type { TextFile } from './file-system.js';
import { VERSION_FILE } from './read-ontology.js';
import { ontologyMark, VERSION } from './rule-facts.js';
import { versionOf, type Mint } from './uuid-v7.js';
import { VERSION_BASE } from './vocabulary.js';

/** The file of the version, with a new one in it. */
export interface StampedVersion extends TextFile {
  readonly version: string;
}

/**
 * Give the file of the version that of the text of all these files, or say why it cannot be.
 *
 * @param versionBase - what the address of the version starts with, where the files have just been
 *   given another than this program was built with
 */
export function stampedVersion(
  versioned: readonly TextFile[],
  mint: Mint,
  versionBase: string = VERSION_BASE,
): Result<StampedVersion, string> {
  const file = versioned.find(({ path }) => path === VERSION_FILE);
  if (file === undefined || !VERSION.test(file.text)) {
    return err(`${VERSION_FILE} has no owl:versionIRI.`);
  }
  const version = `${versionBase}${versionOf(ontologyMark(versioned), mint)}`;
  const text = file.text.replace(
    VERSION,
    (_all, before: string, after: string) => before + version + after,
  );
  return ok({ path: VERSION_FILE, text, version });
}
