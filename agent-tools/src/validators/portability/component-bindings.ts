/**
 * Which sub-agent definitions carry a copy of which component. A component is a rule text
 * several definitions share, kept once at `.agent/sub-agents/components/<component>.md`; each
 * definition bound to it carries the text whole, between two marker lines
 * (`component-copies.ts`), because an agent opens its own definition and seldom the files it
 * points to.
 *
 * @packageDocumentation
 */

/** Which definitions carry one component. */
export interface ComponentBinding {
  /**
   * `all-but`: every definition carries it except those named, so a new definition is bound
   * until it is named here. `only`: the named definitions carry it and no other does.
   */
  readonly carriedBy: 'all-but' | 'only';
  /** Definition names, without `.md` (`planner`). */
  readonly definitions: readonly string[];
  /**
   * Where it is given, every definition whose declared tools let it edit files must be bound,
   * save those named here (`editor-bindings.ts`).
   */
  readonly everyEditorBut?: readonly string[];
  /**
   * Where it is set, every definition whose declared tools give it the signed-in browser must be
   * bound (`editor-bindings.ts`).
   */
  readonly everyBrowserHolder?: true;
}

/**
 * The bindings, keyed by component: its path under the components directory, without `.md`
 * (`principles/reviewer-mandate`).
 */
export type ComponentRules = Readonly<Record<string, ComponentBinding>>;

/**
 * The subagents given a tool that edits files: a list kept by hand, which the check holds against
 * the tools that each definition declares, through `everyEditorBut` below.
 */
const EDITING_SUBAGENTS = ['builder', 'implementer', 'planner'];

/** The definitions that carry none of the texts below, save where a rule names one. */
const CLOSED_TASKS = [
  'concept-comparer',
  'concept-judge',
  'concept-reader',
  'concept-scanner',
  'corpus-mapper',
  'corpus-meta',
  'corpus-reducer',
  'corpus-voter',
  'cricket-judgement',
  'cricket-procedure',
  'runner',
];

/**
 * The critics of a plan. Each asks its own fixed questions, and writes one file: the answer that its
 * prompt names.
 */
const PLAN_CRITICS = ['plan-challenger', 'plan-completer'];

/** The definitions that judge no change, and so carry neither of the reviewers' own texts. */
const NOT_REVIEWERS = [
  'adjudicator',
  'coordinator',
  'goal-alignment-reporter',
  ...PLAN_CRITICS,
  ...EDITING_SUBAGENTS,
  ...CLOSED_TASKS,
];

/** This repository's bindings. */
export const COMPONENT_RULES: ComponentRules = {
  'principles/reviewer-mandate': { carriedBy: 'all-but', definitions: NOT_REVIEWERS },
  'principles/whom-does-this-let-off': { carriedBy: 'all-but', definitions: NOT_REVIEWERS },
  'behaviours/flag-conflicts': { carriedBy: 'all-but', definitions: CLOSED_TASKS },
  'behaviours/read-first': {
    carriedBy: 'only',
    definitions: [
      'architecture-expert',
      'assumptions-expert',
      'code-expert',
      'reviewer',
      'security-expert',
      'subagent-architect',
      'type-expert',
    ],
  },
  'behaviours/nobody-can-answer': {
    carriedBy: 'only',
    definitions: [...EDITING_SUBAGENTS, 'reviewer'],
  },
  'behaviours/sweeps-when-unreviewed': { carriedBy: 'only', definitions: EDITING_SUBAGENTS },
  'behaviours/facts-and-messages': { carriedBy: 'only', definitions: EDITING_SUBAGENTS },
  'behaviours/starting-a-runner': {
    carriedBy: 'only',
    definitions: [...EDITING_SUBAGENTS, 'adjudicator', 'reviewer'],
  },
  'behaviours/own-worktree-and-proof': {
    carriedBy: 'only',
    definitions: ['builder', 'implementer'],
  },
  'behaviours/working-from-outside-a-worktree': {
    carriedBy: 'only',
    definitions: EDITING_SUBAGENTS,
  },
  'behaviours/evidence-of-a-finding': {
    carriedBy: 'only',
    definitions: [
      'accessibility-expert',
      'assumptions-expert',
      'clerk-expert',
      'code-expert',
      'config-expert',
      'design-system-expert',
      'docs-adr-expert',
      'elasticsearch-expert',
      'mcp-expert',
      'subagent-architect',
      'test-expert',
      'type-expert',
    ],
  },
  'behaviours/finding-with-reach': {
    carriedBy: 'only',
    definitions: [
      'accessibility-expert',
      'assumptions-expert',
      'clerk-expert',
      'code-expert',
      'config-expert',
      'design-system-expert',
      'docs-adr-expert',
      'elasticsearch-expert',
      'mcp-expert',
      'reviewer',
      'subagent-architect',
      'test-expert',
      'type-expert',
    ],
  },
  'behaviours/unfinished-work': { carriedBy: 'only', definitions: EDITING_SUBAGENTS },
  // Of the coordinator's two variants only the Lead has the browser; both read the one template.
  'behaviours/signed-in-browser': {
    carriedBy: 'only',
    definitions: [...EDITING_SUBAGENTS, 'coordinator'],
    everyBrowserHolder: true,
  },
  // The coordinator goes without, since it may edit the foundational set. The runner
  // says it in its own words, since it stops there, and does not go on and report. A critic of
  // a plan writes the one file that its prompt names, and changes nothing else.
  'behaviours/foundational-files': {
    carriedBy: 'only',
    definitions: EDITING_SUBAGENTS,
    everyEditorBut: ['coordinator', 'runner', ...PLAN_CRITICS],
  },
};
