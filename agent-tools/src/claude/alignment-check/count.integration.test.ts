import { err, ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { countNow } from './count.js';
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
async function tell({ at }: FakeComputer, time: string): Promise<string | undefined> {
  const outcome = await runAlignmentCheck(INPUT, at(time));
  return outcome.kind === 'told' ? outcome.message : undefined;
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
