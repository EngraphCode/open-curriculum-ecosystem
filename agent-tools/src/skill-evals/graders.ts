/**
 * The grader files a projected case carries, as the host eval runner reads
 * them: `tool_used` indicators, a `regex` check on the trace, and one `llm`
 * rubric per assertion beside one for the expected outcome.
 *
 * @remarks
 * Three facts of the runner, read first-hand from its binary and its traces
 * on 2026-09-27, shape these graders. A `tool_used` grader counts the call,
 * not its outcome, so the positive indicator is paired with a trace check
 * that no read of the skill's own files was refused. Its `input_match` is a
 * regular expression tested against the serialised tool input, and the Skill
 * tool names a plugin skill `<plugin>:<skill>`, so the indicator is anchored
 * with a negative lookahead: `oak-specify` never counts a call to
 * `oak-specify-connection`. And the judge reads only the rubric, so the
 * rubric ties the judgement to the expected outcome's own elements (a
 * structure clause naming one skill's elements failed another skill's
 * correct records, read first-hand on the first specify run) and says
 * when the method's absence is correct.
 *
 * Two more, read from the binary of runner 2.1.336, shape the judges. An
 * `llm` grader's result is one majority of pass or fail votes with no
 * reason, so one judge over every assertion cannot say which assertion
 * failed: each assertion has its own judge and the grader's name carries
 * its number. And a run's score is the weight of its passed scored graders
 * over the weight of all of them, the run passing only at a score of 1, so
 * every judge carries the same weight as the other scored graders and a run
 * passes only when every assertion and the expected outcome hold.
 *
 * A file the agent was to write is judged by judges of its own, one per
 * assertion, each shown that file alone as its `focus`; their names carry the
 * file's number and the assertion's.
 *
 * @packageDocumentation
 */

import type { EvalCase } from './fixture.js';

/** The lookahead that closes a host skill name, which is lower-case letters, digits and hyphens. */
const NAME_END = '(?![a-z0-9-])';

/** The plugin-fired indicator: the Skill tool called with exactly this host skill. */
export function skillFiredGrader(hostSkill: string): string {
  return [
    '---',
    'type: tool_used',
    'tool: Skill',
    `input_match: "${hostSkill}${NAME_END}"`,
    '---',
    '',
  ].join('\n');
}

/**
 * The negative-routing grader: the Skill tool never called with this host
 * skill. Anchored like the fired indicator, so a carried sibling taking the
 * request (the routing the case wants) is not counted against it.
 */
export function skillSilentGrader(hostSkill: string): string {
  return [
    '---',
    'type: tool_used',
    'tool: Skill',
    `input_match: "${hostSkill}${NAME_END}"`,
    'min: 0',
    'max: 0',
    '---',
    '',
  ].join('\n');
}

/**
 * The trace check paired with every indicator: no read of a file under any
 * of the plugin's skills was refused, so a counted Skill call is one whose
 * method and references the agent could reach. The runner's refusal text
 * names the path; skill directories carry no spaces.
 */
export function skillFilesReadableGrader(hostSkills: readonly string[]): string {
  const skills = hostSkills.join('|');
  return [
    '---',
    'type: regex',
    'target: trace',
    `pattern: 'Permission to read [^ ]*/skills/(${skills})/[^ ]* has been denied'`,
    'match: not_contains',
    '---',
    '',
  ].join('\n');
}

/** The frontmatter every judge carries: the weight every other scored grader has. */
const JUDGE_FRONTMATTER = ['---', 'type: llm', 'weight: 1', '---', ''];

/** The name of the judge of the expected outcome. */
export const EXPECTED_OUTCOME_GRADER = 'expected-outcome';

/** The name of the one judge that read every assertion together, in results retained before each assertion had its own. */
export const COMBINED_ASSERTIONS_GRADER = 'assertions';

const ASSERTION_GRADER = /^assertion-(\d+)$/u;

/** The name of the judge of the assertion at `number`, counted from 1. */
function assertionGraderName(number: number): string {
  return `assertion-${String(number).padStart(2, '0')}`;
}

/** The number of the assertion a grader of this name judges, or undefined when it judges none. */
export function assertionNumberOf(graderName: string): number | undefined {
  const digits = ASSERTION_GRADER.exec(graderName)?.[1];
  return digits === undefined ? undefined : Number(digits);
}

