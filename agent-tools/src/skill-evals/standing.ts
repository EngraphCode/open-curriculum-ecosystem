import { z } from 'zod';

import { escapeRegExp } from '../core/escape-reg-exp.js';

/**
 * The standing of a skill's eval suite: whether its result says anything
 * about the skill.
 *
 * @remarks
 * The prompts of a `real` suite do not name the skill, and a session with the
 * skill is expected to decide better than one without it. A suite is a
 * `placeholder` where that is not so, or not known, so its pass is no reason to
 * rely on the skill. The value is the author's word. The one part of this that a
 * program can decide is held here: a prompt that names the skill leaves the
 * session without it able to say only that the skill is missing, so the two
 * sides are never compared.
 *
 * @packageDocumentation
 */

/**
 * What a suite with no standing, or with any other value, is told. The steps
 * are here because the author of a new skill meets them nowhere else in the
 * tools.
 */
const STANDING_REFUSAL = [
  'standing must be "real" (its prompts do not name the skill, and a session with the skill is expected to decide better than one without it; see Evals in .agent/skills/skill-canonical-template.md)',
  'or "placeholder" (that is not so, or not known); a new skill\'s suite must be real:',
  '(1) write a case from something a session got wrong, as the situation it met, without naming the skill;',
  '(2) add a twin case where the skill should hold back;',
  '(3) write the expected decision, and set "standing" to "real";',
  '(4) run `pnpm agent-tools:skill-evals run --skill <skill folder> --host-skill <adapter name> --max-cost-usd <usd>`, which costs money;',
  '(5) read the answers of both sides, and redraw the case if the session without the skill did as well;',
  '(6) commit the kept run under evals/results/, and write keep, change or restore in the pull request',
].join(' ');

/** The marks that may stand around a name in a prompt: code, quotation or emphasis. */
const MARKS = '[`"\'*_]*';

/** The `standing` of an `evals.json`. */
export const standingSchema = z.enum(['placeholder', 'real'], { error: STANDING_REFUSAL });

/** Whether a suite's result says anything about the skill. */
export type SuiteStanding = z.infer<typeof standingSchema>;

/**
 * The first words of a prompt that name the skill, or `undefined`.
 *
 * @remarks
 * Three forms are found, in any letter case, with or without a host's prefix
 * and with or without marks around the name: `/name`, `name skill` and
 * `skill name`. The name alone is left, since many are ordinary words (`plan`,
 * `reason`), and so is a path that holds it. A skill named in any other way is
 * for review to find.
 *
 * @param prompt - The case's prompt.
 * @param skillName - The skill's canonical name.
 */
export function wordsNamingSkill(prompt: string, skillName: string): string | undefined {
  const name = `(?:[a-z]+-)?${escapeRegExp(skillName)}`;
  const forms = [
    String.raw`(?<![\w./-])/${name}(?![\w/-]|\.\w)`,
    String.raw`(?<![a-z0-9-])${name}${MARKS}\s+skill\b`,
    String.raw`\bskill\s+${MARKS}${name}(?![a-z0-9-])`,
  ];
  return new RegExp(forms.join('|'), 'iu').exec(prompt)?.[0];
}
