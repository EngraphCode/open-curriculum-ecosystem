/**
 * How the way up from a plan is printed: the plan itself, then each plan above it, with why, who, when, value and
 * impact in the words of its page. A text of the older form is marked, and what nobody has said is named.
 *
 * @packageDocumentation
 */

import type { PlanName } from './answer-rows.js';
import { readGains } from './gain-facts.js';
import { planText } from './plan-line.js';
import { onOneLine } from './print.js';

/** What `way-up.rq` says of a plan: a text under a heading, by the heading, or one of the first five. */
export type SaidKey =
  | 'level'
  | 'isVision'
  | 'opening'
  | 'minutes'
  | 'jobs'
  | 'Why'
  | 'Who gains'
  | 'Impact'
  | 'For whom'
  | 'The vision'
  | 'The change wanted';

/** A plan of the way, with what it says. */
export interface PlanSays {
  readonly plan: PlanName;
  readonly state: string | undefined;
  readonly say: (what: SaidKey) => string | undefined;
}

/** The lines of an answer, with how many of the five stand there in the older form, and how many nobody has said. */
interface Answer {
  readonly lines: readonly string[];
  readonly older: number;
  readonly unsaid: number;
}

const NOBODY = 'Nobody has said.';
const QUESTION =
  'If this were done and nothing else, what would change for the person whom it helps?';

/** A text as it was typed, under its label. No line of it can be taken for one of the print. */
const under = (label: string, text: string): readonly string[] => [
  `  ${label}:`,
  ...text.split('\n').map((line) => (line === '' ? '' : onOneLine(`    ${line}`))),
];

const said = (label: string, text: string): Answer => ({
  lines: under(label, text),
  older: 0,
  unsaid: 0,
});

/** An answer that stands for as many of the five as `count`, in the older form where a text is there, or not at all. */
function older(label: string, texts: readonly (readonly [string, string])[], count = 1): Answer {
  return texts.length === 0
    ? { lines: [`  ${label}: ${NOBODY}`], older: 0, unsaid: count }
    : {
        lines: texts.flatMap(([where, text]) => under(`${label} (older form, ${where})`, text)),
        older: count,
        unsaid: 0,
      };
}

/** The texts that stand under these headings. One that is empty says nothing. */
const textsUnder = (
  { say }: PlanSays,
  headings: readonly SaidKey[],
): readonly (readonly [string, string])[] =>
  headings.flatMap((heading) => {
    const text = say(heading) ?? '';
    return text === '' ? [] : [[`under \`${heading}\``, text] as const];
  });

/** A page of the older form has neither heading. */
const isOlder = ({ say }: PlanSays): boolean =>
  say('Why') === undefined && say('Impact') === undefined;

function whyOf(one: PlanSays, isFirst: boolean): Answer {
  const why = one.say('Why') ?? '';
  if (why !== '') {
    return said('Why', why);
  }
  const opening = isOlder(one) ? (one.say('opening') ?? '') : '';
  if (opening === '') {
    return older('Why', []);
  }
  // The plan itself has its opening paragraph printed just above.
  return isFirst
    ? { lines: ['  Why (older form): its opening paragraph, above.'], older: 1, unsaid: 0 }
    : older('Why', [['its opening paragraph', opening]]);
}

const PARTS = [
  { name: 'when', label: 'When' },
  { name: 'value', label: 'Value' },
] as const;

/** Each part that an entry lacks, for the entries that can be told apart. */
function partsUnsaid(text: string): Pick<Answer, 'lines' | 'unsaid'> {
  const { gains } = readGains(text);
  const missing = gains.flatMap(({ who, parts }) =>
    PARTS.filter(({ name }) => !parts.some((part) => part.name === name && part.text !== '')).map(
      ({ label }) => ({ who, label }),
    ),
  );
  return {
    lines: missing.map(({ who, label }) => onOneLine(`    ${label} for "${who}": ${NOBODY}`)),
    unsaid: new Set(missing.map(({ label }) => label)).size,
  };
}

const WHO = 'Who, when and value';

function whoOf(one: PlanSays): Answer {
  const gains = one.say('Who gains') ?? '';
  if (isOlder(one) || gains === '') {
    const headings = ['Who gains', 'For whom', 'The vision'] as const;
    return older(WHO, textsUnder(one, headings), 3);
  }
  const { lines, unsaid } = partsUnsaid(gains);
  return { lines: [...under(WHO, gains), ...lines], older: 0, unsaid };
}

function impactOf(one: PlanSays): Answer {
  const impact = one.say('Impact') ?? '';
  return impact === ''
    ? older('Impact', textsUnder(one, ['The change wanted']))
    : said('Impact', impact);
}

/** The minutes of a job, or how many jobs of a delivery plan can be counted. No other level has a size here. */
function sizeOf({ say }: PlanSays): readonly string[] {
  const minutes = say('minutes');
  const jobs = say('jobs');
  if (minutes !== undefined) {
    return [`  Size: ${minutes} minutes, as estimated`];
  }
  return jobs === undefined ? [] : [`  Size: jobs with a page that have not ended: ${jobs}`];
}

function headOf({ plan, state, say }: PlanSays): string {
  const where = state === undefined ? '' : `, ${state}`;
  return onOneLine(`${say('level') ?? 'Plan'}: ${planText(plan)}${where}`);
}

const openingOf = ({ say }: PlanSays): string => {
  const opening = say('opening') ?? '';
  return opening === '' ? NOBODY : opening;
};

/** The whole print, the plan that was asked for first. */
export function printWayUp(way: readonly PlanSays[]): readonly string[] {
  const answers = way.map((one, index) => [whyOf(one, index === 0), whoOf(one), impactOf(one)]);
  const sum = (count: 'older' | 'unsaid'): string =>
    String(answers.flat().reduce((total, answer) => total + answer[count], 0));
  const plans = way.flatMap((one, index) => [
    ...(index === 0
      ? [headOf(one), ...sizeOf(one), ...under('What it is', openingOf(one))]
      : ['', `Above it: ${headOf(one)}`]),
    ...(answers[index] ?? []).flatMap(({ lines }) => lines),
  ]);
  return [
    ...plans,
    '',
    `Plans: ${String(way.length)}. Their answers on why, who, when, value and impact: ${String(way.length * 5)}. In the older form: ${sum('older')}. Said by nobody: ${sum('unsaid')}.`,
    QUESTION,
  ];
}
