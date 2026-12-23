/** From the words of the command line to what the worktree remover receives. */
import { err, ok, type Result } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { runClaudeAgentOps } from '../src/bin/claude-agent-ops-dispatch';

/** Run one command line over two clean worktrees, and give back all that came out of it. */
async function run(argv: readonly string[], removal: Result<void, Error> = ok(undefined)) {
  const removed: string[] = [];
  const started: string[] = [];
  const out: string[] = [];
  const errors: string[] = [];
  const start = (name: string) => () => {
    started.push(name);
  };
  const exitCode = await runClaudeAgentOps(argv, {
    openWorktrees: () => ({
      names: ['agent-a', 'agent-b'],
      readChanges: () => ok([]),
      remove: (name) => {
        removed.push(name);
        return removal;
      },
      prune: () => ok(undefined),
    }),
    handlers: {
      health: start('health'),
      preflight: start('preflight'),
    },
    writeLine: (line) => out.push(line),
    writeErrorLine: (line) => errors.push(line),
  });
  return { exitCode, removed, started, out: out.join('\n'), errors: errors.join('\n') };
}

describe('runClaudeAgentOps', () => {
  it.each([
    { argv: ['cleanup'] },
    { argv: ['cleanup', '--help'] },
    { argv: ['cleanup', '--remove', '-h'] },
  ])('removes nothing: $argv', async ({ argv }) => {
    expect(await run(argv)).toMatchObject({ exitCode: 0, removed: [], errors: '' });
  });

  it('removes the clean worktrees when --remove is given', async () => {
    expect(await run(['cleanup', '--remove'])).toMatchObject({
      exitCode: 0,
      removed: ['agent-a', 'agent-b'],
    });
  });

  it('returns 1 when a removal is refused', async () => {
    const refusal = err(new Error('worktree is locked'));

    expect(await run(['cleanup', '--remove'], refusal)).toMatchObject({ exitCode: 1 });
  });

  it.each([
    { argv: ['clean', '--remove'], word: 'clean' },
    { argv: ['cleanup', '--remove', '--force'], word: '--force' },
    { argv: ['cleanup', 'agent-a', '--remove'], word: 'agent-a' },
  ])('refuses $argv with the help and then the error, last', async ({ argv, word }) => {
    const help = await run(['--help']);

    const refused = await run(argv);

    expect(refused).toMatchObject({ exitCode: 2, removed: [], started: [], out: '' });
    expect(refused.errors.startsWith(help.out)).toBe(true);
    expect(refused.errors.split('\n').at(-1)).toMatch(new RegExp(`^Error: .*'${word}'`, 'u'));
  });

  it('starts the action that is named, and only that one', async () => {
    expect(await run(['health'])).toMatchObject({ exitCode: 0, started: ['health'], removed: [] });
  });

  it('prints the help and starts no action when none is named', async () => {
    const help = await run(['--help']);

    expect(await run([])).toEqual(help);
    expect(help).toMatchObject({ exitCode: 0, started: [], removed: [], errors: '' });
    expect(help.out).not.toBe('');
  });

  it('starts no action when help is asked for', async () => {
    expect(await run(['health', '--help'])).toMatchObject({ exitCode: 0, started: [] });
  });
});
