import { describe, expect, it } from 'vitest';

import { linesOf } from './lines.js';

/** The lines of a text that is read so many bytes at a time. */
function linesBy(pieceBytes: number, text: string): readonly string[] {
  const bytes = Buffer.from(text);
  const lines: string[] = [];
  let at = 0;
  const read = (piece: Buffer): number => {
    const size = bytes.copy(piece, 0, at);
    at += size;
    return size;
  };
  linesOf(read, (line) => lines.push(line), pieceBytes);
  return lines;
}

describe('linesOf', () => {
  it.each([1, 2, 3, 5, 100])('gives each line whole where %i bytes are read at a time', (size) => {
    expect(linesBy(size, 'one\n\nzwölf €\nhalf a li')).toEqual(['one', '', 'zwölf €', 'half a li']);
  });

  it('gives no line after the last end of a line, and none of nothing', () => {
    expect(linesBy(4, 'one\n')).toEqual(['one']);
    expect(linesBy(4, '')).toEqual([]);
  });
});
