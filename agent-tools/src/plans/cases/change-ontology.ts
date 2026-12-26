/**
 * What a case does to the files of the ontology itself.
 *
 * @packageDocumentation
 */

import { err, mapErr, ok, type Result } from '@oaknational/result';

import { withFile, type OntologyFiles } from '../read-ontology.js';
import { stampedVersion } from '../stamp-ontology.js';
import type { Change } from './case-form.js';
import { MINT, replaceOnce } from './case-text.js';

/** The ontology with one of its files changed, or why it cannot be. */
export function ontologyWith(
  files: OntologyFiles,
  { ontology: path, from, to }: Extract<Change, { ontology: string }>,
): Result<OntologyFiles, string> {
  const { answerQueries, themes, versioned } = files;
  const file = [...versioned, ...themes, ...answerQueries].find((one) => one.path === path);
  const changed = file === undefined ? err('is no file of it') : replaceOnce(file.text, from, to);
  return changed.ok
    ? ok(withFile(files, path, changed.value))
    : err(`the ontology: ${path} ${changed.error}`);
}

/** The ontology with the version of its files as they stand. */
export function ontologyStamped(files: OntologyFiles): Result<OntologyFiles, string> {
  const version = mapErr(stampedVersion(files.versioned, MINT), (why) => `the ontology: ${why}`);
  return version.ok ? ok(withFile(files, version.value.path, version.value.text)) : version;
}
