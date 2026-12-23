import { describe, expect, it } from 'vitest';

import { segmentCommand } from './shell-words.js';

/** The words of each segment, as plain text. */
function texts(command: string): readonly (readonly string[])[] {
  return segmentCommand(command).map((segment) => segment.map((word) => word.text));
}

describe('segmentCommand — where a quoted span ends', () => {
  it('ends an ANSI-C span at the first quote that no backslash escapes', () => {
    expect(texts(String.raw`echo $'\c' ; ls ; echo 'x'`)).toStrictEqual([
      ['echo', String.raw`\c`],
      ['ls'],
      ['echo', 'x'],
    ]);
    expect(texts(String.raw`echo $'\cA\'' ; ls`)).toStrictEqual([['echo', "\u0001'"], ['ls']]);
  });

  it('reads an ANSI-C span after a run of dollars', () => {
    expect(texts(String.raw`echo $$$'a\tb' ; ls`)).toStrictEqual([['echo', '$$a\tb'], ['ls']]);
    expect(texts("echo $$'a' ; ls")).toStrictEqual([['echo', '$$a'], ['ls']]);
  });

  it('reads the line by the ANSI-C span, and carries the rest of it as nested commands where shells part on the end of the span', () => {
    const [echo, ...rest] = segmentCommand(String.raw`echo $$'\'' ; ls 'x`);

    expect(rest.map((words) => words.map((word) => word.text))).toStrictEqual([['ls', 'x']]);

    expect(echo?.[1]?.nested.flatMap(texts)).toContainEqual(['ls', 'x']);
  });
});

describe('segmentCommand — a here-document delimiter continued over a line', () => {
  it('joins a continued line of an expanding body before it looks for the delimiter', () => {
    expect(texts('cat <<EOF\nx\nEO\\\nF\nls')).toStrictEqual([['cat', '<<EOF'], ['ls']]);
    expect(texts('cat <<-EOF\n\tEO\\\nF\nls')).toStrictEqual([['cat', '<<-EOF'], ['ls']]);
  });

  it('keeps the lines apart after an escaped backslash and in a literal body', () => {
    expect(texts('cat <<EOF\nEO\\\\\nF\nls\nEOF')).toStrictEqual([['cat', '<<EOF']]);
    expect(texts("cat <<'EOF'\nEO\\\nF\nls\nEOF")).toStrictEqual([['cat', '<<EOF']]);
  });

  it('joins the delimiter word itself, which stays unquoted', () => {
    const [cat, ...rest] = segmentCommand('cat <<EO\\\nF\n$(ls)\nEOF\npwd');

    expect(cat?.map((word) => word.text)).toStrictEqual(['cat', '<<EOF', '<<']);
    expect(cat?.[2]?.nested).toStrictEqual(['ls']);
    expect(rest.map((words) => words.map((word) => word.text))).toStrictEqual([['pwd']]);
    expect(texts('cat <<\\\n EOF\nx\nEOF\npwd')).toStrictEqual([['cat', '<<EOF'], ['pwd']]);
  });
});
