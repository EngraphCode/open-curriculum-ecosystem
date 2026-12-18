/**
 * The programs that run in the child processes, as text. Each stands beside its
 * own copy of the built element, `element.js`. The timed indices are small: a
 * timed pass takes every index from 1 to 100,000, and on the planted side as many
 * more as the run's limit asks for.
 */
import type { Arm } from './judgement.js';

/** The functions of the tree arithmetic, each with its expression as a caller would write it. */
export const SUBJECTS = {
  parentOf: '(index - 1) >>> 1',
  leftChildOf: '2 * index + 1',
  firstLeafOf: 'index >>> 1',
} as const;

/** One function of the tree arithmetic, by its name. */
export type Subject = keyof typeof SUBJECTS;

const CALLS = 100_000;

/**
 * How far beyond the machine's limit the control is planted, as a multiple of the
 * limit, so that a run that can see what it should see always sees it.
 */
const PLANTED_MULTIPLE = 2;

/**
 * How many calls the planted side makes, given the machine's limit: twice the
 * limit more than the others, and at least one more, so its line always lies
 * beyond the limit. It reports its time as though it had made the others' calls.
 *
 * @param limit - The machine's systematic uncertainty, as a fraction.
 * @returns The planted side's number of calls.
 */
export function plantedCalls(limit: number): number {
  return CALLS + Math.max(1, Math.round(CALLS * PLANTED_MULTIPLE * limit));
}

/**
 * The control's line: how much more work the planted side does than the others.
 *
 * @param calls - The planted side's number of calls.
 * @returns The extra work as a fraction: 0.1 is ten per cent.
 */
export function plantedLineOf(calls: number): number {
  return (calls - CALLS) / CALLS;
}
const WARMING_ROUNDS = 200;
const TIMED_ROUNDS = 201;

/** How one side of a batch is run: the calls it makes, how its time is reported, and its answer. */
interface ArmPlan {
  readonly calls: number;
  /** The calls its time is divided by: the usual calls on every side, the planted side's too. */
  readonly reportedOver: number;
  /** What stands where the answer is made. */
  readonly answer: string;
  readonly importsElement: boolean;
}

/**
 * Plan one side of one subject. The element's sides call the element; every
 * other side writes the expression by hand, and the planted side makes more
 * calls than the rest and reports its time as though it had not.
 *
 * @param subject - The element's function.
 * @param arm - The side of the batch.
 * @param planted - How many calls the planted side makes.
 * @returns The side's plan.
 */
export function armPlan(subject: Subject, arm: Arm, planted: number): ArmPlan {
  const importsElement = arm === 'element' || arm === 'element-copy';
  return {
    calls: arm === 'planted' ? planted : CALLS,
    reportedOver: CALLS,
    answer: importsElement ? `${subject}(index)` : SUBJECTS[subject],
    importsElement,
  };
}

/**
 * A program that times one side of one subject and prints nanoseconds a call:
 * the middle one of its timed rounds. Every side is the same loop, and differs
 * only in what its plan puts where the answer is made and in how many calls it
 * makes. Every answer goes into a sum that is printed, so none can be left out.
 *
 * @param subject - The element's function.
 * @param arm - The side of the batch.
 * @param planted - How many calls the planted side makes.
 * @returns The text of an ES module.
 */
export function timingProgram(subject: Subject, arm: Arm, planted: number): string {
  const plan = armPlan(subject, arm, planted);
  const importLine = plan.importsElement ? `import { ${subject} } from './element.js';` : '';
  return `${importLine}
function pass(calls) {
  let sum = 0;
  for (let index = 1; index <= calls; index += 1) {
    sum = (sum + (${plan.answer})) | 0;
  }
  return sum;
}
const calls = ${String(plan.calls)};
const times = [];
let kept = 0;
for (let round = 0; round < ${String(WARMING_ROUNDS + TIMED_ROUNDS)}; round += 1) {
  const start = process.hrtime.bigint();
  kept = (kept + pass(calls)) | 0;
  const end = process.hrtime.bigint();
  if (round >= ${String(WARMING_ROUNDS)}) times.push(Number(end - start));
}
times.sort((one, other) => one - other);
const middle = times[(times.length - 1) / 2];
console.log(JSON.stringify({ nanosecondsPerCall: middle / ${String(plan.reportedOver)}, kept }));
`;
}

/**
 * A program that checks each function over its whole domain, 2^32 - 1 indices
 * for `leftChildOf`, 2^32 - 2 for `parentOf` and 2^32 lengths for `firstLeafOf`,
 * and prints how many answers were wrong. It knows the right answers by
 * counting through the tree in level order: each place in turn has the next two
 * places as its children.
 */
export const WHOLE_DOMAIN_PROGRAM = `import { MAX_TREE_INDEX, firstLeafOf, leftChildOf, parentOf } from './element.js';
let wrong = 0;
let checked = 0;
let nextLeft = 1;
for (let index = 0; index <= MAX_TREE_INDEX; index += 1) {
  if (leftChildOf(index) !== nextLeft) wrong += 1;
  nextLeft += 2;
  checked += 1;
}
let parent = 0;
let isRight = false;
for (let index = 1; index <= MAX_TREE_INDEX; index += 1) {
  if (parentOf(index) !== parent) wrong += 1;
  if (isRight) parent += 1;
  isRight = !isRight;
  checked += 1;
}
let leaf = 0;
let isOdd = false;
for (let length = 0; length <= MAX_TREE_INDEX + 1; length += 1) {
  if (firstLeafOf(length) !== leaf) wrong += 1;
  if (isOdd) leaf += 1;
  isOdd = !isOdd;
  checked += 1;
}
console.log(JSON.stringify({ checked, wrong }));
`;
