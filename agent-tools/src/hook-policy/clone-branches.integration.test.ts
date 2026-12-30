import { err, ok, type Result } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import type { CommandCall } from '../claude/alignment-check/ports.js';
import { cloneBranchesOf } from './clone-branches.js';

const HEADS = 'ref: refs/heads/main\tHEAD\n1111\tHEAD\n1111\trefs/heads/main\n2222\trefs/heads/x\n';

const START = Date.parse('2000-01-01T10:00:00.000Z');

/** The branches of clones whose git answers as given, each command taking `takesMs`. */
function clones(answers: Readonly<Record<string, Result<string, string>>>, takesMs = 0) {
  const calls: CommandCall[] = [];
  let now = START;
  const given = new Map(Object.entries(answers));
  const branches = cloneBranchesOf({
    checkout: '/tools',
    environment: { PATH: '/bin' },
    settings: () => undefined,
    now: () => new Date(now),
    run: (call) => {
      calls.push(call);
      now += takesMs;
      return Promise.resolve(given.get(call.args[2] ?? '') ?? err('unasked'));
    },
  });
  return { branches, calls };
}

const LACKING_ONE = {
  'ls-remote': ok(HEADS),
  'rev-list': ok('1111\n'),
  'for-each-ref': ok('feat/one\n'),
};

describe('the unpushed branches of a clone', () => {
  it('compares with the heads that the clone has, and says how many it lacks', async () => {
    const { branches, calls } = clones(LACKING_ONE);
    expect(await branches.unpushed('/repo')).toStrictEqual(ok({ names: ['feat/one'], leftOut: 1 }));
    expect(calls.at(-1)?.args).toContain('--no-merged=1111');
    expect(calls.at(-1)?.args).not.toContain('--no-merged=2222');
  });

  it('gives every command of a line one common time of three seconds', async () => {
    const { branches, calls } = clones(LACKING_ONE, 1_000);
    await branches.names('/repo');
    expect(await branches.unpushed('/repo')).toStrictEqual(err('the time for the looks was over'));
    expect(calls.map(({ limitMs }) => limitMs)).toStrictEqual([3_000, 2_000, 1_000]);
  });

  it('lets git ask for no password', async () => {
    const { branches, calls } = clones(LACKING_ONE);
    await branches.unpushed('/repo');
    expect(calls[0]?.environment).toMatchObject({
      PATH: '/bin',
      GIT_TERMINAL_PROMPT: '0',
      GIT_ASKPASS: '',
      SSH_ASKPASS_REQUIRE: 'never',
    });
  });

  it('says why where there is no origin', async () => {
    const { branches } = clones({ 'ls-remote': err('git ended with 128') });
    expect(await branches.unpushed('/repo')).toStrictEqual(err('git ended with 128'));
  });
});

/** The limit that the settings' text gives. */
const limitFrom = (text: string | undefined): number =>
  cloneBranchesOf({
    checkout: '/tools',
    environment: {},
    settings: () => text,
    now: () => new Date(START),
    run: () => Promise.resolve(err('unasked')),
  }).limit();

describe('the limit', () => {
  const settings = {
    records: '/records',
    repositories: 'list.json',
    goals: 'goals',
    leaveOut: [],
    minimumWaitMinutes: 10,
  };

  it('is one for each Coordinator that the settings name', () => {
    expect(limitFrom(JSON.stringify({ ...settings, coordinators: 3 }))).toBe(3);
  });

  it.each([undefined, 'not JSON', JSON.stringify({ coordinators: 3 }), JSON.stringify(settings)])(
    'is one where the settings are %s',
    (text) => {
      expect(limitFrom(text)).toBe(1);
    },
  );
});
