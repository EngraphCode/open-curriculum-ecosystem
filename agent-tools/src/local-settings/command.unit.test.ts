import { err, ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { type CommandRun } from '../core/terminal-output.js';
import { runLocalSettings } from './command.js';

const LINES = '{"env": {"PLACE": "here"}}';

/** A computer with one settings file; gives a way to run the command, and to see the file. */
function computer(text: string): {
  readonly run: (...argv: readonly string[]) => CommandRun;
  readonly file: () => string;
} {
  let file = text;
  return {
    file: () => file,
    run: (...argv) =>
      runLocalSettings({
        argv,
        readLines: (path) => (path === 'lines.json' ? ok(LINES) : err(new Error('no lines file'))),
        settings: {
          read: () => ok(file),
          replace: (_before, after) => {
            file = after;
            return ok(undefined);
          },
        },
      }),
  };
}

describe('runLocalSettings', () => {
  it('shows the lines that it adds and removes, and nothing of the file', () => {
    const { run, file } = computer('{"env":{"TOKEN":"a-made-secret"}}');
    const add = run('add', 'lines.json');
    expect(add).toMatchObject({ exitCode: 0, errors: [] });
    expect(add.output).toContain('Added env.PLACE: "here"');
    expect(add.output.join()).not.toContain('a-made-secret');
    expect(JSON.parse(file())).toEqual({ env: { TOKEN: 'a-made-secret', PLACE: 'here' } });
    expect(run('remove', 'lines.json').output).toContain('Removed env.PLACE: "here"');
    expect(JSON.parse(file())).toEqual({ env: { TOKEN: 'a-made-secret' } });
  });

  it('says so when there is nothing to do', () => {
    const { run } = computer('{"env":{"PLACE":"here"}}');
    expect(run('add', 'lines.json')).toEqual({
      exitCode: 0,
      output: ['They are all there already. Nothing was changed.'],
      errors: [],
    });
  });

  it('stops and changes nothing when the lines or the settings are at fault', () => {
    const { run, file } = computer('{"env":{"PLACE":"there"}}');
    expect(run('add', 'missing.json').exitCode).toBe(1);
    expect(run('add', 'lines.json').exitCode).toBe(1);
    expect(run('put', 'lines.json').exitCode).toBe(2);
    expect(file()).toBe('{"env":{"PLACE":"there"}}');
  });
});
