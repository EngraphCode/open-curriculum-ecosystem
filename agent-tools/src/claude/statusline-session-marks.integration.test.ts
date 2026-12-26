/**
 * Proves the source, in process: from the text of `lead.txt` to the statusline
 * that a session sees, with the reading of the disk injected. That real files
 * are read is not proved here.
 */
import { stripVTControlCharacters } from 'node:util';

import { describe, expect, it } from 'vitest';

import { type RepositoryProbe } from '../hook-policy/repository-probe.js';
import { posixPath } from '../hook-policy/test-helpers/posix-path.js';
import { type Logo } from './logo.js';
import { type OwnerAttention } from './statusline-owner-jobs.js';
import { gatherSessionMarks } from './statusline-session-marks-io.js';
import {
  renderStatusline,
  type StatuslineParts,
  type StatuslineRenderOptions,
} from './statusline-render.js';

const LEAD = 'lead: a1b2c3 2026-12-24T16:30:00Z\n';
const JOB = 'finished: a1b2c3 the new names of the roles\n';
const LEAD_FILE = `${LEAD}finished: d4e5f6 the new names of the roles\n`;

const PARTS: Omit<StatuslineParts, 'identityPrefix' | 'sessionMarks'> = {
  identity: 'Forge rides Brimstone',
  ownerAttention: undefined,
  dir: 'repo',
  branch: undefined,
  dirty: false,
  worktree: undefined,
  usedPercentage: undefined,
  fiveHourPercentage: undefined,
  fiveHourResetSeconds: undefined,
  sevenDayPercentage: undefined,
  sevenDayResetSeconds: undefined,
  model: undefined,
  sessionShape: undefined,
  presence: undefined,
  coordinationBranch: undefined,
  coordinationPlace: undefined,
  error: undefined,
  effortLevel: undefined,
};

const COLOUR = new RegExp(String.raw`${String.fromCodePoint(27)}\[[0-9;]*m`, 'g');

const PRIMARY = '/srv/primary';
const LANE = '/srv/lane';
const LEAD_PATH = `${PRIMARY}/.agent/state/collaboration/lead.txt`;

/** What git keeps for the linked worktree, with this in its `.git` file. */
const laneOf = (gitFile: string): Readonly<Record<string, string>> => ({
  [`${LANE}/.git`]: gitFile,
  [`${PRIMARY}/.git/worktrees/lane/commondir`]: '../..\n',
});

/** A computer with these files, a primary checkout, and a linked worktree of it. */
const computerOf = (files: Readonly<Record<string, string>>): RepositoryProbe => {
  const texts = new Map(Object.entries(files));
  const gitEntries = new Map([
    [PRIMARY, 'directory' as const],
    [LANE, 'file' as const],
  ]);
  return {
    gitEntry: (directory) => gitEntries.get(posixPath(directory)) ?? 'absent',
    readText: (filePath) => {
      const text = texts.get(posixPath(filePath));
      return text === undefined ? { kind: 'absent' } : { kind: 'text', text };
    },
    entryExists: (filePath) => texts.has(posixPath(filePath)),
    realPath: (filePath) => filePath,
    sharedFile: () => false,
    identity: (directory) => directory,
    searchableDirectory: () => true,
  };
};

/** A computer whose one `lead.txt` is in the primary checkout. */
const computerWith = (leadFile: string): RepositoryProbe =>
  computerOf({ ...laneOf(`gitdir: ${PRIMARY}/.git/worktrees/lane\n`), [LEAD_PATH]: leadFile });

/** The whole statusline that a session sees, without its colours. */
const statuslineOf = (
  sessionPrefix: string | undefined,
  probe: RepositoryProbe,
  projectDir = LANE,
): string =>
  renderStatusline({
    ...PARTS,
    identityPrefix: sessionPrefix,
    sessionMarks: gatherSessionMarks(projectDir, sessionPrefix, probe),
  }).replaceAll(COLOUR, '');

const FIVE_WAIT: OwnerAttention = {
  kind: 'number',
  waiting: 5,
  link: 'https://example.com/jobs',
};

/** The rendered top row of a session in a window of so many columns. */
const topRow = (
  file: string,
  options: StatuslineRenderOptions,
  ownerAttention: OwnerAttention = FIVE_WAIT,
): string => {
  const sessionMarks = gatherSessionMarks(LANE, 'a1b2c3', computerWith(file));
  const parts = {
    ...PARTS,
    identityPrefix: 'a1b2c3',
    sessionMarks,
    ownerAttention,
  };
  const [row = ''] = renderStatusline(parts, options).split('\n');
  return stripVTControlCharacters(row);
};

