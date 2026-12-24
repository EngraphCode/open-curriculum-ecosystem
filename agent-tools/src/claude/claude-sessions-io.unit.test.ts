import { join } from 'node:path';

import { ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import {
  createProcessTable,
  createSessionFolder,
  resolveSessionsDir,
  type FileReads,
  type PsRun,
} from './claude-sessions-io.js';

const HOME = '/srv/a-home';

/** An act of the operating system that is refused with `code`. */
const refused = (code: string) => (): never => {
  throw Object.assign(new Error(code), { code });
};

/** A `ps` that did its work and had nothing to print. */
const silentPs = (): PsRun => ({ status: 0, stdout: '', stderr: '' });

/** What is read from a run of `ps` that ended so. */
const startsFrom = (run: Partial<PsRun>) =>
  createProcessTable({
    probe: () => undefined,
    ps: () => ({ ...silentPs(), ...run }),
  }).startsOf([7, 81234]);

describe('resolveSessionsDir', () => {
  it('looks in the folder that Claude Code was told to use', () => {
    expect(resolveSessionsDir({ CLAUDE_CONFIG_DIR: '/srv/claude-work' }, HOME)).toBe(
      join('/srv/claude-work', 'sessions'),
    );
  });

  it.each([{}, { CLAUDE_CONFIG_DIR: '' }])('looks in the home folder without one: %o', (env) => {
    expect(resolveSessionsDir(env, HOME)).toBe(join(HOME, '.claude', 'sessions'));
  });
});

describe('the session folder', () => {
  const files: FileReads = {
    namesIn: (dir) => [`in ${dir}`],
    textOf: (path) => `text of ${path}`,
  };

  it('reads the names and the texts in its folder', () => {
    const folder = createSessionFolder('/sessions', files);
    expect(folder.list()).toEqual(ok(['in /sessions']));
    expect(folder.read('7.json')).toEqual(ok(`text of ${join('/sessions', '7.json')}`));
  });

  it('takes a file that has gone as an answer, and not as a fault', () => {
    const folder = createSessionFolder('/sessions', { ...files, textOf: refused('ENOENT') });
    expect(folder.read('7.json')).toEqual(ok(undefined));
  });

  it('reports a file that it may not read', () => {
    const folder = createSessionFolder('/sessions', { ...files, textOf: refused('EACCES') });
    expect(folder.read('7.json').ok).toBe(false);
  });

  it('reports a folder that is not there', () => {
    const folder = createSessionFolder('/sessions', { ...files, namesIn: refused('ENOENT') });
    expect(folder.list().ok).toBe(false);
  });
});

describe('whether a process runs', () => {
  it.each([
    ['runs when it can be signalled', () => undefined, true],
    ['runs when it belongs to somebody else', refused('EPERM'), true],
    ['does not run when there is no such process', refused('ESRCH'), false],
  ])('%s', (_what, probe, running) => {
    expect(createProcessTable({ probe, ps: silentPs }).isRunning(7)).toBe(running);
  });
});

describe('when processes started', () => {
  it('is read from the rows that ps prints', () => {
    const stdout = '    7 Thu Dec 24 09:05:07 2026    \n81234 Fri Dec  4 10:00:00 2026    \n';
    expect(startsFrom({ stdout })).toEqual(
      ok(
        new Map([
          [7, 'Thu Dec 24 09:05:07 2026'],
          [81234, 'Fri Dec  4 10:00:00 2026'],
        ]),
      ),
    );
  });

  it('leaves out a process that has ended, for which ps fails without a word', () => {
    expect(startsFrom({ status: 1 })).toEqual(ok(new Map()));
  });

  it.each([
    ['ps complains', { status: 1, stderr: 'ps: illegal option' }],
    ['ps was stopped', { status: null }],
    ['ps could not be run', { error: new Error('ENOENT') }],
  ])('is not known when %s', (_what, run) => {
    expect(startsFrom(run).ok).toBe(false);
  });
});
