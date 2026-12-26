/** Proves which words of a command, and of what a step says, are read as paths. */

import { describe, expect, it } from 'vitest';

import { pathsInBackticks, wordsOfCommand, type SaidWord } from './said-words.js';

const pathsOf = (words: readonly SaidWord[]): readonly string[] =>
  words.filter(({ isPath }) => isPath).map(({ text }) => text);

describe('the paths of a command', () => {
  it.each([
    ['a file', 'node scripts/pairs.mjs data/notes.txt', ['scripts/pairs.mjs', 'data/notes.txt']],
    ['what it is sent to', 'node a/b.mjs>c/d.md', ['a/b.mjs', 'c/d.md']],
    ['a file after two dashes', 'git diff -- docs/a.md', ['docs/a.md']],
    ['a file after an option with its value', 'tool --max=3 docs/a.md', ['docs/a.md']],
    ['a file that an option rewrites', 'prettier --write docs/a.md', ['docs/a.md']],
    ['a file after a short option', 'tee -a docs/a.md', ['docs/a.md']],
    ['the file of an option', 'tool --out x/y.md --config lib/x.json', ['x/y.md', 'lib/x.json']],
    ['the file in an option', 'tool --out=x/y.md', ['x/y.md']],
    ['a test after an option', 'node --test tests/a.test.ts', ['tests/a.test.ts']],
  ])('has %s', (_what, command, paths) => {
    expect(pathsOf(wordsOfCommand(command))).toStrictEqual(paths);
  });

  it.each([
    ['the value of an option', 'pnpm --filter @scope/tool run --kind a/b --mode=c/d test'],
    ['a pattern in quotes', "grep -c 'and/or' notes"],
    ['a glob', 'prettier docs/*.md'],
    ['a web address', 'curl https://example.org/a.md'],
    ['a package', 'pnpm exec @scope/tool'],
    ['a variable', 'MODE=a/b tool'],
    ['what is thrown away', 'tool 2>/dev/null'],
  ])('has none for %s', (_what, command) => {
    expect(pathsOf(wordsOfCommand(command))).toStrictEqual([]);
  });
});

describe('the words that may name a file', () => {
  it.each([
    ['in quotes', 'prettier "docs/two words.md"', 'docs/two words.md'],
    ['after an option', 'tool --count docs', 'docs'],
    ['in an option', 'tool --folder=docs/new', 'docs/new'],
    ['with no folder', 'prettier a.md', 'a.md'],
  ])('hold one %s', (_what, command, text) => {
    expect(wordsOfCommand(command)).toContainEqual({ text, isPath: false });
  });
});

describe('the paths between backticks', () => {
  it.each([
    ['a path', 'Write `docs/a.md`.', ['docs/a.md']],
    ['a file with no folder', 'Read `notes.txt`.', ['notes.txt']],
    [
      'the program and the file of a command',
      'Run `node scripts/mark.ts --all docs/a.md`.',
      ['scripts/mark.ts', 'docs/a.md'],
    ],
    ['no prose with a space', 'Mark it `yes and/or no`.', []],
    ['no pattern in a command', 'Run `prettier docs/*.md`.', []],
    ['no value of an option in a command', 'Run `tool --kind a/b --mode=c/d test`.', []],
    ['no field', 'Copy `title` and `estimate_minutes`.', []],
    ['no glob', 'It reads `docs/*.md`.', []],
    ['no search pattern', 'Find `^a/b$`.', []],
    ['nothing between two pairs', 'Mark it `needs mend`/`all fine`.', []],
    ['no path outside of backticks', 'Mark it yes and/or no in docs/a.md.', []],
  ])('are read: %s', (_what, text, paths) => {
    expect(pathsOf(pathsInBackticks(text))).toStrictEqual(paths);
  });
});
