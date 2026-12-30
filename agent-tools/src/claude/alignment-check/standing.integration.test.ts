import { err, ok, type Result } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import type { LookContext } from './look.js';
import type { StandingKind } from './schedule.js';
import { countStanding, type Tally } from './standing.js';
import { lookAtWorktrees } from './worktrees.js';

const CLONE = '/project/tools';
const PROJECT = { records: CLONE, clones: [{ fullName: 'someone/tools', folder: CLONE }] };
const IDLE_SINCE = new Date('2000-01-01T10:00:00.000Z');
const BEFORE = new Date('2000-01-01T09:00:00.000Z');
const AFTER = new Date('2000-01-01T10:30:00.000Z');

/** GitHub holds `main` at 1111 and `feat/pushed` at 2222. */
const HEADS =
  'ref: refs/heads/main\tHEAD\n1111\tHEAD\n1111\trefs/heads/main\n2222\trefs/heads/feat/pushed\n';

/** The local branches, each with the commits of which git finds that they hold all of it. */
type LocalBranches = Readonly<Record<string, readonly string[]>>;

/** What a test sets: the answers of commands by their verb, the local branches, and the times of files. */
interface Given {
  readonly local?: LocalBranches;
  readonly answers?: Readonly<Record<string, Result<string, string>>>;
  readonly changes?: ReadonlyMap<string, Date>;
}

/** An open pull request as `gh` lists it. */
function request(number: number, over: Readonly<Record<string, unknown>> = {}) {
  const author = { login: 'someone' };
  return { number, author, isDraft: false, headRefName: 'x', isCrossRepository: false, ...over };
}

function requests(...listed: readonly unknown[]): Result<string, string> {
  return ok(JSON.stringify(listed));
}

/**
 * What `git for-each-ref` prints of the local branches. As git documents `--no-merged=<commit>`, given once
 * or more, it lists only the branches that none of those commits holds all of.
 */
function forEachRef(local: LocalBranches, args: readonly string[]): Result<string, string> {
  const names = Object.keys(local).filter(
    (name) => !local[name]?.some((commit) => args.includes(`--no-merged=${commit}`)),
  );
  return ok(names.join('\n'));
}

/** Count one repository, whose list of worktrees begins with the clone's own folder. */
async function count({ answers = {}, local = {}, changes = new Map() }: Given) {
  const given = new Map(
    Object.entries({
      'ls-remote': ok(HEADS),
      pr: requests(),
      worktree: ok(`worktree ${CLONE}\nHEAD 1111\n\nworktree /w/lane\nHEAD 1111\n\n`),
      log: ok('1111 1999-12-01T10:00:00+00:00\n'),
      status: ok('## lane\0'),
      ...answers,
    }),
  );
  const context: LookContext = {
    cwd: CLONE,
    environment: {},
    changedAt: (path) => changes.get(path),
    now: () => AFTER,
    endsAt: new Date('2000-01-01T11:00:00.000Z'),
    run: ({ command, args }) =>
      Promise.resolve(given.get(args[command === 'gh' ? 0 : 2] ?? '') ?? forEachRef(local, args)),
  };
  const worktrees = await lookAtWorktrees(PROJECT, { since: AFTER, marks: undefined }, context);
  return countStanding({ project: PROJECT, worktrees, idleSince: IDLE_SINCE }, context);
}

async function tally(kind: StandingKind, given: Given): Promise<Tally | undefined> {
  return (await count(given)).find((one) => one.kind === kind);
}

async function names(kind: StandingKind, given: Given): Promise<readonly string[] | undefined> {
  return (await tally(kind, given))?.items.map(({ name }) => name);
}

