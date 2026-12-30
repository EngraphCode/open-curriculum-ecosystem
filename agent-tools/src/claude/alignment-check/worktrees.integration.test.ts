import { err, ok, type Result } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { lookAtWorktrees, type WorktreeLook, type WorktreeWork } from './worktrees.js';

const CLONE = '/project/tools';
const SINCE = new Date('2000-01-01T10:00:00.000Z');
const PROJECT = {
  records: CLONE,
  clones: [{ fullName: 'someone/tools', folder: CLONE, elsewhere: new Set<string>() }],
};

/** Commit `1111` is older than the time that is looked from, and `2222` is newer. */
const COMMITS = ok('1111 1999-12-01T10:00:00+00:00\n2222 2000-01-01T10:30:00+00:00\n');

/** One worktree: its folder, its head, and what its status answers. */
type Lane = readonly [folder: string, head: string, status: Result<string, string>];

/** What a test sets beside the worktrees. */
interface LookOptions {
  readonly endsAt?: string;
  readonly more?: string;
  /** The marks of the look before. */
  readonly marks?: WorktreeLook['marks'];
}

/** Look at worktrees. Every file was changed since the time, but for `old.ts`; `gone.ts` is not there. */
function look(
  lanes: readonly Lane[],
  { endsAt = '2000-01-01T11:04:00.000Z', more = '', marks }: LookOptions = {},
): Promise<WorktreeLook> {
  const listed = lanes.map(([folder, head]) => `worktree ${folder}\nHEAD ${head}\n\n`).join('');
  const answers = new Map(lanes.map(([folder, , status]) => [`${folder} status`, status]));
  answers.set(`${CLONE} worktree`, ok(listed + more)).set(`${CLONE} log`, COMMITS);
  return lookAtWorktrees(
    PROJECT,
    { since: SINCE, marks },
    {
      cwd: CLONE,
      environment: {},
      changedAt: (path) => {
        if (path.endsWith('gone.ts')) {
          return undefined;
        }
        return path.endsWith('/old') || path.endsWith('old.ts')
          ? new Date(0)
          : new Date('2000-01-01T10:30:00.000Z');
      },
      now: () => new Date('2000-01-01T11:00:00.000Z'),
      endsAt: new Date(endsAt),
      run: ({ args: [, path = '', verb = ''] }) =>
        Promise.resolve(answers.get(`${path} ${verb}`) ?? err('no answer')),
    },
  );
}

async function lookedAt(...given: Parameters<typeof look>): Promise<WorktreeWork | undefined> {
  return (await look(...given)).repositories[0];
}