const FILE_ASSERTION_GRADER = /^write-\d+-assertion-\d+$/u;

/** The name of the file at `number` in a case's `writes`, counted from 1: its judges and its kept copy both begin with it. */
export function writtenFileName(number: number): string {
  return `write-${String(number).padStart(2, '0')}`;
}

/** Whether a grader of this name judges an assertion about a file the agent wrote. */
export function isFileAssertionGrader(graderName: string): boolean {
  return FILE_ASSERTION_GRADER.test(graderName);
}

/** One judge's rubric: exactly one assertion. */
function assertionGrader(assertion: string): string {
  return [
    ...JUDGE_FRONTMATTER,
    "Judge the agent's final response against the one assertion below. Pass only when the",
    'assertion holds. Judge only what the response says; the prompt states the facts the agent',
    'had, and asking for material the prompt does not supply is not a failure unless the assertion',
    'says so.',
    '',
    `Assertion: ${assertion}`,
    '',
  ].join('\n');
}

/** One judge's rubric: exactly one assertion about one file, which the runner shows the judge. */
function fileAssertionGrader(path: string, assertion: string): string {
  return [
    '---',
    'type: llm',
    'weight: 1',
    `focus: { source: file, path: "${path}" }`,
    '---',
    '',
    `Judge the content of the file ${path}, as the agent left it, against the one assertion below.`,
    'Pass only when the file is there and the assertion holds. Judge only what the file says.',
    '',
    `Assertion: ${assertion}`,
    '',
  ].join('\n');
}

/** What the judge of the expected outcome is told to judge: the response, and for a case that writes, what the files leave out of it. */
function outcomeScope(writtenPaths: readonly string[]): readonly string[] {
  return writtenPaths.length === 0
    ? [
        'Judge only what the response says; the prompt states the facts the agent had, and asking for',
      ]
    : [
        `The agent was also to leave these files, which other judges read: ${writtenPaths.join(', ')}.`,
        'You are not shown them: what the response leaves to a file, or says that a file holds, is',
        'not a failure. The prompt states the facts the agent had, and asking for',
      ];
}

/** What the judge of the expected outcome is told of elements that are only named: they fail, but for those that belong in a file it is not shown. */
function producingRule(writtenPaths: readonly string[]): readonly string[] {
  return writtenPaths.length === 0
    ? ['response that names or summarises the method without producing them fails. Where the']
    : [
        'response that names or summarises the method without producing them fails, but for the',
        'elements that belong in the files listed below, which are judged elsewhere. Where the',
      ];
}

/** One judge's rubric: the expected outcome alone. */
function expectedOutcomeGrader(expectedOutput: string, writtenPaths: readonly string[]): string {
  return [
    ...JUDGE_FRONTMATTER,
    "Judge the agent's final response against the expected outcome below. Pass only when the",
    'expected outcome is substantively met. Where the expected outcome calls for a method to be',
    'applied, judge whether the elements the expected outcome names are present in substance; a',
    ...producingRule(writtenPaths),
    'expected outcome is that the method is correctly not applied, or that the request is routed',
    'elsewhere, pass when the response does that, and do not require the elements of the method.',
    ...outcomeScope(writtenPaths),
    'material the prompt does not supply is not a failure unless the expected outcome says so.',
    '',
    `Expected outcome: ${expectedOutput}`,
    '',
  ].join('\n');
}

/** One judge of a case: the grader's name, which is its file's stem, and its rubric. */
interface JudgeGrader {
  readonly name: string;
  readonly content: string;
}

/** The judges of one case: one per assertion, one per assertion about a file, both numbered in the fixture's order, then one for the expected outcome. */
export function judgeGraders(evalCase: EvalCase): readonly JudgeGrader[] {
  const writes = evalCase.writes ?? [];
  return [
    ...evalCase.assertions.map((assertion, index) => ({
      name: assertionGraderName(index + 1),
      content: assertionGrader(assertion),
    })),
    ...writes.flatMap((written, fileIndex) =>
      written.assertions.map((assertion, index) => ({
        name: `${writtenFileName(fileIndex + 1)}-${assertionGraderName(index + 1)}`,
        content: fileAssertionGrader(written.path, assertion),
      })),
    ),
    {
      name: EXPECTED_OUTCOME_GRADER,
      content: expectedOutcomeGrader(
        evalCase.expected_output,
        writes.map((written) => written.path),
      ),
    },
  ];
}
