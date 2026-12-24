/**
 * Proves the `needs you` line as the terminal receives it, from session files and
 * processes given as values: whom it names, when it is absent, and when it says
 * that it cannot tell.
 */

import { err, ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { type ProcessTable, type SessionFolder } from './claude-sessions.js';
import { needsYouLine } from './statusline-needs-you.js';

const START = 'Thu Dec 24 09:05:07 2026';
const OWN_ID = 'own-session';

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

const folderOf = (...files: readonly (readonly [string, string])[]): SessionFolder => {
  const texts = new Map(files);
  return { list: () => ok([...texts.keys()]), read: (fileName) => ok(texts.get(fileName)) };
};

/** Every process runs, and started when the files say. */
const ALL_RUN: ProcessTable = {
  isRunning: () => true,
  startsOf: (pids) => ok(new Map(pids.map((pid) => [pid, [START]]))),
};
const NONE_RUN: ProcessTable = { ...ALL_RUN, isRunning: () => false };
const NO_LOOK_UP: ProcessTable = { ...ALL_RUN, startsOf: () => err(new Error('no ps')) };
const startedAt = (...starts: readonly string[]): ProcessTable => ({
  ...ALL_RUN,
  startsOf: (pids) => ok(new Map(pids.map((pid) => [pid, starts]))),
});

const COLOUR = new RegExp(String.raw`${String.fromCodePoint(27)}\[[0-9;]*m`, 'g');
/** The line as it is read, without its colours; `undefined` when there is none. */
const lineFor = (folder: SessionFolder, processes = ALL_RUN, ownId: string | undefined = OWN_ID) =>
  needsYouLine(folder, processes, ownId)?.replaceAll(COLOUR, '');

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
    const lookUpFails: ProcessTable = {
      ...ALL_RUN,
      startsOf: () => {
        throw new Error('looked up for nobody');
      },
    };
    expect(lineFor(folderOf(OWN_FILE, file(2)), lookUpFails)).toBeUndefined();
  });

  it('is absent while another session is starting, and has written no status yet', () => {
    const starting = file(2, { status: undefined, statusUpdatedAt: undefined });
    expect(lineFor(folderOf(OWN_FILE, starting))).toBeUndefined();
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
    ['shows the start of the id for a name that is all bracket', '(a1b2c3)', 'sessio'],
    ['shows the start of the id for a blank name', ' ', 'sessio'],
  ])('%s', (_what, name, shown) => {
    expect(lineFor(folderOf(OWN_FILE, asking(2, name)))).toBe(`needs you: ${shown}`);
  });

  it('shows the start of the id for a session with no name', () => {
    const unnamed = file(2, { status: 'waiting', waitingFor: 'input needed' });
    expect(lineFor(folderOf(OWN_FILE, unnamed))).toBe('needs you: sessio');
  });
});

describe('a file whose process is not the one that wrote it', () => {
  const left = folderOf(OWN_FILE, asking(2, 'Gone'));

  it('is ignored when its process has ended', () => {
    expect(lineFor(left, NONE_RUN)).toBeUndefined();
  });

  it('is ignored when its process ended between the two looks', () => {
    expect(lineFor(left, startedAt())).toBeUndefined();
  });

  it('is ignored when its number now belongs to a process with another start', () => {
    expect(lineFor(left, startedAt('Thu Dec 24 09:05:08 2026'))).toBeUndefined();
  });

  it('is ignored when it does not parse', () => {
    expect(lineFor(folderOf(OWN_FILE, ['2.json', '{']), NONE_RUN)).toBeUndefined();
  });

  it('counts when either spelling of the start is the one in the file', () => {
    const processes = startedAt('Thu Dec 24 10:05:07 2026', `${START}    `);
    expect(lineFor(left, processes)).toBe('needs you: Gone');
  });

  it('counts whatever the padding of the day', () => {
    const folder = folderOf(
      OWN_FILE,
      asking(2, 'Early', { procStart: 'Fri Dec  4 09:05:07 2026' }),
    );
    expect(lineFor(folder, startedAt('Fri Dec 4 09:05:07 2026'))).toBe('needs you: Early');
  });
});

describe('when it cannot be told', () => {
  it.each([
    ['its text does not parse', ['2.json', '{"pid":2'] as const],
    ['it is not an object', ['2.json', '[]'] as const],
    ['its status is not known', file(2, { status: 'dreaming' })],
    ['it has a time for a status that is not there', file(2, { status: undefined })],
    ['its reason to wait is not known', asking(2, 'New', { waitingFor: 'something new' })],
    ['it has no time for its status', file(2, { statusUpdatedAt: undefined })],
    ['it has no session id', file(2, { sessionId: undefined })],
    ['it has no start', file(2, { procStart: undefined })],
    ['its last message has no time that can be read', file(2, { promptedAt: 'noon' })],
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
    const folder: SessionFolder = { list: () => ok(['1.json']), read: () => err(new Error('no')) };
    expect(lineFor(folder)).toBe('needs you: ?');
  });

  it('says so when its own file is not in the folder', () => {
    expect(lineFor(folderOf(file(2)))).toBe('needs you: ?');
  });

  it('says so when its own file has no status, since it has long started', () => {
    const own = file(1, { sessionId: OWN_ID, status: undefined, statusUpdatedAt: undefined });
    expect(lineFor(folderOf(own))).toBe('needs you: ?');
  });

  it('says so when its own session is not known', () => {
    expect(needsYouLine(folderOf(OWN_FILE), ALL_RUN, undefined)).toContain('?');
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

  it('still names whom it can', () => {
    const folder = folderOf(OWN_FILE, asking(2, 'Asks'), ['3.json', '{']);
    expect(lineFor(folder)).toBe('needs you: Asks, ?');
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
