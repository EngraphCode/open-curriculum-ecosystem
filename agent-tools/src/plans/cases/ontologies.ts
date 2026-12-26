/**
 * The ontologies that the sets of the cases are read by.
 *
 * @packageDocumentation
 */

import { ok, type Result } from '@oaknational/result';

import { readOntology, type PlanningOntology } from '../build-graph.js';
import type { CouldNotRunError } from '../command-result.js';
import type { OntologyFiles } from '../read-ontology.js';

/**
 * What the rules are read from. That of the base set is kept for every set, and that of a set that changes
 * it only until the next is read: no other set has it, and hundreds of them would fill the memory.
 */
export class Ontologies {
  readonly #base: OntologyFiles;
  readonly #read = new Map<OntologyFiles, PlanningOntology>();

  constructor(base: OntologyFiles) {
    this.#base = base;
  }

  of(files: OntologyFiles): Result<PlanningOntology, CouldNotRunError> {
    const known = this.#read.get(files);
    if (known !== undefined) {
      return ok(known);
    }
    const ontology = readOntology(files);
    if (ontology.ok) {
      this.#forgetChanged();
      this.#read.set(files, ontology.value);
    }
    return ontology;
  }

  #forgetChanged(): void {
    for (const files of this.#read.keys()) {
      if (files !== this.#base) {
        this.#read.delete(files);
      }
    }
  }
}
