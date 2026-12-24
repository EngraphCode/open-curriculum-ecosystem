import { z } from 'zod';

import { escapeRegExp } from '../core/escape-reg-exp.js';

/**
 * The standing of a skill's eval suite: whether its result says anything
 * about the skill.
 *
 * @remarks
 * A `real` suite meets the test under Evals in
 * `.agent/skills/skill-canonical-template.md`; a `placeholder` does not, so its
 * pass is no reason to rely on the skill. The value is the author's word. The
 * one part of the test a program can decide is held here: a prompt that names
 * the skill leaves the session without it able to say only that the skill is
 * missing, so the two sides are never compared.
 *
 * @packageDocumentation
 */

/**
 * What a suite with no standing, or with any other value, is told. The steps
 * are here because the author of a new skill meets them nowhere else in the
 * tools.
 */
const STANDING_REFUSAL = [
  'standing must be "real" (the suite meets the test under Evals in .agent/skills/skill-canonical-template.md)',
  'or "placeholder" (it does not); a new skill\'s suite must be real:',
  '(1) write a case from something a session got wrong, as the situation it met, without naming the skill;',
  '(2) add a twin case where the skill should hold back;',
  '(3) write the expected decision, and set "standing" to "real";',
  '(4) run `pnpm agent-tools:skill-evals run --skill <skill folder> --host-skill <adapter name>`;',
  '(5) read the answers of both sides, and redraw the case if the session without the skill did as well;',
  '(6) write keep, change or restore in the pull request',
].join(' ');

/** The code mark that may stand around a name in a prompt. */
const TICK = '`?';

/** The `standing` of an `evals.json`. */
export const standingSchema = z.enum(['placeholder', 'real'], { error: STANDING_REFUSAL });

/** Whether a suite's result says anything about the skill. */
export type SuiteStanding = z.infer<typeof standingSchema>;

/**
 * The first words of a prompt that name the skill, or `undefined`.
 *
 * @remarks
 * Three forms are found, in any letter case and with or without a host's
 * prefix: `/name`, `name skill` and `skill name`. The name alone is left, since
 * many are ordinary words (`plan`, `reason`), and so is a path that holds it. A
 * skill named in any other way is for review to find.
 *
 * @param prompt - The case's prompt.
 * @param skillName - The skill's canonical name.
 */
export function wordsNamingSkill(prompt: string, skillName: string): string | undefined {
  const name = `(?:[a-z]+-)?${escapeRegExp(skillName)}`;
  const forms = [
    String.raw`(?<![\w./-])/${name}(?![\w/-])`,
    String.raw`(?<![\w-])${name}${TICK} skill\b`,
    String.raw`\bskill ${TICK}${name}(?![\w-])`,
  ];
  return new RegExp(forms.join('|'), 'iu').exec(prompt)?.[0];
}
