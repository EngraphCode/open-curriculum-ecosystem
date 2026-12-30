import { err, ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { countNow } from './count.js';
import type { CheckPorts } from './ports.js';
import { runAlignmentCheck } from './run.js';
import {
  type FakeComputer,
  fakeComputer,
  INPUT,
  SETTINGS_PATH,
} from './test-helpers/in-memory-computer.js';
import { watchAlignmentCheck } from './watch.js';

const FOLDER = `${INPUT.checkout}/.claude/logs/alignment-check`;
const LOCAL = 'for-each-ref refs/heads';
const TOTAL = /^- Unpushed branches: 2$/mu;

/** A computer with two branches that were not pushed. */
function withExcess(): FakeComputer {
  const fake = fakeComputer();
  fake.answers.set(LOCAL, ok('feat/a\nfeat/b\n'));
  return fake;
}

/** What an ask at a time of day tells; nothing where it says nothing. */
function tell({ at }: FakeComputer, time: string): Promise<string | undefined> {
  return tellOn(at(time));
}

async function tellOn(ports: CheckPorts): Promise<string | undefined> {
  const outcome = await runAlignmentCheck(INPUT, ports);
  return outcome.kind === 'told' ? outcome.message : undefined;
}

/** The ports at a time of day, on which the question for GitHub's branches throws. */
function throwing({ at }: FakeComputer, time: string): CheckPorts {
  const ports = at(time);
  return {
    ...ports,
    run: (call) =>
      call.args.includes('ls-remote') ? Promise.reject(new Error('it threw')) : ports.run(call),
  };
}

describe('the count beside a check', () => {
  it('stands below the report', async () => {
    expect(await tell(withExcess(), '10:00')).toMatch(/Verdict: aligned[\s\S]*: 2$/mu);
  });

  it.each<readonly [string, (fake: FakeComputer) => void]>([
    ['the agent failed', ({ answers }) => answers.set('claude', err('it broke'))],
    ['there are no goals', ({ answers }) => answers.set('ls-tree', ok(''))],
    ['the report cannot be kept', ({ unwritable }) => unwritable.add('/reports/')],
    ['its own file cannot be kept', ({ unwritable }) => unwritable.add('standing.md')],
  ])('goes out where %s', async (_case, spoil) => {
    const fake = withExcess();
    spoil(fake);
    expect(await tell(fake, '10:00')).toMatch(TOTAL);
  });

  it('is said not to have been made where the settings are wrong', async () => {
    const fake = withExcess();
    fake.files.set(SETTINGS_PATH, '{}');
    expect(await tell(fake, '10:00')).toContain('nothing was counted');
  });
});

describe('a count that fails', () => {
  it('costs no report, which says so', async () => {
    expect(await tellOn(throwing(withExcess(), '10:00'))).toMatch(
      /Verdict: aligned[\s\S]*not counted: it threw/u,
    );
  });

  it('costs no report where it took all the time of the looks', async () => {
    const ports = fakeComputer().at('10:00');
    const told = await tellOn({
      ...ports,
      run: async (call) => {
        await ports.sleep(call.args.includes('ls-remote') ? 5 * 60_000 : 0);
        return ports.run(call);
      },
    });
    expect(told).toMatch(/Verdict: aligned[\s\S]*Unpushed branches: not known/u);
  });
});

describe('the count where nothing moved', () => {
  it('wakes nobody, however much stands still, and its file is written anew', async () => {
    const fake = fakeComputer();
    await tell(fake, '10:00');
    fake.answers.set(LOCAL, ok('feat/a\nfeat/b\n'));
    expect(await tell(fake, '11:00')).toBeUndefined();
    expect(fake.files.get(`${FOLDER}/standing.md`)).toContain('someone/tools feat/b');
  });

  it('goes out with the end of a watch', async () => {
    const fake = fakeComputer();
    await tell(fake, '10:00');
    fake.answers.set(LOCAL, ok('feat/a\n'));
    const end = await watchAlignmentCheck(INPUT, fake.at('10:00'));
    expect(end.message).toMatch(/^- Unpushed branches: 1$/mu);
  });
});

describe('the count that anybody asks for', () => {
  it.each([
    ['07:59', 1],
    ['08:01', 0],
  ])(
    'finds at 10:00, with a wait of an hour, that of the worktrees made at %s there are %i idle',
    async (made, idle) => {
      const fake = fakeComputer();
      fake.answers.set(
        'worktree',
        ok(`worktree ${INPUT.checkout}\nHEAD 1111\n\nworktree /w/lane\nHEAD 1111\n\n`),
      );
      fake.answers.set('log', ok('1111 1999-12-01T10:00:00+00:00\n'));
      fake.answers.set('status', ok('## lane\0'));
      fake.changes.set('/w/lane/.git', new Date(`2000-01-01T${made}:00.000Z`));
      const counted = await countNow(INPUT, fake.at('10:00'));
      expect(counted.ok && counted.value).toMatch(
        new RegExp(`^- Idle worktrees: ${String(idle)}$`, 'mu'),
      );
    },
  );

  it('gives the count and its file, and leaves the state as it was', async () => {
    const fake = withExcess();
    await tell(fake, '10:00');
    const state = fake.files.get(`${FOLDER}/state.json`);
    fake.answers.set(LOCAL, ok('feat/new\n'));
    const counted = await countNow(INPUT, fake.at('10:05'));
    expect(counted.ok && counted.value).toMatch(/^- Unpushed branches: 1$/mu);
    expect(fake.files.get(`${FOLDER}/standing.md`)).toContain('someone/tools feat/new');
    expect(fake.files.get(`${FOLDER}/state.json`)).toBe(state);
  });

  it('says how to write the settings where there are none', async () => {
    const fake = fakeComputer();
    fake.files.delete(SETTINGS_PATH);
    const counted = await countNow(INPUT, fake.at('10:00'));
    expect(!counted.ok && counted.error).toContain('"minimumWaitMinutes"');
  });
});