describe('lookAtWorktrees', () => {
  it('shows the worktrees with a new commit or a new change in none, and counts the others', async () => {
    const work = await lookedAt([
      ['/w/new', '2222', ok('## feat/new\0')],
      ['/w/changed', '1111', ok('## feat/changed\0 M old.ts\0?? a name.ts\0')],
      ['/w/quiet', '1111', ok('## feat/quiet\0')],
      ['/w/left', '1111', ok('## feat/left\0 M old.ts\0')],
    ]);
    expect(work?.worktrees.map((worktree) => worktree.folder)).toStrictEqual([
      '/w/new',
      '/w/changed',
    ]);
    expect(work?.worktrees.map((worktree) => worktree.head)).toStrictEqual(['2222', '1111']);
    expect(work?.quietWorktrees).toBe(2);
    expect(work?.notSeen).toStrictEqual([]);
  });

  it('takes the time of a removed file from the folder that it was in', async () => {
    const work = await lookedAt([
      ['/w/now', '1111', ok('## feat/now\0 D new/gone.ts\0')],
      ['/w/long-ago', '1111', ok('## feat/long-ago\0 D old/gone.ts\0')],
    ]);
    expect(work?.worktrees.map((worktree) => worktree.folder)).toStrictEqual(['/w/now']);
  });

  it('cuts a long status short, and says how much is missing', async () => {
    const changes = Array.from({ length: 30 }, (_, index) => ` M ${String(index)}.ts`);
    const work = await lookedAt([['/w/lane', '1111', ok(['## feat/lane', ...changes].join('\0'))]]);
    const status = work?.worktrees[0]?.status;
    expect(status?.[0]).toBe('## feat/lane');
    expect(status?.at(-1)).toBe('and 20 more');
  });

  it('names a worktree that it could not look into', async () => {
    const work = await lookedAt([['/w/lane', '1111', err('git ended')]]);
    expect(work?.notSeen.join()).toContain('/w/lane');
  });

  it.each([
    ['an older change was undone', ok('## feat/lane\0 M new.ts\0')],
    ['a file of an old date was added', ok('## feat/lane\0 M new.ts\0 M old.ts\0?? very-old.ts\0')],
    ['it can no longer be read', err('git ended')],
  ])('has moved where, beside a newer change, %s', async (_case, status) => {
    const { marks } = await look([['/w/lane', '1111', ok('## feat/lane\0 M new.ts\0 M old.ts\0')]]);
    expect((await look([['/w/lane', '1111', status]], { marks })).moved).toBe(true);
  });

  it('has not moved where only what the branch is compared with moved', async () => {
    const { marks } = await look([
      ['/w/lane', '1111', ok('## lane...origin/lane [ahead 1]\0 M a.ts\0')],
    ]);
    const after = await look([['/w/lane', '1111', ok('## lane...origin/lane\0 M a.ts\0')]], {
      marks,
    });
    expect(after.moved).toBe(false);
  });

  it('shows only the worktrees that differ from the look before, whatever their times', async () => {
    const still: Lane = ['/w/still', '2222', ok('## feat/still\0 M new.ts\0')];
    const { marks } = await look([still, ['/w/undone', '1111', ok('## feat/undone\0 M a.ts\0')]]);
    const undone: Lane = ['/w/undone', '1111', ok('## feat/undone\0')];
    const added: Lane = ['/w/added', '1111', ok('## feat/added\0')];
    const work = await lookedAt([still, undone, added], { marks });
    expect(work?.worktrees.map(({ folder }) => folder)).toStrictEqual(['/w/undone', '/w/added']);
    expect(work?.quietWorktrees).toBe(1);
  });

  it('keeps the marks of the look before where the worktrees could not be listed', async () => {
    const { marks } = await look([['/w/lane', '1111', ok('## feat/lane\0')]]);
    const failed = await look([], { marks, endsAt: '2000-01-01T10:59:00.000Z' });
    expect(failed.moved).toBe(true);
    expect(failed.marks).toStrictEqual(marks);
  });

  it('passes over a worktree whose folder is gone', async () => {
    const more = 'worktree /w/gone\nHEAD 1111\nprunable gitdir file points to no location\n\n';
    const work = await lookedAt([], { more });
    expect(work).toMatchObject({ worktrees: [], quietWorktrees: 0, notSeen: [] });
  });

  it('says that nothing was seen where the time was over', async () => {
    const work = await lookedAt([], { endsAt: '2000-01-01T10:59:00.000Z' });
    expect(work?.notSeen.join()).toContain('time');
  });
});

/** Look at one worktree, on the branch that git names so, where `feat/one` is directed elsewhere. */
const directed = (branch: string): Promise<WorktreeLook> =>
  lookAtWorktrees(
    {
      ...PROJECT,
      clones: PROJECT.clones.map((clone) => ({ ...clone, elsewhere: new Set(['feat/one']) })),
    },
    { since: SINCE, marks: {} },
    {
      cwd: CLONE,
      environment: {},
      changedAt: () => undefined,
      now: () => new Date('2000-01-01T11:00:00.000Z'),
      endsAt: new Date('2000-01-01T11:04:00.000Z'),
      run: ({ args: [, , verb] }) =>
        Promise.resolve(
          verb === 'worktree' ? ok(`worktree /w/one\nHEAD 2222\n${branch}\n\n`) : COMMITS,
        ),
    },
  );

describe('a worktree on a branch that is directed elsewhere', () => {
  it('moves nothing and is not shown, and stays among those that are counted', async () => {
    const seen = await directed('branch refs/heads/feat/one');
    expect(seen).toMatchObject({ moved: false, marks: {}, unreadable: [] });
    expect(seen.repositories[0]).toMatchObject({ worktrees: [], quietWorktrees: 0, notSeen: [] });
    expect([...seen.measured.keys()]).toStrictEqual(['/w/one']);
  });

  it.each(['branch refs/heads/feat/two', 'detached'])(
    'is shown again as soon as it stands on "%s"',
    async (branch) => {
      const seen = await directed(branch);
      expect(seen.moved).toBe(true);
      expect(seen.repositories[0]?.worktrees.map(({ folder }) => folder)).toStrictEqual(['/w/one']);
    },
  );
});
