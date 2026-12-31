import { describe, expect, it } from 'vitest';

import { planClaudeSessionIdentityHook } from './session-identity-hook.js';

const ROOT = '/project';
const AT_ROOT = { CLAUDE_PROJECT_DIR: ROOT };
const REGROUNDING = `${ROOT}/.agent/skills/start-right/references/regrounding.md`;
const TEMPLATE = `${ROOT}/.agent/sub-agents/templates/guide.md`;

/** Two roles that share one template, one that names none, and one whose template is gone. */
const FILES: ReadonlyMap<string, string> = new Map([
  [`${ROOT}/.claude/agents/guide.md`, 'First read `.agent/sub-agents/templates/guide.md`, whole.'],
  [`${ROOT}/.claude/agents/lead-guide.md`, 'First read `.agent/sub-agents/templates/guide.md`.'],
  [`${ROOT}/.claude/agents/plain.md`, 'You help with whatever is asked.'],
  [`${ROOT}/.claude/agents/lost.md`, 'First read `.agent/sub-agents/templates/lost.md`.'],
  [`${ROOT}/.claude/agents/../outside.md`, 'First read `.agent/sub-agents/templates/guide.md`.'],
  [TEMPLATE, '# Guide'],
]);

/** The hook's context for a payload. The table answers as a disk does: a file's text, or nothing. */
function contextFor(
  payload: Readonly<Record<string, unknown>>,
  environment: { readonly CLAUDE_PROJECT_DIR?: string } = AT_ROOT,
): string {
  const plan = planClaudeSessionIdentityHook(
    { stdinText: JSON.stringify({ session_id: 'a-session', ...payload }), environment },
    { readText: (path) => FILES.get(path), list: () => [] },
  );
  return plan.hookOutput.hookSpecificOutput?.additionalContext ?? '';
}

const IDENTITY_ONLY = contextFor({});

describe('the SessionStart context after a compaction', () => {
  it.each(['guide', 'lead-guide'])('leads the role %s back to its template first', (role) => {
    const context = contextFor({ source: 'compact', agent_type: role });

    expect(context.startsWith(`${IDENTITY_ONLY}\n`)).toBe(true);
    expect(context).toContain(TEMPLATE);
    expect(context.indexOf(TEMPLATE)).toBeLessThan(context.indexOf(REGROUNDING));
  });

  it.each([
    ['no role', {}],
    ['a role with no agent file', { agent_type: 'unknown' }],
    ['a role whose file names no template', { agent_type: 'plain' }],
    ['a role whose template is gone', { agent_type: 'lost' }],
    ['a role that leads out of the agents folder', { agent_type: '../outside' }],
    ['a role that is not text', { agent_type: ['guide'] }],
  ])('gives a session with %s the same text, but takes no role for granted', (_case, fields) => {
    const withPath = contextFor({ source: 'compact', agent_type: 'guide' });

    expect(contextFor({ source: 'compact', ...fields })).toBe(
      withPath
        .replace('your agent role,', 'your agent role, if you have one,')
        .replace(`: \`${TEMPLATE}\``, ''),
    );
  });

  it.each([
    ['a role', { agent_type: 'guide' }],
    ['no role', {}],
  ])('lets the definition and a stop outrank the steps, with %s', (_case, fields) => {
    const context = contextFor({ source: 'compact', ...fields });

    expect(context).toContain('unless it says otherwise, take the four first steps');
    expect(context).toContain('If the human engineer had stopped you, stay stopped.');
  });

  it.each(['startup', 'resume', 'clear', 'fork', undefined])(
    'adds nothing when the source is %s',
    (source) => {
      expect(contextFor({ source, agent_type: 'guide' })).toBe(IDENTITY_ONLY);
    },
  );

  it.each(['agent-1', ''])('adds nothing for a subagent, whose agent_id is "%s"', (agentId) => {
    expect(contextFor({ source: 'compact', agent_type: 'guide', agent_id: agentId })).toBe(
      IDENTITY_ONLY,
    );
  });

  it.each([{}, { CLAUDE_PROJECT_DIR: ' ' }])(
    'adds nothing when the project folder is not given: %o',
    (environment) => {
      expect(contextFor({ source: 'compact', agent_type: 'guide' }, environment)).toBe(
        IDENTITY_ONLY,
      );
    },
  );
});
