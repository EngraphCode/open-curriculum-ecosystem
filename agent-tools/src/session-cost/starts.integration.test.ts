import { describe, expect, it } from 'vitest';

import type { JsonObject } from '../core/json.js';
import {
  at,
  call,
  cut,
  derived,
  EARLIER,
  lines,
  PRIVATE,
  run,
  SESSION,
  SUBAGENTS,
  usage,
  user,
} from './test-helpers/made-up-logs.js';

const PAGE = 'skills/write-code/PAGE.md';
const uses = (...tools: (readonly [string, string, JsonObject])[]): JsonObject => ({
  content: tools.map(([id, name, input]) => ({ type: 'tool_use', id, name, input })),
});
const gave = (
  id: string,
  minute: string,
  content: JsonObject[string],
  over: JsonObject = {},
): JsonObject =>
  user(`gave-${id}`, minute, [{ type: 'tool_result', tool_use_id: id, content, ...over }]);
const read = (id: string, file: string): readonly [string, string, JsonObject] => [
  id,
  'Read',
  { file_path: file },
];
const held = (tokens: number): JsonObject => usage([1, 2, 3, tokens - 6, 999]);
/** The lines of a start, which stand under the line that begins so. */
const linesUnder = (output: readonly string[], start: string): readonly string[] => {
  const below = output.slice(output.findIndex((line) => line.startsWith(start)) + 1);
  return below.slice(
    0,
    below.findIndex((line) => !line.startsWith('    ')),
  );
};

const agent = (id: string, minute: string, first: number, act?: number): [string, string] => [
  `${SUBAGENTS}/agent-${id}.jsonl`,
  lines([
    user(id, minute, 'go'),
    call(`${id}-1`, minute, held(first)),
    ...(act === undefined
      ? []
      : [call(`${id}-2`, minute, held(act), uses(['x', 'Agent', { prompt: PRIVATE }]))]),
  ]),
];
const kind = (id: string, agentType: string): [string, string] => [
  `${SUBAGENTS}/agent-${id}.meta.json`,
  JSON.stringify({ agentType }),
];

