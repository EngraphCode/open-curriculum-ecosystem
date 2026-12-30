import { describe, expect, it } from 'vitest';

import { openPieces, withoutPiece, withReport } from './open-drift.js';

const line = (what: string, serves = 'none'): string => `- ${what}: ${serves}. Seen in a clone.`;
const report = (keptIn: string, ...lines: readonly string[]) => ({
  text: lines.join('\n'),
  keptIn,
});

/** The number, the words and the report of each piece that waits. */
function waiting(text: string | undefined): readonly unknown[] {
  const pieces = openPieces(text);
  return pieces.ok ? pieces.value.map((one) => [one.piece, one.what, one.report]) : [pieces.error];
}

const FIRST = withReport(
  undefined,
  report('one.md', line('Oven'), line('Bread', 'goal 4'), line('Door')),
  4,
);

describe('the drift that waits for an answer', () => {
  it('holds each piece of drift of a report, with its number', () => {
    expect(waiting(FIRST)).toEqual([
      [1, 'Oven', 'one.md'],
      [2, 'Door', 'one.md'],
    ]);
  });

  it('is nothing before the first report, and after one with no drift', () => {
    expect(waiting(undefined)).toEqual([]);
    expect(waiting(withReport(undefined, report('one.md', line('Bread', 'goal 4')), 4))).toEqual(
      [],
    );
  });

  it('keeps a piece that a later report does not name, and does not double one that it does', () => {
    const second = withReport(FIRST, report('two.md', line('Door'), line('Roof')), 4);
    expect(waiting(second)).toEqual([
      [1, 'Oven', 'one.md'],
      [2, 'Door', 'two.md'],
      [3, 'Roof', 'two.md'],
    ]);
  });

  it('lets a piece go once it is answered, and takes it again, by a new number, when it moves again', () => {
    const answered = withoutPiece(FIRST, 1);
    const text = answered.ok ? answered.value.text : undefined;
    expect(waiting(text)).toEqual([[2, 'Door', 'one.md']]);
    expect(waiting(withReport(text, report('two.md', line('Oven')), 4))).toEqual([
      [2, 'Door', 'one.md'],
      [3, 'Oven', 'two.md'],
    ]);
  });

  it('refuses an answer to a piece that does not wait, and names those that do', () => {
    expect(withoutPiece(FIRST, 7)).toEqual({
      ok: false,
      error: 'no piece 7 waits for an answer; these do: 1, 2',
    });
  });

  it('leaves a file that cannot be read as it is, so that it still stops every start', () => {
    expect(withReport('no json', report('one.md', line('Oven')), 4)).toBe('no json');
    expect(openPieces('no json').ok).toBe(false);
  });
});
