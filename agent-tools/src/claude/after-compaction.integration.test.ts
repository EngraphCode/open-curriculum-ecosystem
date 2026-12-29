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
  [`${ROOT}/.claude/outside.md`, 'First read `.agent/sub-agents/templates/guide.md`.'],
  [TEMPLATE, '# Guide'],
]);

/** The hook's context for a payload. The table answers as a disk does: a file's text, or nothing. */
function contextFor(
  payload: Readonly<Record<string, unknown>>,
  environment: { readonly CLAUDE_PROJECT_DIR?: string } = AT_ROOT,
): string {
  const plan = planClaudeSessionIdentityHook(
    { stdinText: JSON.stringify({ session_id: 'a-session', ...payload }), environment },
    (path) => FILES.get(path),
  );
  return plan.hookOutput.hookSpecificOutput?.additionalContext ?? '';
}

const IDENTITY_ONLY = contextFor({});

describe('the SessionStart context after a compaction', () => {
  it.each(['guide', 'lead-guide'])('leads the role %s back to its template first', (role) => {
    const context = contextFor({ source: 'compact', agent_type: role });

    expect(context.startsWith(`${IDENTITY_ONLY}\n`)).toBe(true);
    expect(context).toContain(`Read on \`${TEMPLATE}\``);
    expect(context.indexOf(TEMPLATE)).toBeLessThan(context.indexOf(REGROUNDING));
  });

  it.each([
    ['no role', {}],
    ['a role with no agent file', { agent_type: 'unknown' }],
    ['a role whose file names no template', { agent_type: 'plain' }],
    ['a role whose template is gone', { agent_type: 'lost' }],
    ['a role that leads out of the agents folder', { agent_type: '../outside' }],
    ['a role that is not text', { agent_type: 7 }],
  ])('leads a session with %s to the regrounding page', (_case, fields) => {
    const context = contextFor({ source: 'compact', ...fields });

    expect(context.startsWith(`${IDENTITY_ONLY}\n`)).toBe(true);
    expect(context).toContain(`Read on \`${REGROUNDING}\``);
    expect(context).not.toContain('.agent/sub-agents/templates/');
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
