/**
 * The folders, relative to the repository root, whose Markdown may cite a comms event as
 * evidence, so an event cited in any of them is archived only once the digest covers it.
 *
 * @remarks
 * PDR-094 Invariant 3 names "a decision record, a pattern, a governance doc". Decision
 * records stand under `docs/` and the Practice Core; patterns in active memory; contracts in
 * executive memory. Governance docs are the texts that steer agents: directives, skills,
 * reference pages, the sub-agents' definitions, and pages of `docs/`. `comms-provenance-check`
 * and `comms-archive-move` both read this one list, so neither can archive what the other would
 * refuse. A root that cannot be read fails the check: whoever removes
 * a folder named here takes it out of this list too.
 *
 * @packageDocumentation
 */
export const PERMANENT_RECORD_ROOTS = [
  'docs',
  '.agent/practice-core/decision-records',
  '.agent/memory/active/patterns',
  '.agent/memory/executive',
  '.agent/directives',
  '.agent/skills',
  '.agent/reference',
  '.agent/sub-agents',
] as const;
