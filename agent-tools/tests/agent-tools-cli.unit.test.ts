import { Readable } from 'node:stream';

import { describe, expect, it } from 'vitest';

import { ARC_METRICS_HELP_TEXT } from '../src/arc-metrics/cli-options';
import {
  agentToolsCliEnvironmentFromProcessEnv,
  runAgentToolsCli,
} from '../src/bin/agent-tools-cli';
import { ALIGNMENT_CHECK_HELP_TEXT } from '../src/bin/alignment-check-topic';
import { SKILL_USE_HELP_TEXT } from '../src/skill-use/cli-help';
import { WORKTREE_ENV_HELP_TEXT } from '../src/worktree-env/cli';

describe('agent-tools unified CLI', () => {
  it('dispatches agent-identity through the single entrypoint', async () => {
    const result = await runAgentToolsCli({
      argv: ['agent-identity', '--seed', 'example-session-id-001', '--format', 'display'],
      env: {},
      cwd: '/repo',
    });

    expect(result).toMatchObject({ exitCode: 0, stderr: '' });
    expect(result.stdout).toMatch(/^[A-Z][a-z]+ [a-z]+ [A-Z][a-z]+\n$/u);
  });

  it('dispatches collaboration-state actions through the single entrypoint', async () => {
    const result = await runAgentToolsCli({
      argv: ['collaboration-state', 'identity', 'preflight', '--help'],
      env: {},
      cwd: '/repo',
    });

    expect(result).toMatchObject({ exitCode: 0, stderr: '' });
    expect(result.stdout).toContain('identity preflight --platform <platform> --model <model>');
  });

  it("passes a topic's refusal through with the topic's own exit code and message", async () => {
    const result = await runAgentToolsCli({
      argv: ['coordination', 'unknown-action'],
      env: {},
      cwd: '/repo',
    });

    expect(result).toMatchObject({ exitCode: 2, stdout: '' });
    expect(result.stderr).toMatch(/^coordination: unknown action: unknown-action\n/u);
  });

  it('dispatches codex-exec last-message with injected stdin', async () => {
    const event = JSON.stringify({
      type: 'item.completed',
      item: { type: 'agent_message', text: 'Integration ok' },
    });
    const result = await runAgentToolsCli({
      argv: ['codex-exec', 'last-message'],
      env: {},
      cwd: '/repo',
      stdin: Readable.from(event),
    });

    expect(result).toMatchObject({ exitCode: 0, stderr: '' });
    expect(result.stdout).toBe('Integration ok\n');
  });

  it('dispatches coordination help through the single entrypoint', async () => {
    const result = await runAgentToolsCli({
      argv: ['coordination', '--help'],
      env: {},
      cwd: '/repo',
    });

    expect(result).toMatchObject({ exitCode: 0, stderr: '' });
    expect(result.stdout).toContain('coordination successor-name [--base <ref>]');
  });

  it('dispatches arc-metrics through the single entrypoint to its own help', async () => {
    const result = await runAgentToolsCli({
      argv: ['arc-metrics', '--help'],
      env: {},
      cwd: '/repo',
    });

    expect(result).toEqual({ exitCode: 0, stdout: `${ARC_METRICS_HELP_TEXT}\n`, stderr: '' });
  });

  it('dispatches skill-use through the single entrypoint to its own help', async () => {
    const result = await runAgentToolsCli({
      argv: ['skill-use', '--help'],
      env: {},
      cwd: '/repo',
    });

    expect(result).toEqual({ exitCode: 0, stdout: `${SKILL_USE_HELP_TEXT}\n`, stderr: '' });
  });

  it('dispatches worktree-env through the single entrypoint to its own help', async () => {
    const result = await runAgentToolsCli({
      argv: ['worktree-env', '--help'],
      env: {},
      cwd: '/repo',
    });

    expect(result).toEqual({ exitCode: 0, stdout: `${WORKTREE_ENV_HELP_TEXT}\n`, stderr: '' });
  });

  it('dispatches alignment-check through the single entrypoint to its own help', async () => {
    const result = await runAgentToolsCli({
      argv: ['alignment-check', '--help'],
      env: {},
      cwd: '/repo',
    });

    expect(result).toEqual({ exitCode: 0, stdout: `${ALIGNMENT_CHECK_HELP_TEXT}\n`, stderr: '' });
  });

  it('uses one error shape for unknown topics', async () => {
    const result = await runAgentToolsCli({
      argv: ['unknown-topic'],
      env: {},
      cwd: '/repo',
    });

    expect(result).toEqual({
      exitCode: 2,
      stdout: '',
      stderr: `${[
        'Usage: agent-tools <topic> [action] [options]',
        '',
        'Topics:',
        '  agent-identity',
        '  alignment-check',
        '  arc-metrics',
        '  collaboration-state',
        '  branch-touched-files',
        '  context-cost',
        '  coordination',
        '  session-metadata',
        '  codex-exec',
        '  merge-bot',
        '  pr',
        '  pr-watch',
        '  review-cost',
        '  skill-evals',
        '  skill-use',
        '  spawn',
        '  worktree-env',
        '',
        'Error: unknown topic: unknown-topic',
        '',
      ].join('\n')}`,
    });
  });

  it.each(['constructor', 'toString', 'valueOf', 'hasOwnProperty', '__proto__'])(
    'treats the prototype-chain key %p as an unknown topic, not an inherited handler',
    async (protoKey) => {
      const result = await runAgentToolsCli({
        argv: [protoKey],
        env: {},
        cwd: '/repo',
      });

      expect(result).toEqual({
        exitCode: 2,
        stdout: '',
        stderr: `${[
          'Usage: agent-tools <topic> [action] [options]',
          '',
          'Topics:',
          '  agent-identity',
          '  alignment-check',
          '  arc-metrics',
          '  collaboration-state',
          '  branch-touched-files',
          '  context-cost',
          '  coordination',
          '  session-metadata',
          '  codex-exec',
          '  merge-bot',
          '  pr',
          '  pr-watch',
          '  review-cost',
          '  skill-evals',
          '  skill-use',
          '  spawn',
          '  worktree-env',
          '',
          `Error: unknown topic: ${protoKey}`,
          '',
        ].join('\n')}`,
      });
    },
  );

  it('can emit structured lifecycle logs from the shared entrypoint', async () => {
    const result = await runAgentToolsCli({
      argv: [
        '--log-json',
        'agent-identity',
        '--seed',
        'example-session-id-001',
        '--format',
        'kebab',
      ],
      env: {},
      cwd: '/repo',
    });

    expect(result.exitCode).toBe(0);
    expect(result.stderr).toContain('"surface":"agent-tools"');
    expect(result.stderr).toContain('"topic":"agent-identity"');
    expect(result.stderr).toContain('"event":"complete"');
  });
});

describe('the environment the executables hand the CLI', () => {
  it('carries the Codex home the process names, beside the home directory', () => {
    const env = agentToolsCliEnvironmentFromProcessEnv({
      HOME: '/fixture/home-directory',
      CODEX_HOME: '/elsewhere/codex-home',
      UNRELATED: 'left behind',
    });

    expect(env).toMatchObject({
      HOME: '/fixture/home-directory',
      CODEX_HOME: '/elsewhere/codex-home',
    });
    expect(env).not.toHaveProperty('UNRELATED');
  });

  it('carries the state home, which the words of claims heartbeat --doing go under', () => {
    const env = agentToolsCliEnvironmentFromProcessEnv({ XDG_STATE_HOME: '/fixture/state' });

    expect(env).toHaveProperty('XDG_STATE_HOME', '/fixture/state');
  });

  it('names no Codex home where the process names none', () => {
    const env = agentToolsCliEnvironmentFromProcessEnv({ HOME: '/fixture/home-directory' });

    expect(env).not.toHaveProperty('CODEX_HOME');
  });
});