/** The statusline of a session that has no mark. */
const unmarked = (sessionPrefix: string): string =>
  `Forge rides Brimstone (${sessionPrefix})\nrepo`;

describe('the marks for the Lead and for a finished job', () => {
  it('says Lead after the name of the session that the file names as the Lead', () => {
    expect(statuslineOf('a1b2c3', computerWith(LEAD_FILE))).toBe(
      'Forge rides Brimstone (a1b2c3) · Lead\nrepo',
    );
  });

  it('names the finished job after the name of the session whose job is signed off', () => {
    expect(statuslineOf('d4e5f6', computerWith(LEAD_FILE))).toBe(
      'Forge rides Brimstone (d4e5f6) · finished: the new names of the roles\nrepo',
    );
  });

  it('marks no other session', () => {
    expect(statuslineOf('0a0b0c', computerWith(LEAD_FILE))).toBe(unmarked('0a0b0c'));
  });

  it('shows both marks when the Lead has a finished job of its own', () => {
    const file = 'lead: a1b2c3 2026-12-24T16:30:00Z\nfinished: a1b2c3 the handover\n';
    expect(statuslineOf('a1b2c3', computerWith(file))).toBe(
      'Forge rides Brimstone (a1b2c3) · Lead · finished: the handover\nrepo',
    );
  });

  it('keeps the marks however old the time in the file is', () => {
    const file = LEAD_FILE.replace('2026-12-24', '2020-01-01');
    expect(statuslineOf('a1b2c3', computerWith(file))).toContain('· Lead');
    expect(statuslineOf('d4e5f6', computerWith(file))).toContain('· finished:');
  });

  it('shows the job signed off last when the file names two for one session', () => {
    const file = 'finished: d4e5f6 the first job\nfinished: d4e5f6 the second job\n';
    expect(statuslineOf('d4e5f6', computerWith(file))).toContain('· finished: the second job\n');
  });

  describe('the name of a long job', () => {
    const LOGO: Logo = { name: 'wide', frames: [[[{ text: 'aaaa', ink: 'green' }]]] };

    // Each row that is cut, or just fits, takes the columns less four; the bell takes two.
    it.each([
      ['79', 'Forge rides Brimstone (a1b2c3) · finished: the new names of the roles · \u{1F514}5'],
      ['78', 'Forge rides Brimstone (a1b2c3) · finished: the new names of the rol… · \u{1F514}5'],
      ['60', 'Forge rides Brimstone (a1b2c3) · finished: the ne… · \u{1F514}5'],
    ])('is cut to what the rest of its row leaves of %s columns', (columns, row) => {
      expect(topRow(JOB, { columns })).toBe(row);
    });

    it('leaves room for the mark of the Lead', () => {
      expect(topRow(LEAD + JOB, { columns: '67' })).toBe(
        'Forge rides Brimstone (a1b2c3) · Lead · finished: the ne… · \u{1F514}5',
      );
    });

    it('is cut no shorter where the bell is a link than where it is not', () => {
      expect(topRow(JOB, { columns: '60' }, { kind: 'unknown', link: undefined })).toBe(
        'Forge rides Brimstone (a1b2c3) · finished: the ne… · \u{1F514}?',
      );
    });

    it('is whole beside a logo at the last width where both fit', () => {
      expect(topRow(JOB, { columns: '85', logo: LOGO })).toBe(
        'aaaa  Forge rides Brimstone (a1b2c3) · finished: the new names of the roles · \u{1F514}5',
      );
    });

    // One column less than both need, and then a window where the row alone is too long.
    it.each([
      ['84', 'Forge rides Brimstone (a1b2c3) · finished: the new names of the roles · \u{1F514}5'],
      ['66', 'Forge rides Brimstone (a1b2c3) · finished: the new name… · \u{1F514}5'],
    ])('takes the place of the logo at %s columns', (columns, row) => {
      expect(topRow(JOB, { columns, logo: LOGO })).toBe(row);
    });

    it('is whole where the width of the window is not known', () => {
      expect(topRow(JOB, {})).toContain('finished: the new names of the roles');
    });
  });

  describe('in a window too narrow for the whole name', () => {
    // The name with its mark takes the columns less four; what follows the mark is cut off first.
    it.each([
      ['41', LEAD, 'Forge rides Brimstone (a1b2c3) · Lead'],
      ['40', LEAD, 'Forge rides Brimsto… (a1b2c3) · Lead'],
      ['30', LEAD, 'Forge rid… (a1b2c3) · Lead'],
      ['20', LEAD, 'Forge ri… · Lead'],
      ['30', JOB, 'Fo… (a1b2c3) · finished: …'],
      ['20', JOB, 'F… · finished: …'],
      ['37', LEAD + JOB, 'Fo… (a1b2c3) · Lead · finished: …'],
    ])('cuts the name at %s columns, so that a mark is seen', (columns, file, start) => {
      expect(topRow(file, { columns })).toBe(`${start} · \u{1F514}5`);
    });

    it('leaves the name of a session with no mark as it is', () => {
      expect(topRow('', { columns: '20' })).toBe('Forge rides Brimstone (a1b2c3) · \u{1F514}5');
    });
  });

  it('reads a file with Windows line endings', () => {
    const file = computerWith(LEAD_FILE.replaceAll('\n', '\r\n'));
    expect(statuslineOf('a1b2c3', file)).toContain('· Lead\n');
    expect(statuslineOf('d4e5f6', file)).toContain('the new names of the roles\n');
  });

  it.each([
    ['an empty file', ''],
    ['a Lead with no time', 'lead: a1b2c3'],
    ['a Lead with a time that is not in UTC', 'lead: a1b2c3 2026-12-24 16:30'],
    ['an id that is too short', 'lead: a1b2c 2026-12-24T16:30:00Z\nfinished: a1b2c a job'],
    ['an id that is too long', 'lead: a1b2c3d 2026-12-24T16:30:00Z\nfinished: a1b2c3d a job'],
    ['a finished job with no name', 'finished: a1b2c3'],
    ['a word before the mark', '# lead: a1b2c3 2026-12-24T16:30:00Z'],
    ['two Leads', 'lead: a1b2c3 2026-12-24T16:30:00Z\nlead: d4e5f6 2026-12-24T17:30:00Z'],
    ['an escape character in the name of a job', 'finished: a1b2c3 a \u{1b}[31mred job'],
    ['a one-byte escape in the name of a job', 'finished: a1b2c3 a \u{9b}31mred job'],
    ['a carriage return in the name of a job', 'finished: a1b2c3 a job\rneeds you'],
    ['a change of the direction of writing', 'finished: a1b2c3 a \u{202e}job'],
  ])('shows no mark, and the rest of the statusline, for %s', (_case, file) => {
    expect(statuslineOf('a1b2c3', computerWith(file))).toBe(unmarked('a1b2c3'));
  });

  it('keeps the good lines of a file that has a bad one', () => {
    const file = `finished: a1b2c3 a \u{1b}[31mred job\n${LEAD_FILE}`;
    expect(statuslineOf('a1b2c3', computerWith(file))).toBe(
      'Forge rides Brimstone (a1b2c3) · Lead\nrepo',
    );
  });

  it('finds the file from the primary checkout itself', () => {
    expect(statuslineOf('a1b2c3', computerWith(LEAD_FILE), PRIMARY)).toContain('· Lead');
  });

  it('finds the file from a worktree that git linked by a relative path', () => {
    const computer = computerOf({
      ...laneOf('gitdir: ../primary/.git/worktrees/lane\n'),
      [LEAD_PATH]: LEAD_FILE,
    });
    expect(statuslineOf('a1b2c3', computer)).toContain('· Lead');
  });

  it('shows no mark when there is no file', () => {
    expect(
      statuslineOf('a1b2c3', computerOf(laneOf(`gitdir: ${PRIMARY}/.git/worktrees/lane\n`))),
    ).toBe(unmarked('a1b2c3'));
  });

  it('shows no mark in a checkout that is no worktree of the primary one, as a submodule', () => {
    const computer = computerOf({
      ...laneOf('gitdir: ../primary/.git/modules/lane\n'),
      [LEAD_PATH]: LEAD_FILE,
    });
    expect(statuslineOf('a1b2c3', computer)).toBe(unmarked('a1b2c3'));
  });

  it('shows no mark when a session has no project folder, or no id', () => {
    const parts = { ...PARTS, identityPrefix: 'a1b2c3' };
    const probe = computerWith(LEAD_FILE);
    const plain = renderStatusline({ ...parts, sessionMarks: undefined });
    for (const sessionMarks of [
      gatherSessionMarks(undefined, 'a1b2c3', probe),
      gatherSessionMarks(LANE, undefined, probe),
    ]) {
      expect(renderStatusline({ ...parts, sessionMarks })).toBe(plain);
    }
  });
});
