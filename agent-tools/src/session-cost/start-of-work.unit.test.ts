import { describe, expect, it } from 'vitest';

import { pageRead, startOf, type Call, type Work } from './start-of-work.js';
import type { ToolCall } from './tool-calls.js';
import type { Row } from './transcript.js';

const PAGE = 'skills/write-code/PAGE.md';
const AT = '2027-01-04T10:00:00.000Z';
const placed = (uuid: string) => ({ uuid, at: AT, session: undefined });

const tool = (name: string, over: Partial<ToolCall> = {}): ToolCall => ({
  id: name,
  name,
  path: undefined,
  command: undefined,
  ...over,
});
const call = (key: string, held: number, ...tools: ToolCall[]): Call => ({
  key,
  at: AT,
  used: { uses: [], held, isDearer: false, searches: 0 },
  tools,
});
const noUsage = (key: string): Call => ({ key, at: AT, used: undefined, tools: [] });
const rowOf = ({ key, used, tools }: Call): Row => ({
  kind: 'call',
  ...placed(key),
  key,
  used,
  tools,
});
const cut: Row = { kind: 'cut', ...placed('cut') };
const gave = (id: string): Row => ({
  kind: 'user',
  ...placed(`gave-${id}`),
  isMeta: true,
  text: '',
  results: [{ id, characters: 4 }],
  agent: undefined,
});
const work = (...calls: Call[]): Work => ({ calls, rows: calls.map(rowOf) });

describe('the start of work', () => {
  it.each(['Edit', 'Write', 'NotebookEdit', 'Agent'])('has its first act at %s', (name) => {
    const start = startOf(
      work(call('a', 10), call('b', 20, tool(name)), call('c', 30, tool('Write'))),
    );

    expect(start).toMatchObject({ first: 10, act: { name, held: 20 } });
  });

  it.each(['Read', 'Bash', 'SendMessage'])('has no act at %s', (name) => {
    expect(startOf(work(call('a', 10, tool(name)))) ?? 'no start').toMatchObject({
      act: undefined,
    });
  });

  it('does not know what a request held that gives no usage, and takes no other for it', () => {
    const start = startOf(work(noUsage('a'), call('b', 20), noUsage('c')));

    expect(start).toMatchObject({ first: undefined, last: undefined });
  });

  it('counts the cuts before the act, and all of them where there is none', () => {
    const first = call('a', 10);
    const act = call('b', 20, tool('Edit'));
    const rows = [rowOf(first), cut, rowOf(act), cut, cut];

    expect(startOf({ calls: [first, act], rows })?.cuts).toBe(1);
    expect(startOf({ calls: [first], rows: [rowOf(first), cut, cut] })?.cuts).toBe(2);
  });
});

describe('a page before the first edit of code', () => {
  it.each(['.ts', '.tsx', '.js', '.mjs', '.css', '.py', '.sh'])(
    'takes %s for code',
    (extension) => {
      const written = tool('Write', { path: `/b/new${extension}` });

      expect(pageRead(work(call('a', 10, written)), PAGE).edit).toBe(written);
    },
  );

  it.each([
    { name: 'its own path', page: PAGE, path: `/repo/${PAGE}`, how: 'read' },
    { name: 'a slash before it', page: `/${PAGE}`, path: `/repo/${PAGE}`, how: 'read' },
    { name: 'a longer name', page: PAGE, path: `/repo/my-${PAGE}`, how: 'not read' },
    { name: 'a longer ending', page: PAGE, path: `/repo/${PAGE}/other.md`, how: 'not read' },
  ])('knows it by $name', ({ page, path, how }) => {
    const reads = call('a', 10, tool('Read', { path }));

    expect(pageRead({ calls: [reads], rows: [rowOf(reads), gave('Read')] }, page).how).toBe(how);
  });
});