describe('session-cost --starts', () => {
  const main = lines([
    user('m', '00', PRIVATE),
    // One call in two rows, with a tool in each.
    call('m1', '01', held(1000), uses(read('r1', '/a/small.md'))),
    call('m1', '01', held(1000), uses(read('r2', '/a/large.md'))),
    gave('r1', '02', 'four'),
    gave('r2', '02', [{ type: 'text', text: 'x'.repeat(1200) }]),
    cut('m', '03'),
    call('m2', '04', held(700), uses(read('r3', '/a/small.md'), read('r4', '/a/none.md'))),
    gave('r3', '05', 'five 🌍'),
    gave('r4', '05', PRIVATE, { is_error: true }),
    // The act stands among other calls. What is read with it was not read before it.
    call(
      'm3',
      '06',
      held(2500),
      uses(['b1', 'Bash', { command: PRIVATE }], read('r5', '/a/late.md'), [
        'w1',
        'Write',
        { file_path: '/b/note.md', content: PRIVATE },
      ]),
    ),
    gave('r5', '07', 'late'),
    cut('late', '08'),
    call('m4', '09', held(9000), uses(['w2', 'Edit', { file_path: '/b/x.ts' }])),
  ]);

  it('gives what was held at the first request and the first act, and what was read by then', async () => {
    const { output } = await run({ [`${SESSION}.jsonl`]: main }, '--starts');

    expect(linesUnder(output, 'Main session: ')).toEqual([
      '    start: 1,000 tokens at the first request; 2,500 at the first act (Write), after 1 cut',
      '    read before it: 1,200 characters of /a/large.md; 10 characters of /a/small.md',
    ]);
    expect(output).toContain(
      '- A file that came by a shell command, a skill or the platform itself is not on a list of files read.',
    );
    expect(output.join('\n')).not.toContain('PRIVATE');
  });

  it('gives the last request where there is no act, and the ten largest files', async () => {
    const files = Array.from({ length: 12 }, (_, place) => String(place + 10));
    const { output } = await run(
      {
        [`${SESSION}.jsonl`]: '',
        [`${SUBAGENTS}/agent-a01.jsonl`]: lines([
          user('a', '01', 'go'),
          call('a1', '02', held(100), uses(...files.map((name) => read(name, `/f/${name}`)))),
          ...files.map((name) => gave(name, '03', 'x'.repeat(Number(name)))),
          call('a2', '04', held(300)),
        ]),
      },
      '--starts',
    );

    const largest = files
      .toReversed()
      .slice(0, 10)
      .map((name) => `${name} characters of /f/${name}`);
    expect(linesUnder(output, '  a01')).toEqual([
      '    start: 100 tokens at the first request; no act; 300 at the last request, after 0 cuts',
      `    read to the end: ${largest.join('; ')}; and 2 more`,
    ]);
    expect(linesUnder(output, 'Main session: ')).toEqual(['    start: no request']);
  });

  it('gives the middle of each kind, the lower of two', async () => {
    const { output } = await run(
      Object.fromEntries([
        [`${SESSION}.jsonl`, ''],
        agent('a01', '01', 400, 900),
        agent('a02', '02', 100, 800),
        agent('a03', '03', 300),
        agent('a04', '04', 200),
        ...['a01', 'a02', 'a03', 'a04'].map((id) => kind(id, 'builder')),
        agent('b01', '05', 50),
        kind('b01', 'reader'),
      ]),
      '--starts',
    );

    const place = output.indexOf('Starts by kind of agent, each figure the middle one:');
    expect(output.slice(place + 1, place + 4)).toEqual([
      '  builder: 4 agents, 200 tokens at the first request; 800 at the first act, of the 2 that had one',
      '  reader: 1 agent, 50 tokens at the first request; no act',
      '',
    ]);
  });

  it('takes a copied call for one agent only, and no start from another session', async () => {
    const shared = call('s1', '02', held(100), uses(read('r1', '/a/shared.md')));
    const { output } = await run(
      {
        [`${EARLIER}.jsonl`]: '',
        [`${SESSION}.jsonl`]: lines([derived([EARLIER, 'compact'])]),
        [`${SUBAGENTS}/agent-a01.jsonl`]: lines([
          user('a', '01', 'go'),
          shared,
          gave('r1', '03', 'four'),
        ]),
        [`${SUBAGENTS}/agent-b01.jsonl`]: lines([
          user('b', '02', 'go'),
          shared,
          gave('r1', '03', 'four'),
          call('b1', '04', held(700)),
        ]),
        [`${EARLIER}/subagents/agent-c01.jsonl`]: lines([
          user('c', '05', 'go'),
          { ...call('c1', '06', held(5000)), sessionId: SESSION },
        ]),
      },
      '--starts',
      '--page',
      PAGE,
    );

    expect(linesUnder(output, '  a01')).toContain(
      '    read to the end: 4 characters of /a/shared.md',
    );
    expect(linesUnder(output, '  b01').slice(0, 2)).toEqual([
      '    start: 700 tokens at the first request; no act; 700 at the last request, after 0 cuts',
      '    read to the end: no file',
    ]);
    expect(linesUnder(output, '  c01')).toEqual(['    start: in another session']);
    expect(output).toContain('  type-not-known: 2 agents, 100 tokens at the first request; no act');
  });

  const code = (id: string): JsonObject =>
    call(id, '08', held(9), uses(['e', 'Edit', { file_path: '/b/x.ts' }]));
  const readsPage = [
    call('p', '05', held(9), uses(read('p', `/repo/${PAGE}`))),
    gave('p', '06', 'the page'),
  ];
  const namesPage = (command: string): JsonObject =>
    call('p', '05', held(9), uses(['p', 'Bash', { command }]));
  const first = 'before the first edit of code (Edit of /b/x.ts)';
  it.each<{ name: string; brief?: string; rows: JsonObject[]; line: string }>([
    {
      name: 'read before',
      brief: `Read \`${PAGE}\`.`,
      rows: [...readsPage, code('c')],
      line: `read ${first}; the brief names it`,
    },
    {
      name: 'read after',
      rows: [code('c'), ...readsPage],
      line: `not read ${first}; the brief does not name it`,
    },
    {
      name: 'named by a shell command',
      rows: [namesPage(`git show origin/main:${PAGE} | head`), code('c')],
      line: `named in a shell command ${first}; the brief does not name it`,
    },
    {
      name: 'another page whose name holds it',
      brief: `Read other-${PAGE} and ${PAGE}.bak`,
      rows: [namesPage(`cat ${PAGE}x my${PAGE}`), code('c')],
      line: `not read ${first}; the brief does not name it`,
    },
    {
      name: 'a read that failed',
      rows: [readsPage[0] ?? {}, gave('p', '06', 'no', { is_error: true }), code('c')],
      line: `not read ${first}; the brief does not name it`,
    },
    {
      name: 'no code, for a note and a script of the day are none',
      rows: [
        call(
          'n',
          '01',
          held(9),
          uses(
            ['n', 'Write', { file_path: '/b/note.md' }],
            ['s', 'Write', { file_path: '/b/scratchpad/day/x.py' }],
          ),
        ),
        ...readsPage,
      ],
      line: 'read; no code; the brief does not name it',
    },
  ])('says with --page whether a page was read: $name', async ({ brief = 'go', rows, line }) => {
    const { output } = await run(
      {
        [`${SESSION}.jsonl`]: '',
        [`${SUBAGENTS}/agent-a01.jsonl`]: lines([user('a', '00', brief), ...rows]),
      },
      '--starts',
      '--page',
      PAGE,
    );

    expect(linesUnder(output, '  a01').at(-1)).toBe(`    page: ${line}`);
  });

  it.each([
    { flags: ['--starts', '--from', at('01')], says: '--starts takes no --from and no --until' },
    { flags: ['--starts', '--until', at('01')], says: '--starts takes no --from and no --until' },
    { flags: ['--page', PAGE], says: '--page goes with --starts' },
    { flags: ['--starts', '--page', ''], says: '--page takes the end of a path' },
  ])('refuses $flags', async ({ flags, says }) => {
    const { exitCode, output, errors } = await run({ [`${SESSION}.jsonl`]: main }, ...flags);

    expect({ exitCode, output }).toEqual({ exitCode: 2, output: [] });
    expect(errors.join('\n')).toContain(says);
  });

  it('prints nothing of a start without the option', async () => {
    const { output } = await run({ [`${SESSION}.jsonl`]: main });

    expect(output.join('\n')).not.toMatch(/start:|read before|\/a\/|Starts by/u);
  });
});
