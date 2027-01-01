/**
 * What the template of every tier says above its plan, and over the first words of the plan.
 *
 * These words are here and not in the ontology, since they are the same for every tier, but for the
 * first paragraph of a vision, and for an open question on a level whose plans are agreed before
 * there is a plan that could hold it.
 *
 * @packageDocumentation
 */

import type { TierEntries } from './template-entries.js';
import type { SizeLimits } from './tier-facts.js';

const HEAD = [
  'This is a plan of a made-up project, and it is right as it stands. Do not copy it by hand: `pnpm agent-tools:plans --new <level> <file>` starts a plan of your own from it, and prints what is missing.',
  'In the new file, write your own words in each empty text, and put in each link, path and number that the print names. Take out what you have no use for. The comments are here alone, and say what each thing is for.',
  'The new file has ids of its own. For each thing that you add, `pnpm agent-tools:plans --ids 1` prints one: use the same wherever your plan names the thing, and none of this example. A link to another plan, or to a part of one, names the id that stands there.',
  'The new file has `v:new` as its version. `pnpm agent-tools:plans --stamp` puts the version in its place: run it once the plan is filled in, and after each change.',
  "The new file has no `p:hasAgreement`, also where one stands here. Only the human engineer's own answer puts one there.",
  'Prose stands in entries, one for each sentence or item. Each names what holds it and the field that it is in, and has its place there. Where a list has several parts, each part has its place too.',
  'The first comment on a term says what it is. The next is what the check answers where it is missing or wrong, and the check may call the term by the word in brackets. Where only some values are allowed, a line for each says what it means. What this example does not use stands at the end.',
];

const COUNT = new Intl.NumberFormat('en-GB');

const limitsLine = ({ lines, characters, frontMatter }: SizeLimits): string =>
  `The check counts the prose, which has at most ${COUNT.format(lines)} lines and ${COUNT.format(characters)} characters, and apart from it all else, which has at most ${COUNT.format(frontMatter)} characters.`;

const fileLine = (file: string): string =>
  `The file lies at \`${file}\` in the folder of its repository's plans. To check it, run \`pnpm agent-tools:plans\` with \`--root <repository>=<that folder>\` for its repository, and for each that its plans are read with.`;

/** What stands above the plan. */
export const headOf = ({ limits, file, note }: TierEntries): readonly string[] => [
  ...HEAD,
  ...(limits === undefined ? [] : [limitsLine(limits)]),
  ...(file === undefined ? [] : [fileLine(file)]),
  ...(note === undefined ? [] : [note]),
];

/** The class of a vision, whose summary says something else. */
const VISION = 'Vision';
const SUMMARY_OF_VISION =
  'what the repository holds, and whom it is for. The vision itself stands in `p:theVision`.';
const SUMMARY_OF_OTHERS = 'the change, then how it will be done. Why it matters stands in `p:why`.';

/** The levels above those that hold open questions. */
const ABOVE_THE_QUESTIONS: ReadonlySet<string> = new Set([VISION, 'Initiative']);
const OPEN_QUESTION =
  'Something that matters and is not known is an open question. It stands once, in the delivery plan or the strategic plan that it holds up, and begins `Open, for the owner:`, or says who else answers it. Its entry has `p:readAs p:asOpenQuestion`.';
const NO_PLAN_YET =
  ' Until there is such a plan, write the question in the description of the pull request that brings this one, and put it to the owner when they are asked to agree to it.';

/** What is said of the summary of a plan. */
export const summaryWords = ({ type, answers }: TierEntries): readonly string[] => [
  `p:summary: about 80 words in all: ${type === VISION ? SUMMARY_OF_VISION : SUMMARY_OF_OTHERS} Write it for somebody who has nothing else open. Nothing below repeats it.`,
  `${OPEN_QUESTION}${ABOVE_THE_QUESTIONS.has(type) ? NO_PLAN_YET : ''}`,
  ...(answers === undefined ? [] : [answers]),
];
