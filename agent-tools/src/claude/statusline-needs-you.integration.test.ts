/**
 * Proves the `needs you` line as the terminal receives it, from session files and
 * processes given as values: whom it names, when it is absent, and when it says
 * that it cannot tell.
 */

import { err, ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { readClaudeSessions, type ProcessTable, type SessionFolder } from './claude-sessions.js';
import { needsYouLine } from './statusline-needs-you.js';

const START = 'Thu Dec 24 09:05:07 2026';
const ANOTHER_START = 'Thu Dec 24 09:05:08 2026';
const OWN_ID = 'own-session';
const NOW = 1_000_000;
const A_MINUTE = 60_000;

/** The file of a busy session, with the fields a test cares about put over it. */
const file = (pid: number, fields: object = {}): readonly [string, string] => [
  `${String(pid)}.json`,
  JSON.stringify({
    pid,
    procStart: START,
    sessionId: `session-${String(pid)}`,
    status: 'busy',
    statusUpdatedAt: 1000,
    ...fields,
  }),
];
const OWN_FILE = file(1, { sessionId: OWN_ID });
const asking = (pid: number, name: string, fields: object = {}): readonly [string, string] =>
  file(pid, { name, status: 'waiting', waitingFor: 'input needed', ...fields });

/** The file of a session that has written no status, a moment before a minute is over. */
const justStarted = (pid: number, fields: object = {}): readonly [string, string] =>
  file(pid, {
    status: undefined,
    statusUpdatedAt: undefined,
    startedAt: NOW - A_MINUTE + 1,
    ...fields,
  });

const folderOf = (...files: readonly (readonly [string, string])[]): SessionFolder => {
  const texts = new Map(files);
  return { list: () => ok([...texts.keys()]), read: (fileName) => ok(texts.get(fileName)) };
};

/** Every process runs, and started when the files say. */
const ALL_RUN: ProcessTable = {
  isRunning: () => true,
  startsOf: (pids) => ok(new Map(pids.map((pid) => [pid, START]))),
};
/** Asking for a start would run a program, which these cases must not do. */
const NEVER_LOOKED_UP: ProcessTable = {
  ...ALL_RUN,
  startsOf: () => {
    throw new Error('looked up for nobody');
  },
};
const NONE_RUN: ProcessTable = { ...NEVER_LOOKED_UP, isRunning: () => false };
const NO_LOOK_UP: ProcessTable = { ...ALL_RUN, startsOf: () => err(new Error('no ps')) };
const startedAt = (start: string): ProcessTable => ({
  ...ALL_RUN,
  startsOf: (pids) => ok(new Map(pids.map((pid) => [pid, start]))),
});

const COLOUR = new RegExp(String.raw`${String.fromCodePoint(27)}\[[0-9;]*m`, 'g');
/** The line as it is read, without its colours; `undefined` when there is none. */
const lineFor = (folder: SessionFolder, processes = ALL_RUN, columns?: string) =>
  needsYouLine({
    sessions: () => readClaudeSessions(folder, processes, OWN_ID, NOW),
    columns,
  })?.replaceAll(COLOUR, '');

describe('whom the line names', () => {
  it('names the sessions that wait for a person, and no other', () => {
    const folder = folderOf(
      OWN_FILE,
      file(2, { name: 'Busy' }),
      file(3, { name: 'Idle', status: 'idle' }),
      asking(4, 'Asks'),
      asking(5, 'Wants leave', { waitingFor: 'permission prompt' }),
      asking(6, 'Menu', { waitingFor: 'dialog open' }),
      asking(7, 'Sandboxed', { waitingFor: 'sandbox request' }),
      asking(8, 'Has a worker', { waitingFor: 'worker request' }),
    );
    expect(lineFor(folder)).toBe('needs you: Asks, Wants leave, Sandboxed, Has a worker');
  });

  it('does not name a session whose turn ended with a shell command still running', () => {
    const shell = file(2, { name: 'Shell', status: 'shell' });
    expect(lineFor(folderOf(OWN_FILE, shell, asking(3, 'Asks')))).toBe('needs you: Asks');
  });

  it('names its own session too', () => {
    expect(lineFor(folderOf(asking(1, 'Mine', { sessionId: OWN_ID })))).toBe('needs you: Mine');
  });

  it('puts the longest wait first', () => {
    const folder = folderOf(
      OWN_FILE,
      asking(2, 'Later', { statusUpdatedAt: 3000 }),
      asking(3, 'Sooner', { statusUpdatedAt: 2000 }),
    );
    expect(lineFor(folder)).toBe('needs you: Sooner, Later');
  });

  it('is absent with nobody waiting, and no start is looked up for that', () => {
    const folder = folderOf(
      OWN_FILE,
      file(2),
      file(3, { status: 'idle' }),
      asking(4, 'Menu', { waitingFor: 'dialog open' }),
      justStarted(5),
    );
    expect(lineFor(folder, NEVER_LOOKED_UP)).toBeUndefined();
  });

  it.each([
    ['another session', OWN_FILE, justStarted(2)],
    ['its own session', justStarted(1, { sessionId: OWN_ID }), file(2)],
  ])('is absent while %s is starting, and has written no status yet', (_whose, one, other) => {
    expect(lineFor(folderOf(one, other))).toBeUndefined();
  });

  it('takes no notice of the other files in the folder', () => {
    expect(lineFor(folderOf(OWN_FILE, ['.a1b2.key', 'not a session']))).toBeUndefined();
  });
});

describe('how a session is named', () => {
  it.each([
    [
      'ends a name at its first bracket',
      'Kestrel guards Ember (a1b2c3) (two)',
      'Kestrel guards Ember',
    ],
    [
      'removes what would control the terminal',
      'Red\u001B]0;x\u0007\u009B\nHerring',
      'Red]0;xHerring',
    ],
    [
      'removes what would turn or break the line',
      'Red\u202E\u2066\u2028\u2029Herring',
      'RedHerring',
    ],
    ['shows the start of the id for a name that is all bracket', '(a1b2c3)', 'sessio'],
    ['shows the start of the id for a blank name', ' ', 'sessio'],
  ])('%s', (_what, name, shown) => {
    expect(lineFor(folderOf(OWN_FILE, asking(2, name)))).toBe(`needs you: ${shown}`);
  });

  it('shows the start of the id for a session with no name', () => {
    const unnamed = file(2, { status: 'waiting', waitingFor: 'input needed' });
    expect(lineFor(folderOf(OWN_FILE, unnamed))).toBe('needs you: sessio');
  });

  it('removes what would control the terminal from an id too', () => {
    const unnamed = asking(2, '', { sessionId: '\u001B[2Jabcdef' });
    expect(lineFor(folderOf(OWN_FILE, unnamed))).toBe('needs you: [2Jabc');
  });
});

describe('the line in a window of a given width', () => {
  const three = [asking(2, 'Asks'), asking(3, 'Wants leave'), asking(4, 'Third')];

  it.each([
    ['39', 'needs you: Asks, Wants leave, Third'],
    ['38', 'needs you: Asks, Wants leave +1'],
    ['35', 'needs you: Asks, Wants leave +1'],
    ['34', 'needs you: Asks +2'],
    ['21', 'needs you: As… +2'],
    ['3', 'needs you: … +2'],
  ])('counts the names that do not fit in %s columns less four', (columns, line) => {
    expect(lineFor(folderOf(OWN_FILE, ...three), ALL_RUN, columns)).toBe(line);
  });

  it.each([undefined, '', '0', '-5', 'wide'])(
    'shows every name when the width is %o',
    (columns) => {
      expect(lineFor(folderOf(OWN_FILE, ...three), ALL_RUN, columns)).toBe(
        'needs you: Asks, Wants leave, Third',
      );
    },
  );

  it('keeps the mark of what cannot be told, and makes room for it', () => {
    const folder = folderOf(OWN_FILE, ...three, ['5.json', '{']);
    expect(lineFor(folder, ALL_RUN, '42')).toBe('needs you: ? · Asks, Wants leave +1');
  });

  it.each([
    ['25', 'Kestrel guards Ember', 'Kestrel g…'],
    ['24', 'Kestrel guards Ember', 'Kestrel…'],
    ['20', '\u706B\u706B\u706B\u706B', '\u706B\u706B…'],
  ])('cuts a single name short in %s columns: %s', (columns, name, shown) => {
    const line = lineFor(folderOf(OWN_FILE, asking(2, name)), ALL_RUN, columns);
    expect(line).toBe(`needs you: ${shown}`);
  });
});

describe('a file whose process is not the one that wrote it', () => {
  const left = folderOf(OWN_FILE, asking(2, 'Gone'));

  it('is ignored when its process has ended', () => {
    expect(lineFor(left, NONE_RUN)).toBeUndefined();
  });

  it('is ignored when its process ended between the two looks', () => {
    const allEnded: ProcessTable = { ...ALL_RUN, startsOf: () => ok(new Map()) };
    expect(lineFor(left, allEnded)).toBeUndefined();
  });

  it('is ignored when its number now belongs to a process with another start', () => {
    expect(lineFor(left, startedAt(ANOTHER_START))).toBeUndefined();
  });

  it('is told apart from the others, each by its own start', () => {
    const folder = folderOf(
      OWN_FILE,
      asking(2, 'Live'),
      asking(3, 'Also live', { procStart: ANOTHER_START }),
      asking(4, 'Used again'),
      asking(5, 'Ended'),
    );
    const starts = new Map([
      [2, START],
      [3, ANOTHER_START],
      [4, ANOTHER_START],
    ]);
    const processes: ProcessTable = { ...ALL_RUN, startsOf: () => ok(starts) };
    expect(lineFor(folder, processes)).toBe('needs you: Live, Also live');
  });

  it('is ignored when it does not parse', () => {
    expect(lineFor(folderOf(OWN_FILE, ['2.json', '{']), NONE_RUN)).toBeUndefined();
  });

  it('is ignored when it cannot be told, and its number belongs to another process', () => {
    const unclear = folderOf(OWN_FILE, file(2, { status: 'dreaming' }));
    expect(lineFor(unclear, startedAt(ANOTHER_START))).toBeUndefined();
  });

  it.each(['Fri Dec  4 09:05:07 2026', 'Fri Dec 4 09:05:07 2026'])(
    'counts when the day is padded, against %o',
    (start) => {
      const folder = folderOf(
        OWN_FILE,
        asking(2, 'Early', { procStart: 'Fri Dec  4 09:05:07 2026' }),
      );
      expect(lineFor(folder, startedAt(start))).toBe('needs you: Early');
    },
  );
});

describe('when it cannot be told', () => {
  it.each([
    ['its text does not parse', ['2.json', '{"pid":2'] as const],
    ['it is not an object', ['2.json', '[]'] as const],
    ['its status is not known', file(2, { status: 'dreaming' })],
    [
      'it has a time for a status that is not there',
      file(2, { status: undefined, startedAt: NOW }),
    ],
    ['its reason to wait is not known', asking(2, 'New', { waitingFor: 'something new' })],
    ['it has no time for its status', file(2, { statusUpdatedAt: undefined })],
    ['it has no session id', file(2, { sessionId: undefined })],
    ['it has no start', file(2, { procStart: undefined })],
    ['there is no status after a minute', justStarted(2, { startedAt: NOW - A_MINUTE })],
    ['its start is still to come', justStarted(2, { startedAt: NOW + A_MINUTE })],
    ['there is no status and no time of its start', justStarted(2, { startedAt: undefined })],
    ['it holds the number of another process', file(2, { pid: 3 })],
    ['its start is in a form that cannot be compared', asking(2, 'Ticks', { procStart: '81234' })],
  ])('says so when, in the file of a running process, %s', (_what, unclear) => {
    expect(lineFor(folderOf(OWN_FILE, unclear))).toBe('needs you: ?');
  });

  it('says so when the folder cannot be read', () => {
    const folder: SessionFolder = { ...folderOf(OWN_FILE), list: () => err(new Error('gone')) };
    expect(lineFor(folder)).toBe('needs you: ?');
  });

  it('says so when a file cannot be read', () => {
    const answers = new Map<string, ReturnType<SessionFolder['read']>>([
      ['1.json', ok(OWN_FILE[1])],
      ['2.json', err(new Error('no'))],
    ]);
    const folder: SessionFolder = {
      list: () => ok([...answers.keys()]),
      read: (fileName) => answers.get(fileName) ?? ok(undefined),
    };
    expect(lineFor(folder)).toBe('needs you: ?');
  });

  it('says so when its own file is not in the folder', () => {
    expect(lineFor(folderOf(file(2)))).toBe('needs you: ?');
  });

  it('says so when its own session is not known', () => {
    const sessions = () => readClaudeSessions(folderOf(OWN_FILE), ALL_RUN, undefined, NOW);
    expect(needsYouLine({ sessions, columns: undefined })).toContain('?');
  });

  it('says so when the start of a waiting session cannot be looked up', () => {
    expect(lineFor(folderOf(OWN_FILE, asking(2, 'Asks')), NO_LOOK_UP)).toBe('needs you: ?');
  });

  it('says so when the reading itself fails', () => {
    const folder: SessionFolder = {
      ...folderOf(OWN_FILE),
      list: () => {
        throw new Error('a fault nobody foresaw');
      },
    };
    expect(lineFor(folder)).toBe('needs you: ?');
  });

  it('still names whom it can, after the mark', () => {
    const folder = folderOf(OWN_FILE, asking(2, 'Asks'), ['3.json', '{']);
    expect(lineFor(folder)).toBe('needs you: ? · Asks');
  });

  it('is not said of a file that was only half written at the first look', () => {
    const [fileName, whole] = OWN_FILE;
    const texts = [whole.slice(0, 20), whole];
    const folder: SessionFolder = { list: () => ok([fileName]), read: () => ok(texts.shift()) };
    expect(lineFor(folder)).toBeUndefined();
  });

  it('is not said of a file whose session exits before it is read', () => {
    const { read } = folderOf(OWN_FILE);
    const folder: SessionFolder = { list: () => ok(['1.json', '2.json']), read };
    expect(lineFor(folder)).toBeUndefined();
  });
});
