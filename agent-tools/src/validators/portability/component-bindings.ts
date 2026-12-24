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
}

/**
 * The bindings, keyed by component: its path under the components directory, without `.md`
 * (`principles/reviewer-mandate`).
 */
export type ComponentRules = Readonly<Record<string, ComponentBinding>>;

/** The definitions with a tool that edits files, less the coordinator, which may edit the foundational set. */
const EDITING_SUBAGENTS = ['builder', 'implementer', 'planner'];

const CORPUS_AND_CRICKET = [
  'corpus-mapper',
  'corpus-meta',
  'corpus-reducer',
  'corpus-voter',
  'cricket-judgement',
  'cricket-procedure',
];

/** This repository's bindings. */
export const COMPONENT_RULES: ComponentRules = {
  'principles/reviewer-mandate': {
    carriedBy: 'all-but',
    definitions: ['adjudicator', 'coordinator', ...EDITING_SUBAGENTS, ...CORPUS_AND_CRICKET],
  },
  'behaviours/flag-conflicts': { carriedBy: 'all-but', definitions: CORPUS_AND_CRICKET },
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
  'behaviours/foundational-files': { carriedBy: 'only', definitions: EDITING_SUBAGENTS },
};