describe('the branches that stand still', () => {
  it('counts the local branches with a commit that no branch on GitHub holds, and no other', async () => {
    const local = { 'feat/local': [], 'feat/landed': ['1111', '2222'], 'feat/pushed': ['2222'] };
    expect(await names('unpushed', { local })).toStrictEqual(['someone/tools feat/local']);
  });

  it('counts a branch that was pushed, and then deleted on GitHub before it landed', async () => {
    const local = { 'feat/deleted': ['3333'], 'feat/pushed': ['2222'] };
    expect(await names('unpushed', { local })).toStrictEqual(['someone/tools feat/deleted']);
  });

  it('counts a branch on GitHub with no open pull request, and not the default one', async () => {
    expect(await names('unproposed', {})).toStrictEqual(['someone/tools feat/pushed']);
  });

  it('leaves out a branch whose pull request is open', async () => {
    const answers = { pr: requests(request(1, { headRefName: 'feat/pushed' })) };
    expect(await names('unproposed', { answers })).toStrictEqual([]);
  });

  it('counts a branch where only a fork has a pull request from one of the same name', async () => {
    const fork = request(1, { headRefName: 'feat/pushed', isCrossRepository: true });
    expect(await names('unproposed', { answers: { pr: requests(fork) } })).toStrictEqual([
      'someone/tools feat/pushed',
    ]);
  });

  it.each<readonly [StandingKind, string]>([
    ['unpushed', 'ls-remote'],
    ['unpushed', 'for-each-ref'],
    ['unproposed', 'ls-remote'],
    ['unproposed', 'pr'],
    ['pull-requests', 'pr'],
    ['idle', 'worktree'],
  ])('names the kind %s as not counted where %s fails', async (kind, command) => {
    const found = await tally(kind, { answers: { [command]: err('it broke') } });
    expect(found?.items).toStrictEqual([]);
    expect(found?.notCounted.join()).toContain('it broke');
  });
});

describe('a clone that lacks a commit of GitHub', () => {
  it('is not counted, and the reason says so', async () => {
    const answers = { 'for-each-ref': err('git ended with 129') };
    expect(await tally('unpushed', { answers })).toMatchObject({
      items: [],
      notCounted: [
        'someone/tools: git ended with 129, perhaps since the clone lacks a commit that GitHub has',
      ],
    });
  });
});

describe('the open pull requests', () => {
  it('names each with its author, drafts and those of forks included', async () => {
    const answers = {
      pr: requests(request(1, { isDraft: true }), request(2, { isCrossRepository: true })),
    };
    expect((await tally('pull-requests', { answers }))?.items).toStrictEqual([
      { name: 'someone/tools#1', note: 'by someone (draft)' },
      { name: 'someone/tools#2', note: 'by someone' },
    ]);
  });

  it('says that there may be more where the list came back full', async () => {
    const full = Array.from({ length: 200 }, (_, index) => request(index));
    const answers = { pr: requests(...full) };
    const found = await tally('pull-requests', { answers });
    expect(found?.items).toHaveLength(200);
    expect(found?.notCounted.join()).toContain('may be more');
    const unproposed = await tally('unproposed', { answers });
    expect(unproposed).toMatchObject({ items: [] });
    expect(unproposed?.notCounted).toHaveLength(1);
  });
});

describe('the idle worktrees', () => {
  const GIT_FILE = '/w/lane/.git';

  it('counts a linked worktree with nothing new in it, and never the folder of the clone', async () => {
    const changes = new Map([
      [GIT_FILE, BEFORE],
      [`${CLONE}/.git`, BEFORE],
    ]);
    expect(await names('idle', { changes })).toStrictEqual(['/w/lane']);
  });

  it.each<readonly [string, Given]>([
    ['made a short while ago on an old commit', { changes: new Map([[GIT_FILE, AFTER]]) }],
    [
      'edited a short while ago',
      {
        answers: { status: ok('## lane\0 M a.ts\0') },
        changes: new Map([
          [GIT_FILE, BEFORE],
          ['/w/lane/a.ts', AFTER],
        ]),
      },
    ],
    [
      'committed to a short while ago',
      {
        answers: { log: ok('1111 2000-01-01T10:30:00+00:00\n') },
        changes: new Map([[GIT_FILE, BEFORE]]),
      },
    ],
  ])('does not count one that was %s', async (_case, given) => {
    expect(await tally('idle', given)).toMatchObject({ items: [], notCounted: [] });
  });

  it.each<readonly [string, Given]>([
    [
      'cannot be read',
      { answers: { status: err('git ended') }, changes: new Map([[GIT_FILE, BEFORE]]) },
    ],
    [
      'has a commit of an unknown time',
      { answers: { log: err('git ended') }, changes: new Map([[GIT_FILE, BEFORE]]) },
    ],
    ['was made at an unknown time', {}],
  ])('names one that %s as not counted', async (_case, given) => {
    const found = await tally('idle', given);
    expect(found?.items).toStrictEqual([]);
    expect(found?.notCounted.join()).toContain('/w/lane');
  });

  it('counts one on a branch without a commit by its other times', async () => {
    const answers = {
      worktree: ok(`worktree ${CLONE}\nHEAD 1111\n\nworktree /w/lane\nHEAD 000\n\n`),
    };
    const changes = new Map([[GIT_FILE, BEFORE]]);
    expect(await names('idle', { answers, changes })).toStrictEqual(['/w/lane']);
  });
});
