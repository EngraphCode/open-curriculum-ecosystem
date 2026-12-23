import { describe, expect, it } from 'vitest';

import { parseCliArgs } from '../src/bin/claude-agent-ops-cli';

describe('parseCliArgs', () => {
  it.each([
    { argv: ['help'] },
    { argv: ['--help'] },
    { argv: ['-h'] },
    { argv: ['cleanup', '--help'] },
    { argv: ['cleanup', '-h'] },
    { argv: ['cleanup', '--remove', '--help'] },
    { argv: ['cleanup', '--no-such-option', '--help'] },
    { argv: ['health', 'no-such-operand', '-h'] },
    { argv: ['no-such-command', '--help'] },
  ])('answers a request for help with help alone: $argv', ({ argv }) => {
    expect(parseCliArgs(argv)).toMatchObject({ ok: true, value: { command: 'help' } });
  });

  it('asks for removal only when --remove is given', () => {
    expect(parseCliArgs(['cleanup'])).toMatchObject({
      ok: true,
      value: { command: 'cleanup', remove: false },
    });
    expect(parseCliArgs(['cleanup', '--remove'])).toMatchObject({
      ok: true,
      value: { command: 'cleanup', remove: true },
    });
  });

  it.each([
    { argv: ['cleanup', '--dry-run'] },
    { argv: ['cleanup', '--remove', '--force'] },
    { argv: ['cleanup', '--watch'] },
    { argv: ['health', '--remove'] },
  ])('refuses an option the command does not have: $argv', ({ argv }) => {
    expect(parseCliArgs(argv)).toMatchObject({ ok: false });
  });

  it('refuses a named worktree, which cleanup would otherwise widen to all of them', () => {
    expect(parseCliArgs(['cleanup', 'agent-a', '--remove'])).toMatchObject({ ok: false });
  });

  it('refuses an unknown command', () => {
    expect(parseCliArgs(['clean'])).toMatchObject({ ok: false });
  });

  it('answers no command with help', () => {
    expect(parseCliArgs([])).toMatchObject({ ok: true, value: { command: 'help' } });
  });
});
