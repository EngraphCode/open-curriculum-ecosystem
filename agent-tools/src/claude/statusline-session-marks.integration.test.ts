/**
 * Proves the source, in process: from the text of `lead.txt` to the statusline
 * that a session sees, with the computer's readings injected. Finding the
 * primary checkout with git, and reading the file, are not proved here.
 */
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { type Logo } from './logo.js';
import { gatherSessionMarks, type SessionMarksReadings } from './statusline-session-marks-io.js';
import {
  renderStatusline,
  type StatuslineParts,
  type StatuslineRenderOptions,
} from './statusline-render.js';

const LEAD_FILE = `lead: a1b2c3 2026-12-24T16:30:00Z
finished: d4e5f6 the new names of the roles
`;

const PARTS: Omit<StatuslineParts, 'identityPrefix' | 'sessionMarks'> = {
  identity: 'Forge rides Brimstone',
  ownerJobsOpen: undefined,
  ownerJobsLink: undefined,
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
  coordinationBranch: undefined,
  coordinationPlace: undefined,
  error: undefined,
  effortLevel: undefined,
};

const COLOUR = new RegExp(String.raw`${String.fromCodePoint(27)}\[[0-9;]*m`, 'g');

/** A computer whose one `lead.txt` is in the primary checkout that the project's worktree belongs to. */
const computerWith = (leadFile: string): SessionMarksReadings => ({
  isFolder: () => false,
  primaryCheckoutOf: () => '/srv/primary',
  readText: (path) =>
    new Map([[join('/srv/primary', '.agent/state/collaboration/lead.txt'), leadFile]]).get(path),
});

/** The whole statusline that a session sees, without its colours. */
const statuslineOf = (
  sessionPrefix: string | undefined,
  readings: SessionMarksReadings,
  checkouts: readonly string[] = ['/srv/elsewhere'],
): string =>
  renderStatusline({
    ...PARTS,
    identityPrefix: sessionPrefix,
    sessionMarks: gatherSessionMarks('/srv/worktree', sessionPrefix, checkouts, readings),
  }).replaceAll(COLOUR, '');

/** The rendered top row of a session in a window of so many columns. */
const topRow = (file: string, options: StatuslineRenderOptions): string => {
  const sessionMarks = gatherSessionMarks(
    '/srv/worktree',
    'a1b2c3',
    ['/srv/elsewhere'],
    computerWith(file),
  );
  const parts = { ...PARTS, identityPrefix: 'a1b2c3', sessionMarks, ownerJobsOpen: 5 };
  const [row = ''] = renderStatusline(parts, options).split('\n');
  return row.replaceAll(COLOUR, '');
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
    const LEAD = 'lead: a1b2c3 2026-12-24T16:30:00Z\n';
    const JOB = 'finished: a1b2c3 the new names of the roles\n';
    const LOGO: Logo = { name: 'wide', frames: [[[{ text: 'aaaa', ink: 'green' }]]] };

    // Each row that is cut, or just fits, takes the columns less four; the bell takes two.
    it.each([
      ['79', 'Forge rides Brimstone (a1b2c3) · finished: the new names of the roles · \u{1F514}5'],
      ['78', 'Forge rides Brimstone (a1b2c3) · finished: the new names of the rol… · \u{1F514}5'],
      ['60', 'Forge rides Brimstone (a1b2c3) · finished: the ne… · \u{1F514}5'],
      ['20', 'Forge rides Brimstone (a1b2c3) · finished: … · \u{1F514}5'],
    ])('is cut to what the rest of its row leaves of %s columns', (columns, row) => {
      expect(topRow(JOB, { columns })).toBe(row);
    });

    it('leaves room for the mark of the Lead', () => {
      expect(topRow(LEAD + JOB, { columns: '67' })).toBe(
        'Forge rides Brimstone (a1b2c3) · Lead · finished: the ne… · \u{1F514}5',
      );
    });

    it('leaves room for a logo', () => {
      expect(topRow(JOB, { columns: '66', logo: LOGO })).toBe(
        'aaaa  Forge rides Brimstone (a1b2c3) · finished: the ne… · \u{1F514}5',
      );
    });

    it('is whole where the width of the window is not known', () => {
      expect(topRow(JOB, {})).toContain('finished: the new names of the roles');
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

  it('finds the file from the checkouts already read, where they hold the starting folder', () => {
    const gitGivesNothing = { ...computerWith(LEAD_FILE), primaryCheckoutOf: () => undefined };
    const checkouts = ['/srv/primary', '/srv/another', '/srv/worktree'];
    expect(statuslineOf('a1b2c3', gitGivesNothing, checkouts)).toContain('· Lead');
  });

  it('finds the file in the starting folder where that is the primary checkout itself', () => {
    const startedInPrimary: SessionMarksReadings = {
      ...computerWith(LEAD_FILE),
      isFolder: (path) => path === join('/srv/primary', '.git'),
      primaryCheckoutOf: () => undefined,
    };
    const sessionMarks = gatherSessionMarks(
      '/srv/primary',
      'a1b2c3',
      ['/srv/elsewhere'],
      startedInPrimary,
    );
    expect(
      renderStatusline({ ...PARTS, identityPrefix: 'a1b2c3', sessionMarks }).replaceAll(COLOUR, ''),
    ).toContain('· Lead');
  });

  it('shows no mark when there is no file', () => {
    const noFile = { ...computerWith(LEAD_FILE), readText: () => undefined };
    expect(statuslineOf('a1b2c3', noFile)).toBe(unmarked('a1b2c3'));
  });

  it('shows no mark when the project folder is in no repository', () => {
    const noRepository = { ...computerWith(LEAD_FILE), primaryCheckoutOf: () => undefined };
    expect(statuslineOf('a1b2c3', noRepository)).toBe(unmarked('a1b2c3'));
  });

  it('shows no mark when a session has no project folder, or no id', () => {
    const parts = { ...PARTS, identityPrefix: 'a1b2c3' };
    const readings = computerWith(LEAD_FILE);
    const plain = renderStatusline({ ...parts, sessionMarks: undefined });
    for (const sessionMarks of [
      gatherSessionMarks(undefined, 'a1b2c3', [], readings),
      gatherSessionMarks('/srv/worktree', undefined, [], readings),
    ]) {
      expect(renderStatusline({ ...parts, sessionMarks })).toBe(plain);
    }
  });
});
