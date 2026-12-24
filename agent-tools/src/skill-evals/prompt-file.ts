/**
 * The prompt file of a projected case, and the tools it gives the agent.
 *
 * @remarks
 * The runner takes one grant for a whole suite, so a suite that holds a case
 * that writes grants Write and Edit to all of it. Every case that declares no
 * file to be written therefore has both tools disallowed by name, and runs
 * under the conditions it had before any case beside it wrote (tried on
 * runner 2.1.358).
 *
 * @packageDocumentation
 */

/** The runner's arguments that let a suite's agents use Write and Edit; the runner reads the tools in this form. */
export const WRITE_GRANT: readonly string[] = ['--allow-tools', 'Write(*)', 'Edit(*)'];

/** The lines of a prompt's frontmatter that say which tools its case may use. */
function toolLines(writes: boolean): readonly string[] {
  return writes
    ? ['allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]']
    : ['allowed_tools: [Read, Glob, Grep, Skill]', 'disallowed_tools: [Write, Edit]'];
}

/** What one prompt file is made from. */
interface PromptParts {
  readonly name: string;
  readonly maxTurns: number;
  readonly timeoutSeconds: number;
  /** Whether the case may use Write and Edit. */
  readonly writes: boolean;
  readonly body: string;
}

/** The runner's prompt file: run limits and tools in the frontmatter, the prompt as the body. */
export function promptFile(parts: PromptParts): string {
  return [
    '---',
    `name: ${parts.name}`,
    `max_turns: ${parts.maxTurns}`,
    `timeout_seconds: ${parts.timeoutSeconds}`,
    ...toolLines(parts.writes),
    '---',
    '',
    parts.body,
    '',
  ].join('\n');
}
