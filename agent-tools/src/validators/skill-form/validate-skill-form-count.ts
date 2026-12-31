/**
 * The number of skills at which the validator asks for a review.
 *
 * @remarks
 * The owner set 35 "not because it is the right number, but because the
 * constraint itself forces reflection on value and meaning". So a passed number
 * asks for that reflection and refuses nothing: a skill is judged by what it is
 * good for, and not by how many there are.
 *
 * The count is of every skill the shared walk finds under `.agent/skills/`,
 * whatever its `classification`. A skill under
 * `.agent/skills-under-assessment/` is not loaded and is not counted.
 *
 * @packageDocumentation
 */

/** The number of skills at which to look: with more than this, each run asks for a review. */
export const SKILL_COUNT_TO_LOOK_AT = 35;

/**
 * The request for a review of the newest skills, where there are more than the number.
 *
 * @param skillCount - How many skills the walk found.
 * @param lookAt - The number at which to look.
 * @returns The lines to print, or none while the number is not passed.
 */
export function skillCountReviewLines(skillCount: number, lookAt: number): readonly string[] {
  return skillCount > lookAt
    ? [
        '',
        `To review: there are ${String(skillCount)} skills, and ${String(lookAt)} is the number ` +
          'at which to look. This stops nothing. Look at the newest skills: who used each, for ' +
          'what, and whether two of them are one. The review may be made later: the pull request ' +
          'that passes the number says at which event.',
      ]
    : [];
}
