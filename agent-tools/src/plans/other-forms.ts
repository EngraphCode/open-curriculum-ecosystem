/**
 * Files that hold the same kind of data as Turtle does, in another form. A plan is Turtle, in the folder of
 * plans, so none of these is one: each that holds a plan is refused, and so is each of which that cannot be told.
 *
 * @packageDocumentation
 */

import {
  createJsonLdProcessor,
  type ExpandedJsonLdDocument,
  type JsonLdDocument,
} from '@oaknational/graph-core/jsonld';
import type { Quad } from '@oaknational/graph-core/term';
import { parseJsonLdCompatible } from '@oaknational/graph-ingest/jsonld-compatible';
import { err, mapErr, ok, type Result } from '@oaknational/result';

import { isJsonObject, parseJsonTextResult } from '../core/json.js';
import type { CouldNotRunError } from './command-result.js';
import type { TextFile } from './file-system.js';
import type { PageTerms } from './page-terms.js';
import { readTurtle } from './read-turtle.js';
import { wholePlan } from './turtle-gains.js';
import { isUntyped, plansIn, saidIn } from './turtle-subjects.js';

const OTHER_FORM = /\.(?:jsonld|n3|nq|nt|owl|rdf|trig)$/iu;
const JSON_LD = /\.jsonld$/iu;
/** RDF/XML, which an ontology under the ending of OWL is too, as a rule. */
const RDF_XML = /\.(?:owl|rdf)$/iu;

/** Whether a file is, by its name, data of this kind in another form than Turtle. */
export const isOtherForm = (file: string): boolean => OTHER_FORM.test(file);

/** What a relative address of a file of JSON-LD stands under. Without one, a statement about it is left out in silence. */
const BASE = 'file:///';

/** Whether JSON has the outer form of a document of JSON-LD. What stands in it, the processor judges. */
const isDocument = (value: unknown): value is JsonLdDocument =>
  Array.isArray(value) ? value.every(isJsonObject) : isJsonObject(value);

/**
 * The statements of a document in which every word is an address, also those about what a relative address names.
 * It is read in safe mode: without that, each statement whose address is none, as one with a space, is left out in silence.
 */
async function statementsOf(
  document: ExpandedJsonLdDocument,
): Promise<Result<readonly Quad[], string>> {
  const parsed = await parseJsonLdCompatible(
    { '@context': { '@base': BASE }, '@graph': document },
    { safe: true },
  );
  if (parsed.ok) {
    return ok([...parsed.value.dataset]);
  }
  return err('message' in parsed.error ? parsed.error.message : parsed.error.kind);
}

/** Read the statements of a file of JSON-LD, or say why it has none that can be read. */
async function readJsonLd({ path, text }: TextFile): Promise<Result<readonly Quad[], string>> {
  const json = parseJsonTextResult(text, path);
  if (!json.ok) {
    return err(json.error.message);
  }
  if (!isDocument(json.value)) {
    return err(`${path} is JSON, and no object or list of objects, as JSON-LD is`);
  }
  // First every word is made an address, by the file's own contexts, so that none of them can undo the base.
  const expanded = await createJsonLdProcessor().expand(json.value);
  return expanded.ok ? statementsOf(expanded.value) : err(expanded.error.message);
}

/** Read the statements of a file in such a form. N-Triples, N-Quads, TriG and plain N3 are read by the parser of Turtle. */
async function readForm(file: TextFile): Promise<Result<readonly Quad[], string>> {
  if (RDF_XML.test(file.path)) {
    return err('no program here reads RDF/XML');
  }
  return JSON_LD.test(file.path)
    ? readJsonLd(file)
    : mapErr(readTurtle([file]), ({ message }) => message);
}

/** Whether these statements are of a plan, by what makes a file of Turtle one, also where it has a fault. */
function areOfPlan(said: readonly Quad[], terms: PageTerms): boolean {
  const { quads, faults } = wholePlan(said, terms);
  return faults.length > 0 || plansIn(quads, terms).length > 0 || isUntyped(saidIn(quads), terms);
}

/** Refuse a file in another form than Turtle where it holds a plan, or where that cannot be told. */
export async function refuseOtherForm(
  file: TextFile,
  terms: PageTerms,
): Promise<Result<undefined, CouldNotRunError>> {
  const said = await readForm(file);
  if (!said.ok) {
    return err({
      name: 'form-not-read',
      message: `Nobody can tell whether it holds a plan. Mend it, write it as Turtle, or take it out. It cannot be read: ${said.error}`,
    });
  }
  return areOfPlan(said.value, terms)
    ? err({
        name: 'plan-not-turtle',
        message:
          'It holds a plan, and a plan is Turtle, in the folder of plans, in a file whose name ends in .ttl. Write it so, and take this file out.',
      })
    : ok(undefined);
}
