/**
 * The fields in which a plan names a file or a folder, and what git says of each that is meant at a commit.
 *
 * @packageDocumentation
 */

import { literal, namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { Quad } from '@oaknational/graph-core/term';

import type { PlaceFinder } from './find-places.js';
import { PLAN, PLANNING, RDF_TYPE } from './vocabulary.js';

/** The fields whose value is a file that is run. */
export const RUN: ReadonlySet<string> = new Set([`${PLAN}runs`, `${PLAN}script`]);
/** The fields whose value is a file or a folder. */
export const PLACES: ReadonlySet<string> = new Set([...RUN, `${PLAN}path`, `${PLAN}writes`]);

/** The names that a place may have: the one it has, each other Unicode spelling, and each of them as a folder. */
export function spellingsOf(text: string): ReadonlySet<string> {
  const names = [text, text.normalize('NFC'), text.normalize('NFD')];
  const folders = text.endsWith('/') ? [] : names.map((name) => `${name}/`);
  return new Set([...names, ...folders]);
}

export const factOf = (subject: string, property: string, value: string): Quad =>
  quad(namedNode(subject), namedNode(`${PLAN}${property}`), literal(value));

export const typeOf = (subject: string, name: string): Quad =>
  quad(namedNode(subject), namedNode(RDF_TYPE), namedNode(`${PLAN}${name}`));

/** Say, for each path that stands beside a commit, whether git holds it there, and under which name. */
export function pastPlaces(quads: readonly Quad[], places: PlaceFinder): readonly Quad[] {
  const commits = new Map(
    quads
      .filter(({ predicate }) => predicate.value === `${PLAN}atCommit`)
      .map(({ subject, object }) => [subject.value, object.value]),
  );
  return quads
    .filter(({ predicate }) => PLACES.has(predicate.value))
    .flatMap(({ subject, predicate, object }, index) => {
      const commit = commits.get(subject.value);
      if (commit === undefined) {
        return [];
      }
      const past = `${PLANNING}/past-place/${String(index + 1)}`;
      const found = [...spellingsOf(object.value)].find(
        (name) =>
          !(RUN.has(predicate.value) && name.endsWith('/')) && places.wasThere(name, commit),
      );
      return [
        typeOf(past, 'PastPlace'),
        quad(namedNode(past), namedNode(`${PLAN}pastPlaceOf`), subject),
        ...(found === undefined ? [] : [factOf(past, 'foundThen', found)]),
      ];
    });
}
