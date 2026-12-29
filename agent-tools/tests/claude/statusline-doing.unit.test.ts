/**
 * The statusline's `doing:` row: the session's own words on what it is doing
 * now, from its own small file.
 */
import { describe, expect, it } from 'vitest';

import { DIM, RESET } from '../../src/claude/statusline-ansi';
import { doingRow, resolveDoingStateDir } from '../../src/claude/statusline-doing';
import { posixPath } from '../../src/hook-policy/test-helpers/posix-path';

const NOW = new Date('2026-03-04T12:00:00Z');
const TWELVE_MINUTES_AGO = '2026-03-04T11:48:00Z';
const THIRTY_MINUTES_AGO = '2026-03-04T11:30:00Z';
const PAST_THIRTY_MINUTES = '2026-03-04T11:29:59Z';

const said = (words: unknown, written_at: unknown): string => JSON.stringify({ words, written_at });
const row = (text: string | undefined, columns?: string): string | undefined =>
  doingRow(text, NOW, columns);

describe('doingRow', () => {
  it('shows the words and how long ago they were written', () => {
    expect(row(said('reading the logs', TWELVE_MINUTES_AGO))).toBe('doing: reading the logs (12m)');
  });

  it('is not yet old at thirty minutes', () => {
    expect(row(said('testing', THIRTY_MINUTES_AGO))).toBe('doing: testing (30m)');
  });

  it('dims a row older than thirty minutes', () => {
    expect(row(said('testing', PAST_THIRTY_MINUTES))).toBe(`${DIM}doing: testing (30m)${RESET}`);
  });

  it('shows words from a few minutes ahead as just written', () => {
    expect(row(said('testing', '2026-03-04T12:05:00Z'))).toBe('doing: testing (0m)');
  });

  it('cuts the words to the width and keeps the age', () => {
    expect(row(said('a'.repeat(60), TWELVE_MINUTES_AGO), '30')).toBe(
      `doing: ${'a'.repeat(12)}… (12m)`,
    );
  });

  it('lets no control character or line break reach the screen', () => {
    expect(row(said('one\ntwo\u001b[2J\u0007', TWELVE_MINUTES_AGO))).toBe(
      'doing: one two[2J (12m)',
    );
  });

  it.each([
    ['there is no file', undefined],
    ['the file is half written', '{"words": "x'],
    ['the file holds something else', '[1, 2]'],
    ['the words are no text', said(7, TWELVE_MINUTES_AGO)],
    ['the time cannot be read', said('x', 'yesterday')],
    ['nothing is left to show', said('\u0007', TWELVE_MINUTES_AGO)],
    ['the time is well in the future', said('x', '2026-03-04T12:05:01Z')],
    ['the words are over the limit', said('a'.repeat(61), TWELVE_MINUTES_AGO)],
  ])('gives no row when %s', (_case, text) => {
    expect(row(text)).toBeUndefined();
  });
});

describe('resolveDoingStateDir', () => {
  it.each([undefined, ''])('uses the home folder where the state home is %j', (stateHome) => {
    expect(posixPath(resolveDoingStateDir(stateHome, '/fixture/home-directory') ?? '')).toBe(
      '/fixture/home-directory/.local/state/practice-statusline-doing',
    );
  });

  it('knows no folder where neither is set', () => {
    expect(resolveDoingStateDir('', '')).toBeUndefined();
  });
});
