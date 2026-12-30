/**
 * The marks of the text of goals, by which a word that changed after a signature is known.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';
import { markOfExactText } from '@oaknational/graph-ingest/front-matter';

import type { Said } from '../turtle-subjects.js';
import { PLAN, RDF_TYPE } from '../vocabulary.js';

/** What some part of a file says in one field. */
const valuesOf = (said: Said, address: string, field: string): readonly string[] =>
  (said.get(address) ?? [])
    .filter(({ predicate }) => predicate.value === `${PLAN}${field}`)
    .map(({ object }) => object.value);

/** Parts in the order of their places. Two with one place are told by a rule, and stand here in the order of what they say. */
const inPlaces = <T extends readonly [places: readonly string[], ...rest: readonly unknown[]]>(
  parts: readonly T[],
): readonly T[] =>
  parts.toSorted(
    ([one], [other]) =>
      Number(one[0] ?? 0) - Number(other[0] ?? 0) ||
      (JSON.stringify(one) < JSON.stringify(other) ? -1 : 1),
  );

/** The place and the words of each statement in one field of a goal. */
const statementsOf = (said: Said, goal: string, field: string): readonly unknown[] =>
  inPlaces(
    valuesOf(said, goal, field).map(
      (one) => [valuesOf(said, one, 'goalPlace'), valuesOf(said, one, 'goalText')] as const,
    ),
  );

/**
 * Give the mark of the goals that a signature covers, as they stand: the place and the words of each
 * statement. No address is in it, and nothing of which plans carry a goal or of its acceptance.
 */
export function markOfSigned(said: Said, signature: string): string {
  const goals = valuesOf(said, signature, 'coversGoal').map(
    (goal) =>
      [
        valuesOf(said, goal, 'goalPlace'),
        statementsOf(said, goal, 'hasGoalStatement'),
        statementsOf(said, goal, 'metWhen'),
      ] as const,
  );
  return markOfExactText(JSON.stringify(inPlaces(goals)));
}

/** Every signature that a file has. */
export const signaturesIn = (quads: readonly Quad[]): readonly string[] =>
  quads
    .filter(
      ({ predicate, object }) =>
        predicate.value === RDF_TYPE && object.value === `${PLAN}GoalSignature`,
    )
    .map(({ subject }) => subject.value);
