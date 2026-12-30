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
const TOTAL = /^- Unpushed branches .*: 2$/mu;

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
  it('stands before the report', async () => {
    expect(await tell(withExcess(), '10:00')).toMatch(/: 2$[\s\S]*Verdict: aligned/mu);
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
      /not counted: it threw[\s\S]*Verdict: aligned/u,
    );
  });

  it('is said once where nothing moved, and the names told before stay told', async () => {
    const fake = withExcess();
    await tell(fake, '10:00');
    expect(await tellOn(throwing(fake, '11:00'))).toContain('it threw');
    expect(await tellOn(throwing(fake, '12:00'))).toBeUndefined();
    expect(await tell(fake, '13:00')).toBeUndefined();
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
    expect(told).toMatch(/time for the looks was over[\s\S]*Verdict: aligned/u);
  });
});

describe('the count where nothing moved', () => {
  it('speaks once of a new excess, with no report, and not again of the same', async () => {
    const fake = fakeComputer();
    await tell(fake, '10:00');
    fake.answers.set(LOCAL, ok('feat/a\nfeat/b\n'));
    const told = await tell(fake, '11:00');
    expect(told).toMatch(TOTAL);
    expect(told).not.toContain('Verdict');
    expect(await tell(fake, '12:00')).toBeUndefined();
  });

  it('leaves what moved before it to be found by the next check', async () => {
    const fake = fakeComputer();
    await tell(fake, '10:00');
    fake.answers.set(LOCAL, ok('feat/a\nfeat/b\n'));
    await tell(fake, '11:00');
    fake.answers.set('gh', ok('[{"number":1,"updatedAt":"2000-01-01T10:59:00Z"}]\n'));
    expect(await tell(fake, '12:00')).toContain('Verdict: aligned');
  });

  it('does not say again what went out with a report', async () => {
    const fake = withExcess();
    await tell(fake, '10:00');
    expect(await tell(fake, '11:00')).toBeUndefined();
  });

  it('says again the names of a count whose file could not be kept', async () => {
    const fake = withExcess();
    fake.unwritable.add('standing.md');
    await tell(fake, '10:00');
    fake.unwritable.clear();
    expect(await tell(fake, '11:00')).toMatch(TOTAL);
  });

  it('does not say again what went out with a failure', async () => {
    const fake = fakeComputer();
    await tell(fake, '10:00');
    const before = fake.answers.get('git') ?? err('no answer');
    fake.answers.set('git', ok('2000-01-01T10:30:00Z 2222 origin/main\n'));
    fake.answers.set(LOCAL, ok('feat/a\nfeat/b\n'));
    fake.answers.set('claude', err('it broke'));
    expect(await tell(fake, '11:00')).toContain('it broke');
    fake.answers.set('git', before);
    expect(await tell(fake, '11:10')).toBeUndefined();
  });

  it('speaks once of what newly could not be counted', async () => {
    const fake = fakeComputer();
    await tell(fake, '10:00');
    fake.answers.set('ls-remote', err('no network'));
    expect(await tell(fake, '11:00')).toContain('no network');
    expect(await tell(fake, '12:00')).toBeUndefined();
  });

  it('goes out with the end of a watch, and has then been told', async () => {
    const fake = fakeComputer();
    await tell(fake, '10:00');
    fake.answers.set(LOCAL, ok('feat/a\n'));
    const end = await watchAlignmentCheck(INPUT, fake.at('10:00'));
    expect(end.message).toMatch(/^- Unpushed branches .*: 1$/mu);
    expect(fake.files.get(`${FOLDER}/state.json`)).toContain('feat/a');
  });

  it('leaves the state to a check that holds it as a watch ends, and says so', async () => {
    const fake = fakeComputer();
    await tell(fake, '10:00');
    fake.answers.set(LOCAL, ok('feat/a\n'));
    const state = () => fake.files.get(`${FOLDER}/state.json`) ?? '';
    const end = await watchAlignmentCheck(INPUT, {
      ...fake.at('10:00'),
      // Another check has the lock from the end of the second look, after which the next is due at 13:00.
      alone: (_lock, act) => {
        if (!state().includes('T13:00')) {
          act();
        }
      },
    });
    expect(end.message).toContain('could not be remembered');
    expect(state()).not.toContain('feat/a');
  });

  it('goes out with the end of a watch also where this cannot be remembered', async () => {
    const fake = fakeComputer();
    await tell(fake, '10:00');
    fake.answers.set(LOCAL, ok('feat/a\n'));
    const ports = fake.at('10:00');
    const end = await watchAlignmentCheck(INPUT, {
      ...ports,
      writeText: (path, text) => {
        if (path.endsWith('state.json') && text.includes('feat/a')) {
          throw new Error('no space left');
        }
        ports.writeText(path, text);
      },
    });
    expect(end.message).toMatch(/^- Unpushed branches .*: 1$/mu);
    expect(end.message).toContain('no space left');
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
        new RegExp(`^- Idle worktrees .*: ${String(idle)}$`, 'mu'),
      );
    },
  );

  it('gives the count and its file, and leaves the state as it was', async () => {
    const fake = withExcess();
    await tell(fake, '10:00');
    const state = fake.files.get(`${FOLDER}/state.json`);
    fake.answers.set(LOCAL, ok('feat/new\n'));
    const counted = await countNow(INPUT, fake.at('10:05'));
    expect(counted.ok && counted.value).toMatch(/^- Unpushed branches .*: 1$/mu);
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
