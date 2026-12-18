/**
 * What a manifest's breaches of the foundations' rules say: what is wrong, and
 * how it is mended, for each refusal the manifest rules share or give whole.
 *
 * @remarks
 * Pure: each is a value, or made from the name or the error it reports.
 *
 * @packageDocumentation
 */

import { type Finding } from './foundations-findings.js';
import { PROOFS_PACKAGE } from './foundations-layers.js';

/** What is wrong and how it is mended, before the path at fault is known. */
export type Breach = Omit<Finding, 'path'>;

/** A manifest below the root of a package of the foundations. */
export const MISPLACED: Breach = {
  rule: 'foundations-packages-are-the-list',
  what: 'is a manifest that is not at the root of a package of the foundations.',
  cure:
    'A package is a folder directly in packages/foundations, with one manifest at its root. ' +
    'Remove this manifest: what its folder holds is an element, or belongs in a package of its ' +
    'own that the list names.',
};

/** A manifest that lists proofs, which nothing depends on. */
export const LISTS_PROOFS: Breach = {
  rule: 'foundations-nothing-leaves',
  what: `lists ${PROOFS_PACKAGE}: nothing depends on proofs.`,
  cure: 'A proof is run by its own task and imported by nothing. Remove the dependency.',
};

/** A name for development alone, listed in another field. */
export function outsideDevelopment(name: string): Breach {
  return {
    rule: 'foundations-nothing-leaves',
    what: `lists ${name} outside devDependencies.`,
    cure: 'It is for development alone. Move it to devDependencies.',
  };
}

/** A package outside the foundations that takes one of their names. */
export function namedAsAFoundation(name: string): Breach {
  return {
    rule: 'foundations-packages-are-the-list',
    what: `is named ${name}, a name of the foundations, and stands outside packages/foundations.`,
    cure:
      'Give the package another name. A package of the foundations is a folder of ' +
      'packages/foundations.',
  };
}

/** A name for development that is not on the closed list of tools. */
export function notATool(name: string): Breach {
  return {
    rule: 'foundations-nothing-leaves',
    what: `lists ${name}, which is not among the tools of the foundations.`,
    cure:
      'A package of the foundations is developed with one closed list of tools. Remove the ' +
      'dependency; a tool joins the list with its reason, in the pull request that first needs it.',
  };
}

/** The error's message says which part of the sentence before it is so. */
export function unreadable(error: Error): Breach {
  return {
    rule: 'foundations-read-whole',
    what:
      'is not a JSON object whose dependency fields are objects of strings, so nothing in it ' +
      `could be checked. ${error.message}.`,
    cure: 'Mend the file so that it can be read.',
  };
}

/** A name listed by something other than a version or a range. */
export function listedAs(name: string, specifier: string): Breach {
  return {
    rule: 'foundations-read-whole',
    what: `lists ${name} as ${specifier}, so the package it names could not be checked.`,
    cure: 'List the package by its own name, with a version or with workspace:*.',
  };
}
