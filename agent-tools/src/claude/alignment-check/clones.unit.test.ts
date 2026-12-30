import { unwrap, unwrapErr } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { findProject, type ProjectReads } from './clones.js';
import type { CheckSettings } from './settings.js';

const RECORDS = '/project/office/ledger';
const LEDGER = entry('ledger', 'write', 'office/ledger');

function settings(leaveOut: readonly string[] = []): CheckSettings {
  return {
    records: RECORDS,
    repositories: 'lists/repositories.json',
    goals: 'aims',
    leaveOut,
    coordinators: 1,
    minimumWaitMs: 1,
    elsewhere: [],
  };
}

function reads(
  repositories: readonly Record<string, string>[],
  cloned: readonly string[],
): ProjectReads {
  return {
    readText: (path) =>
      path === `${RECORDS}/lists/repositories.json` ? JSON.stringify({ repositories }) : undefined,
    list: (folder) => (cloned.includes(folder) ? ['.git', 'README.md'] : []),
  };
}

function entry(name: string, access: string, clonePath?: string): Record<string, string> {
  return {
    full_name: `someone/${name}`,
    access,
    workspace_folder: 'work',
    ...(clonePath === undefined ? {} : { clone_path: clonePath }),
  };
}

describe('findProject', () => {
  it('gives the clones that the project writes to, and that are here', () => {
    const list = [
      LEDGER,
      entry('tools', 'write'),
      entry('others', 'read'),
      entry('not-cloned', 'write'),
    ];
    const cloned = [RECORDS, '/project/work/tools', '/project/work/others'];
    expect(unwrap(findProject(settings(), reads(list, cloned)))).toStrictEqual({
      records: RECORDS,
      clones: [
        { fullName: 'someone/ledger', folder: RECORDS, elsewhere: new Set() },
        { fullName: 'someone/tools', folder: '/project/work/tools', elsewhere: new Set() },
      ],
    });
  });

  it('does not look at those that the settings leave out', () => {
    const list = [LEDGER, entry('tools', 'write'), entry('diary', 'write')];
    const cloned = reads(list, [RECORDS, '/project/work/tools', '/project/work/diary']);
    const project = unwrap(findProject(settings(['someone/diary']), cloned));
    expect(project.clones.map((clone) => clone.fullName)).toStrictEqual([
      'someone/ledger',
      'someone/tools',
    ]);
  });

  it.each([
    ['the list has another form', [{ name: 'tools' }], [], 'form'],
    ['one that is left out is not in the list', [LEDGER], ['someone/dairy'], 'leave out'],
    ['the records are not in the list', [entry('tools', 'write')], [], 'clone of the records'],
    ['nothing is cloned', [LEDGER], [], 'none'],
  ])('says so where %s', (_case, list, leaveOut, words) => {
    expect(unwrapErr(findProject(settings(leaveOut), reads(list, [])))).toContain(words);
  });

  it('says so where work is directed elsewhere in a repository that is not in the list', () => {
    const at = { whose: 'a session', words: 'There.', at: '2000-01-01T09:00:00Z' };
    const elsewhere = [{ repository: 'someone/tolls', branch: 'feat/one', ...at }];
    const found = findProject({ ...settings(), elsewhere }, reads([LEDGER], [RECORDS]));
    expect(unwrapErr(found)).toContain('directed elsewhere');
  });

  it('says so where there is no list', () => {
    const nothing: ProjectReads = { readText: () => undefined, list: () => [] };
    expect(unwrapErr(findProject(settings(), nothing))).toContain('cannot be read');
  });
});
