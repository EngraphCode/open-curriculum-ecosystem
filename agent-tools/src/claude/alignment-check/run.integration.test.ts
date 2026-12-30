import { err, ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import {
  type FakeComputer,
  fakeComputer,
  INPUT,
  LIST_PATH,
  SETTINGS_PATH,
} from './test-helpers/in-memory-computer.js';
import { checkAtEvent } from './hook-event.js';
import { type CheckOutcome, runAlignmentCheck } from './run.js';

type Files = FakeComputer['files'];

const FIRST = '/project/work/tools/.claude/worktrees/first';

/** What git lists of worktrees at a commit each. */
function listed(...worktrees: readonly (readonly [string, string])[]): string {
  return worktrees.map(([folder, head]) => `worktree ${folder}\nHEAD ${head}\n\n`).join('');
}

const MAIN_SESSION = JSON.stringify({ hook_event_name: 'Stop', session_id: 'served' });

function computer(): FakeComputer & {
  readonly event: (time: string, payload?: string) => Promise<string | undefined>;
} {
  const fake = fakeComputer();
  return {
    ...fake,
    event: (time, payload = MAIN_SESSION) => checkAtEvent(payload, INPUT, fake.at(time)),
  };
}

describe('a check at an event of the session', () => {
  it('gives the session the report, and keeps it', async () => {
    const { event, files } = computer();
    expect(await event('10:00')).toContain('Verdict: aligned');
    const kept = [...files].filter(([path]) => path.includes('/reports/'));
    expect(kept.map(([, text]) => text)).toStrictEqual(['Verdict: aligned\n']);
  });

  it.each([
    ['in an agent that the session started', '{"agent_id":"a1"}'],
    ['where the payload cannot be read', 'no json'],
  ])('says nothing, and leaves the check due, %s', async (_case, payload) => {
    const { event } = computer();
    expect(await event('10:00', payload)).toBeUndefined();
    expect(await event('10:00')).toContain('Verdict: aligned');
  });

  it('says nothing within the minimum wait, also where something moved', async () => {
    const { event, answers } = computer();
    await event('10:00');
    answers.set('git', ok('2000-01-01T10:30:00Z 2222 origin/main\n'));
    expect(await event('10:59')).toBeUndefined();
  });

  it('turns away every other ask from the moment that one began', async () => {
    const ports = fakeComputer().at('10:00');
    const others: CheckOutcome[] = [];
    const first = await runAlignmentCheck(INPUT, {
      ...ports,
      run: async (call) => {
        others.push(await runAlignmentCheck(INPUT, ports));
        return ports.run(call);
      },
    });
    expect(first.kind).toBe('told');
    expect(new Set(others.map(({ kind }) => kind))).toStrictEqual(new Set(['not-due']));
  });

  it('starts no agent while nothing moves, however long', async () => {
    const { event } = computer();
    await event('10:00');
    const quiet = [];
    for (const time of ['11:00', '12:00', '13:00', '14:00']) {
      quiet.push(await event(time));
    }
    expect(quiet).toStrictEqual([undefined, undefined, undefined, undefined]);
  });

  it.each([
    ['a branch was pushed', 'git', ok('2000-01-01T10:30:00Z 2222 origin/main\n')],
    [
      'a pull request changed',
      'gh',
      ok(
        '[{"state":"OPEN","updatedAt":"2000-01-01T10:30:00Z","mergedAt":null,"closedAt":null,"headRefName":"feat/one","isCrossRepository":false,"mergeCommit":null}]\n',
      ),
    ],
    ['the look could not be made', 'git', err('no network')],
  ])('makes a check after a wait in which %s', async (_case, command, answer) => {
    const { event, answers } = computer();
    await event('10:00');
    answers.set(command, answer);
    expect(await event('11:00')).toContain('Verdict: aligned');
  });

  it.each<readonly [string, (fake: FakeComputer) => void]>([
    [
      'a commit was made and not pushed',
      ({ answers }) => answers.set('worktree', ok(listed([FIRST, '2222']))),
    ],
    [
      'a file that was changed already was changed again',
      ({ changes }) => changes.set(`${FIRST}/a.ts`, new Date('2000-01-01T10:30:00.000Z')),
    ],
    [
      'a file was removed',
      ({ answers, changes }) => {
        answers.set('status', ok('## feat/first\0 M a.ts\0 D lib/b.ts\0'));
        changes.set(`${FIRST}/lib`, new Date('2000-01-01T10:30:00.000Z'));
      },
    ],
    [
      'a worktree was added',
      ({ answers }) =>
        answers.set('worktree', ok(listed([FIRST, '1111'], ['/elsewhere/second', '1111']))),
    ],
    ['a worktree could not be read', ({ answers }) => answers.set('status', err('git ended'))],
  ])('makes a check after a wait in which %s', async (_case, move) => {
    const fake = computer();
    fake.answers.set('worktree', ok(listed([FIRST, '1111'])));
    fake.answers.set('status', ok('## feat/first\0 M a.ts\0'));
    fake.changes.set(`${FIRST}/a.ts`, new Date('2000-01-01T09:00:00.000Z'));
    await fake.event('10:00');
    expect(await fake.event('11:00')).toBeUndefined();
    move(fake);
    expect(await fake.event('12:00')).toContain('Verdict: aligned');
  });

  it('says nothing after a wait in which only a worktree was removed', async () => {
    const { event, answers } = computer();
    answers.set('worktree', ok(listed([FIRST, '1111'], ['/elsewhere/second', '1111'])));
    await event('10:00');
    answers.set('worktree', ok(listed([FIRST, '1111'])));
    expect(await event('11:00')).toBeUndefined();
  });

  it.each([
    ['an older change was undone', ok('## feat/first\0 M a.ts\0')],
    ['every change was undone', ok('## feat/first\0')],
    ['a file of an old date was added', ok('## feat/first\0 M a.ts\0 M b.ts\0?? old.ts\0')],
  ])('shows its agent the worktree in which %s', async (_case, status) => {
    const fake = fakeComputer();
    fake.answers.set('worktree', ok(listed([FIRST, '1111'])));
    fake.answers.set('status', ok('## feat/first\0 M a.ts\0 M b.ts\0'));
    for (const name of ['a.ts', 'b.ts', 'old.ts']) {
      fake.changes.set(`${FIRST}/${name}`, new Date('2000-01-01T08:00:00.000Z'));
    }
    await runAlignmentCheck(INPUT, fake.at('10:00'));
    fake.answers.set('status', status);
    const ports = fake.at('11:00');
    const prompts: string[] = [];
    await runAlignmentCheck(INPUT, {
      ...ports,
      run: (call) => {
        prompts.push(...(call.command === 'claude' ? [call.input] : []));
        return ports.run(call);
      },
    });
    expect(prompts.join()).toContain(`"folder":"${FIRST}"`);
  });

  it('makes one check for a worktree that stays unreadable, says so, and one when it can be read', async () => {
    const { event, answers } = computer();
    answers.set('worktree', ok(listed([FIRST, '1111'])));
    answers.set('status', err('git ended'));
    const told = await event('10:00');
    expect(told).toContain(FIRST);
    expect(told).toContain('only when that changes');
    expect(await event('11:00')).toBeUndefined();
    expect(await event('12:00')).toBeUndefined();
    answers.set('status', ok('## feat/first\0'));
    expect(await event('13:00')).toContain('Verdict: aligned');
  });

  it('makes a check again where the look fails a second time', async () => {
    const { event, answers } = computer();
    answers.set('git', err('no network'));
    await event('10:00');
    expect(await event('11:00')).toContain('Verdict: aligned');
  });

  it('says a failure in one line, and tries again at the first event after ten minutes', async () => {
    const { event, answers } = computer();
    const works = answers.get('claude') ?? err('no answer');
    answers.set('claude', err('claude ran out of time'));
    expect(await event('10:00')).toContain('claude ran out of time');
    answers.set('claude', works);
    expect(await event('10:09')).toBeUndefined();
    expect(await event('10:10')).toContain('Verdict: aligned');
  });

  it('says a fault that nothing foresaw, and tries again', async () => {
    const { event, unwritable } = computer();
    unwritable.add('/reports/');
    expect(await event('10:00')).toContain('no space left');
    unwritable.clear();
    expect(await event('10:10')).toContain('Verdict: aligned');
  });

  it('says why there is no report where there are no goals', async () => {
    const { event, answers } = computer();
    answers.set('ls-tree', ok(''));
    expect(await event('10:00')).toContain('no dated file');
  });

  it.each([
    ['are missing', (files: Files) => files.delete(SETTINGS_PATH)],
    ['have another form', (files: Files) => files.set(SETTINGS_PATH, '{}')],
    ['name no list that can be read', (files: Files) => files.delete(LIST_PATH)],
  ])(
    'says once in a wait that the settings %s, and how to write them',
    async (_case, setSettings) => {
      const { event, files } = computer();
      setSettings(files);
      expect(await event('10:00')).toContain('"minimumWaitMinutes"');
      expect(await event('10:59')).toBeUndefined();
      expect(await event('11:00')).toContain('"minimumWaitMinutes"');
    },
  );
});
