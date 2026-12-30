import { err, ok, type Result } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { lookAtWorktrees, type WorktreeWork } from './worktrees.js';

const CLONE = '/project/tools';
const SINCE = new Date('2000-01-01T10:00:00.000Z');
const OLD = ok('1999-12-01T10:00:00+00:00\n');
const PROJECT = { records: CLONE, clones: [{ fullName: 'someone/tools', folder: CLONE }] };

/** Look at worktrees of which each command, by the name of the worktree and the verb, has an answer. */
async function lookedAt(
  answers: ReadonlyMap<string, Result<string, string>>,
  names: readonly string[],
  endsAt = '2000-01-01T11:04:00.000Z',
): Promise<WorktreeWork | undefined> {
  const folders = [CLONE, '/elsewhere/lane', ...names.map((name) => folder(name))];
  const listed = folders.map((path) => `worktree ${path}\nHEAD 1111\n`).join('\n');
  const [work] = await lookAtWorktrees(PROJECT, SINCE, {
    cwd: CLONE,
    environment: {},
    changedAt: (path) =>
      path.endsWith('old.ts') ? new Date(0) : new Date('2000-01-01T10:30:00.000Z'),
    now: () => new Date('2000-01-01T11:00:00.000Z'),
    endsAt: new Date(endsAt),
    run: ({ args: [, path = '', verb = ''] }) =>
      Promise.resolve(
        verb === 'worktree'
          ? ok(listed)
          : (answers.get(`${path.split('/').at(-1) ?? ''} ${verb}`) ?? err('no answer')),
      ),
  });
  return work;
}

function folder(name: string): string {
  return `${CLONE}/.claude/worktrees/${name}`;
}

describe('lookAtWorktrees', () => {
  it('shows the worktrees with a new commit or a new change in none, and counts the others', async () => {
    const answers = new Map([
      ['new log', ok('2000-01-01T10:30:00+00:00\n')],
      ['new status', ok('## feat/new\n')],
      ['changed log', OLD],
      ['changed status', ok('## feat/changed\n M a.ts\n')],
      ['quiet log', OLD],
      ['quiet status', ok('## feat/quiet\n')],
      ['left log', OLD],
      ['left status', ok('## feat/left\n M old.ts\n')],
    ]);
    const work = await lookedAt(answers, ['new', 'changed', 'quiet', 'left']);
    expect(work?.worktrees.map((worktree) => worktree.folder)).toStrictEqual([
      folder('new'),
      folder('changed'),
    ]);
    expect(work?.quietWorktrees).toBe(2);
    expect(work?.notSeen).toStrictEqual([]);
  });

  it('cuts a long status short, and says how much is missing', async () => {
    const changes = Array.from({ length: 30 }, (_, index) => ` M ${String(index)}.ts`);
    const answers = new Map([
      ['lane log', OLD],
      ['lane status', ok(['## feat/lane', ...changes].join('\n'))],
    ]);
    const status = (await lookedAt(answers, ['lane']))?.worktrees[0]?.status;
    expect(status?.[0]).toBe('## feat/lane');
    expect(status?.at(-1)).toBe('and 20 more');
  });

  it('names a worktree that it could not look into', async () => {
    const work = await lookedAt(new Map([['lane log', OLD]]), ['lane']);
    expect(work?.notSeen.join()).toContain(folder('lane'));
  });

  it('says that nothing was seen where the time was over', async () => {
    const work = await lookedAt(new Map(), ['lane'], '2000-01-01T10:59:00.000Z');
    expect(work?.notSeen.join()).toContain('time');
  });
});
