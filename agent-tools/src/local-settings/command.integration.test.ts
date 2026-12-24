import { err, ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { type CommandRun } from '../core/terminal-output.js';
import { runLocalSettings } from './command.js';

const SETTINGS_PATH = 'checkout/.claude/settings.local.json';
const LINES = '{"env": {"PLACE": "here"}}';

/** A computer with one settings file; gives a way to run the command, and to see the file. */
function computer(
  text: string,
  { answer = 'yes', atTerminal = true, lines = LINES } = {},
): {
  readonly run: (...argv: readonly string[]) => CommandRun;
  readonly file: () => string;
  /** What the person was shown before they answered, and the file as it then was. */
  readonly asked: () => readonly { readonly shown: string; readonly file: string }[];
} {
  let file = text;
  const asked: { shown: string; file: string }[] = [];
  return {
    file: () => file,
    asked: () => asked,
    run: (...argv) =>
      runLocalSettings({
        argv,
        person: {
          atTerminal,
          ask: (shown) => {
            asked.push({ shown: shown.join('\n'), file });
            return answer;
          },
        },
        readLines: (path) => (path === 'lines.json' ? ok(lines) : err(new Error('no lines file'))),
        settings: {
          path: SETTINGS_PATH,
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
  it('shows the file and the exact lines before it writes, and nothing of the content', () => {
    const before = '{"env":{"TOKEN":"a-made-secret"}}';
    const { run, file, asked } = computer(before);
    expect(run('add', 'lines.json')).toMatchObject({ exitCode: 0, errors: [] });
    const first = asked()[0];
    expect(first?.file).toBe(before);
    expect(first?.shown).toContain(SETTINGS_PATH);
    expect(first?.shown).toContain('env.PLACE: "here"');
    expect(first?.shown).not.toContain('a-made-secret');
    expect(JSON.parse(file())).toEqual({ env: { TOKEN: 'a-made-secret', PLACE: 'here' } });
    expect(run('remove', 'lines.json').exitCode).toBe(0);
    expect(asked()[1]?.shown).toContain('env.PLACE: "here"');
    expect(JSON.parse(file())).toEqual({ env: { TOKEN: 'a-made-secret' } });
  });

  it.each(['', 'y', 'no', 'YES'])('writes nothing when the answer is %j', (answer) => {
    const { run, file } = computer('{}', { answer });
    expect(run('add', 'lines.json').exitCode).toBe(1);
    expect(file()).toBe('{}');
  });

  it('asks nothing and writes nothing where no person is at a terminal', () => {
    const { run, file, asked } = computer('{}', { atTerminal: false });
    expect(run('add', 'lines.json').exitCode).toBe(1);
    expect(asked()).toEqual([]);
    expect(file()).toBe('{}');
  });

  it('shows what is written, also where a character cannot be seen', () => {
    const lines = JSON.stringify({ env: { PLACE: 'he\u202Ere\u00E9\u007F' } });
    const { run, asked } = computer('{}', { lines });
    run('add', 'lines.json');
    expect(asked()[0]?.shown).toContain(String.raw`env.PLACE: "he\u202ere\u00e9\u007f"`);
  });

  it('says so when there is nothing to do, and asks nothing', () => {
    const { run, asked } = computer('{"env":{"PLACE":"here"}}');
    expect(run('add', 'lines.json')).toEqual({
      exitCode: 0,
      output: ['They are all there already. Nothing was changed.'],
      errors: [],
    });
    expect(asked()).toEqual([]);
  });

  it('stops and changes nothing when the lines or the settings are at fault', () => {
    const { run, file } = computer('{"env":{"PLACE":"there"}}');
    expect(run('add', 'missing.json').exitCode).toBe(1);
    expect(run('add', 'lines.json').exitCode).toBe(1);
    expect(run('put', 'lines.json').exitCode).toBe(2);
    expect(file()).toBe('{"env":{"PLACE":"there"}}');
  });
});
