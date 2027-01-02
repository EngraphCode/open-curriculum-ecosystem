/**
 * What the author of a new plan is told that it lacks, each thing by its term.
 *
 * @packageDocumentation
 */

import { section } from '../print.js';
import type { Level } from './levels.js';
import type { StartedPlan } from './start-plan.js';
import type { TakenOut } from './take-out.js';

const EMPTY = /^ {2}(p:\S+) "" [;.]$/u;
const FIELD = /^ {2}p:ofField (p:\S+) [;.]$/u;
const READ_AS = /^ {2}(p:readAs p:\S+) [;.]$/u;
const KIND = /^ {2}(p:(?:workKind|proofKind) p:\S+) [;.]$/u;

const FIRST_WORK_PLAN =
  "this plan's own first work plan, which `pnpm agent-tools:plans --new work-plan <file>` starts";
const NO_PLAN_ABOVE = 'No plan above is missing, since a vision has none.';

const OR_NOT_YET =
  ', or of `p:notYet` where nobody has been seen in it yet, with what makes you expect that it will happen';

/** The field of an entry, and for a time that something happened what stands in its place. */
const fieldWords = (field: string): string =>
  `, of \`${field}\`${field === 'p:happened' ? OR_NOT_YET : ''}`;

/** The state that a new plan has, and what that means for a strategic plan. */
const stateWords = ({ type, state }: Level): readonly string[] => {
  const more =
    type === 'StrategicPlan'
      ? ', and no delivery plan of it starts until it is agreed and `p:active`'
      : '';
  return state === undefined ? [] : ['', `It starts as \`p:state p:${state}\`${more}.`];
};

/** What a link has to lead to, by the term that the plan has for it. */
const linkWords = ({ above }: Level): ReadonlyMap<string, string> =>
  new Map([
    ['p:serves', `the plan above, which is of the level ${above ?? ''}`],
    ['p:advances', `the criterion of that ${above ?? ''} that this plan advances`],
    [
      'p:visionOf',
      'the repository that this is the vision of, by a new id, which `pnpm agent-tools:plans --ids 1` prints',
    ],
    ['p:comesAfter', `in the checkpoint \`p:afterFirstWorkPlan\`, ${FIRST_WORK_PLAN}`],
    ['p:carries', `in the pull request, ${FIRST_WORK_PLAN}`],
  ]);

/** The line of each empty text, and for an entry the field that it is in and the kind that it keeps. */
function emptyTexts(lines: readonly string[]): readonly string[] {
  return lines.flatMap((line, index) => {
    const term = EMPTY.exec(line)?.[1];
    if (term === undefined) {
      return [];
    }
    const below = lines.slice(index, lines.indexOf('', index));
    const field = below.flatMap((one) => FIELD.exec(one)?.[1] ?? [])[0];
    const of = field === undefined ? '' : fieldWords(field);
    const readAs = below.flatMap((one) => READ_AS.exec(one)?.[1] ?? [])[0];
    const kept = readAs === undefined ? '' : `, kept as \`${readAs}\`, to confirm or to change`;
    return [`- line ${String(index + 1)}: \`${term}\`${of}${kept}`];
  });
}

const keptKinds = (lines: readonly string[]): readonly string[] =>
  lines.flatMap((line, index) => {
    const kind = KIND.exec(line)?.[1];
    return kind === undefined ? [] : [`- line ${String(index + 1)}: \`${kind}\``];
  });

/** What was taken out, by its term, after the term under which it goes back in. */
const nameOf = ({ term, within }: TakenOut): string =>
  within === undefined ? `- \`${term}\`` : `- \`${within}\`, with \`${term}\``;

/** The sections of the print, an empty line before each. One with nothing in it is left out. */
export function printMissing(
  { text, taken }: StartedPlan,
  level: Level,
  file: string,
): readonly string[] {
  const lines = text.split('\n');
  const words = linkWords(level);
  const takenAs = (kind: TakenOut['kind']): readonly TakenOut[] =>
    taken.filter((one) => one.kind === kind);
  const links = takenAs('link').map((one) => {
    const leadsTo = words.get(one.within ?? one.term);
    return leadsTo === undefined ? nameOf(one) : `${nameOf(one)}: ${leadsTo}`;
  });
  const sections: readonly (readonly [string, readonly string[]])[] = [
    ['Empty texts, to write or to take out with what holds them', emptyTexts(lines)],
    ['Links to put in, each by the id of what it leads to', links],
    ['Paths to put in, where the plan has them', takenAs('path').map(nameOf)],
    ['Numbers to put in', takenAs('number').map(nameOf)],
    ['Kinds kept from the template, to confirm or to change', keptKinds(lines)],
    [
      "Missing, and only the human engineer's own answer puts it in",
      takenAs('agreement').map(nameOf),
    ],
  ];
  const next = ['- `pnpm agent-tools:plans --stamp`', '- `pnpm agent-tools:plans`'];
  return [
    `Wrote ${file}, a new \`p:${level.type}\` with ids of its own. Each empty text named below has to be filled in or taken out, and the check does not find every one that is left empty.`,
    ...stateWords(level),
    ...sections.flatMap(([title, found]) =>
      found.length === 0 ? [] : ['', ...section(title, found)],
    ),
    ...(level.above === undefined ? ['', NO_PLAN_ABOVE] : []),
    '',
    'Once it is filled in, run these two, each with `--root <repository>=<folder>` for the plans of another repository:',
    ...next,
  ];
}
