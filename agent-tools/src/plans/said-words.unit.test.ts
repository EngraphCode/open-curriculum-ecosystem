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
  ])('has %s', (_what, command, paths) => {
    expect(pathsOf(wordsOfCommand(command))).toStrictEqual(paths);
  });

  it.each([
    ['the value of an option', 'pnpm --filter @scope/tool run --config lib/x.json test'],
    ['a pattern in quotes', "grep -c 'and/or' notes"],
    ['a glob', 'prettier docs/*.md'],
    ['a web address', 'curl https://example.org/a.md'],
    ['a package', 'pnpm exec @scope/tool'],
    ['a variable', 'MODE=a/b tool'],
  ])('has none for %s', (_what, command) => {
    expect(pathsOf(wordsOfCommand(command))).toStrictEqual([]);
  });
});

describe('the words that may name a file', () => {
  it.each([
    ['in quotes', 'prettier "docs/two words.md"', 'docs/two words.md'],
    ['after an option', 'prettier --check docs/a.md', 'docs/a.md'],
    ['in an option', 'tool --file=docs/a.md', 'docs/a.md'],
    ['with no folder', 'prettier a.md', 'a.md'],
  ])('hold one %s', (_what, command, text) => {
    expect(wordsOfCommand(command)).toContainEqual({ text, isPath: false });
  });
});

describe('the paths between backticks', () => {
  it.each([
    ['a path', 'Write `docs/a.md`.', ['docs/a.md']],
    ['a file with no folder', 'Read `notes.txt`.', ['notes.txt']],
    ['no field', 'Copy `title` and `estimate_minutes`.', []],
    ['no glob', 'It reads `docs/*.md`.', []],
    ['no search pattern', 'Find `^a/b$`.', []],
    ['no path outside of backticks', 'Mark it yes and/or no in docs/a.md.', []],
  ])('are read: %s', (_what, text, paths) => {
    expect(pathsOf(pathsInBackticks(text))).toStrictEqual(paths);
  });
});
