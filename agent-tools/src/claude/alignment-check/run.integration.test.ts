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

type Files = FakeComputer['files'];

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
    ['a pull request changed', 'gh', ok('[{"number":1,"updatedAt":"2000-01-01T10:30:00Z"}]\n')],
    ['the look could not be made', 'git', err('no network')],
  ])('makes a check after a wait in which %s', async (_case, command, answer) => {
    const { event, answers } = computer();
    await event('10:00');
    answers.set(command, answer);
    expect(await event('11:00')).toContain('Verdict: aligned');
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
    answers.set('goals', ok(''));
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
