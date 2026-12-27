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
import { PRICES_READ_ON } from './tokens.js';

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

/** An agent's file, whose brief is `go`. */
const agent = (id: string, minute: string, ...rows: JsonObject[]): [string, string] => [
  `${SUBAGENTS}/agent-${id}.jsonl`,
  lines([user(id, minute, 'go'), ...rows]),
];
/** A first request, and a second that starts an agent. */
const acting = (id: string, first?: JsonObject, act?: JsonObject): JsonObject[] => [
  call(`${id}-1`, '01', first),
  call(`${id}-2`, '02', act, uses(['x', 'Agent', { prompt: PRIVATE }])),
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
          cut('a', '04'),
          call('a2', '05', held(300)),
        ]),
      },
      '--starts',
    );

    expect(linesUnder(output, '  a01')).toEqual([
      '    start: 100 tokens at the first request; no act; 300 at the last request, after 1 cut',
      '    read to the end: 21 characters of /f/21; 20 characters of /f/20; 19 characters of /f/19; 18 characters of /f/18; 17 characters of /f/17; 16 characters of /f/16; 15 characters of /f/15; 14 characters of /f/14; 13 characters of /f/13; 12 characters of /f/12; and 2 more',
    ]);
    expect(linesUnder(output, 'Main session: ')).toEqual(['    start: no request']);
  });

  it('gives the middle of each kind, the lower of two', async () => {
    const { output } = await run(
      Object.fromEntries([
        [`${SESSION}.jsonl`, ''],
        agent('a01', '01', ...acting('a01', held(400), held(8000))),
        agent('a02', '02', ...acting('a02', held(100), held(900))),
        agent('a03', '03', call('a03', '03', held(300))),
        agent('a04', '04', call('a04', '04', held(2000))),
        ...['a01', 'a02', 'a03', 'a04'].map((id) => kind(id, 'builder')),
        agent('b01', '05', call('b01', '05', held(60))),
        agent('b02', '06', call('b02', '06', held(1000))),
        agent('b03', '07', call('b03', '07', held(700))),
        ...['b01', 'b02', 'b03'].map((id) => kind(id, 'reader')),
        agent('c01', '08', ...acting('c01')),
        kind('c01', 'planner'),
        agent('d01', '09', ...acting('d01', undefined, held(500))),
        agent('d02', '10', ...acting('d02', held(70))),
        ...['d01', 'd02'].map((id) => kind(id, 'tester')),
      ]),
      '--starts',
    );

    const place = output.indexOf('Starts by kind of agent, each figure the middle one:');
    expect(output.slice(place + 1, place + 6)).toEqual([
      '  builder: 4 agents, 300 tokens at the first request; 900 at the first act, of the 2 that had one',
      '  reader: 3 agents, 700 tokens at the first request; no act',
      '  planner: 1 agent, an unknown number of tokens at the first request (1 unknown); unknown at the first act (1 unknown), of the 1 that had one',
      '  tester: 2 agents, 70 tokens at the first request (1 unknown); 500 at the first act (1 unknown), of the 2 that had one',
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
  const asksForPage = call('p', '05', held(9), uses(read('p', `/repo/${PAGE}`)));
  const readsPage = [asksForPage, gave('p', '06', 'the page')];
  const namesPage = (command: string): JsonObject =>
    call('p', '05', held(9), uses(['p', 'Bash', { command }]));
  const first = 'before the first edit of code (Edit of /b/x.ts)';
  it.each<{ name: string; page?: string; brief?: string; rows: JsonObject[]; line: string }>([
    {
      name: 'given with a slash before it',
      page: `/${PAGE}`,
      brief: `Read /repo/${PAGE}.`,
      rows: [...readsPage, code('c')],
      line: `read ${first}; the brief names it`,
    },
    {
      name: 'read after a new file of code was written',
      rows: [
        call('n', '01', held(9), uses(['n', 'Write', { file_path: '/b/new.ts' }])),
        ...readsPage,
      ],
      line: 'not read before the first edit of code (Write of /b/new.ts); the brief does not name it',
    },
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
      rows: [asksForPage, gave('p', '06', 'no', { is_error: true }), code('c')],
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
  ])(
    'says with --page whether a page was read: $name',
    async ({ page = PAGE, brief = 'go', rows, line }) => {
      const { output } = await run(
        {
          [`${SESSION}.jsonl`]: '',
          [`${SUBAGENTS}/agent-a01.jsonl`]: lines([user('a', '00', brief), ...rows]),
        },
        '--starts',
        '--page',
        page,
      );

      expect(linesUnder(output, '  a01').at(-1)).toBe(`    page: ${line}`);
    },
  );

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

  it.each(['fork', 'branch', 'resume', 'compact'])(
    'gives no start to a main session that goes on from another: %s',
    async (via) => {
      const { output } = await run(
        {
          [`${EARLIER}.jsonl`]: lines([call('e1', '01', held(8000))]),
          [`${SESSION}.jsonl`]: lines([
            call('e1', '01', held(8000)),
            derived([EARLIER, via]),
            call('m1', '02', held(9000)),
          ]),
        },
        '--starts',
      );

      expect(linesUnder(output, 'Main session: ')).toEqual(['    start: in another session']);
    },
  );

  it.each([
    { from: EARLIER, via: 'clear' },
    { from: EARLIER, via: 'launch' },
    { from: EARLIER, via: 'subprocess' },
    { from: SESSION, via: 'compact' },
  ])('gives a start to a main session that begins afresh: $via', async ({ from, via }) => {
    const { output } = await run(
      { [`${SESSION}.jsonl`]: lines([derived([from, via]), call('m1', '02', held(9000))]) },
      '--starts',
    );

    expect(linesUnder(output, 'Main session: ')[0]).toContain('9,000 tokens at the first request');
  });

  it('says that a start may be of another session, where only that one says so', async () => {
    const { output } = await run(
      {
        [`${EARLIER}.jsonl`]: lines([{ type: 'continued-in', continuedInSessionId: SESSION }]),
        [`${SESSION}.jsonl`]: lines([call('m1', '02', held(9000))]),
      },
      '--starts',
    );

    expect(linesUnder(output, 'Main session: ')).toEqual([
      '    start: 9,000 tokens at the first request; no act; 9,000 at the last request, after 0 cuts; may be the start of another session',
      '    read to the end: no file',
    ]);
  });

  it('gives what was held by the last part of a call', async () => {
    const parts = [
      { type: 'message', ...held(1000) },
      { type: 'message', ...held(4000) },
      { type: 'advisor_message', model: 'invented-1', ...held(7000) },
    ];
    const used = { ...held(5000), iterations: parts };
    const { output } = await run(
      { [`${SESSION}.jsonl`]: lines([call('m1', '01', used)]) },
      '--starts',
    );

    expect(linesUnder(output, 'Main session: ')[0]).toContain('4,000 tokens at the first request');
  });

  it('prints no other text of a log, and no line that a path would make', async () => {
    const forged = '/b/x\nSum: $0.00\u001B[2J\u2028.ts';
    const { output } = await run(
      {
        [`${SESSION}.jsonl`]: '',
        [`${SUBAGENTS}/agent-a01.jsonl`]: lines([
          user('a', '00', `${PRIVATE} ${PAGE}`),
          call(
            'a1',
            '01',
            held(9),
            uses(read('r', forged), ['b', 'Bash', { command: `${PRIVATE} ${PAGE}` }]),
          ),
          gave('r', '02', PRIVATE),
          gave('b', '02', PRIVATE),
          call(
            'a2',
            '03',
            held(9),
            uses(
              ['e', 'Edit', { file_path: forged, old_string: PRIVATE, new_string: PRIVATE }],
              ['g', 'Agent', { prompt: PRIVATE, description: PRIVATE }],
            ),
          ),
          gave('e', '04', PRIVATE),
        ]),
      },
      '--starts',
      '--page',
      PAGE,
    );

    const shown = '/b/x\uFFFDSum: $0.00\uFFFD[2J\uFFFD.ts';
    expect(linesUnder(output, '  a01')).toEqual([
      '    start: 9 tokens at the first request; 9 at the first act (Edit), after 0 cuts',
      `    read before it: 13 characters of ${shown}`,
      `    page: named in a shell command before the first edit of code (Edit of ${shown}); the brief names it`,
    ]);
    expect(output.join('\n')).not.toContain('PRIVATE');
  });

  it('prints without the options what it printed before there were any', async () => {
    const { output } = await run({
      [`${SESSION}.jsonl`]: main,
      ...Object.fromEntries([agent('a01', '00', ...acting('a01', held(400), held(900)))]),
    });

    expect(output).toEqual([
      `Session ${SESSION}, so far`,
      '',
      'Main session: 4 turns, context cut 2 times, $0.08',
      '  claude-opus-5-6: input 4, cache write 1h 8, cache write 5m 12, cache read 13,176, output 3,996',
      '',
      'Agents, in the order of their starts:',
      `  a01  type-not-known  ${at('00')} to ${at('02')}  2 turns  brief of 2 characters  context cut 0 times  $0.04`,
      '',
      'Agents together: 1 agent, 2 turns, $0.04',
      'Compaction calls that name nobody: 0, $0.00',
      'Sum: $0.12',
      '',
      'What this is, and what it lacks:',
      `- So far: the last row counted is of ${at('09')}.`,
      `- List price at the standard speed, and not a bill. The price table is of ${PRICES_READ_ON}.`,
      '- Earlier sessions, teammates and sessions that this one started are not in this sum.',
      '- The platform also makes calls that no transcript holds. They are not here.',
      '- A last time minus a first time holds waits, so it is no working time.',
    ]);
  });

  it('counts a call whose row has no content', async () => {
    const { output } = await run({
      [`${SESSION}.jsonl`]: lines([call('m1', '01', held(9), { content: undefined })]),
    });

    expect(output[2]).toBe('Main session: 1 turn, context cut 0 times, $0.02');
  });
});
