/** Proves what is refused of an event on its JSON alone, before there is a graph. */

import { describe, expect, it } from 'vitest';

import { readEvent } from './read-event.js';
import { AGENT_EVENT } from './test-helpers/sample-event.js';

const [ENTRY] = AGENT_EVENT.tokens;
const [STRETCH] = AGENT_EVENT.stretches;

/** The sample with some fields in place of its own. One that is undefined is left out. */
const changed = (change: object): string => JSON.stringify({ ...AGENT_EVENT, ...change });

const MAIN_SESSION = { stretches: [], active_seconds: undefined, brief_characters: undefined };

describe('an event whose fields are all there', () => {
  it.each([
    ['of an agent', {}, AGENT_EVENT],
    ['of a main session', MAIN_SESSION, { stretches: [] }],
    [
      'that names what its source does not give',
      { web_fetches: undefined, not_known: ['web_fetches'] },
      { not_known: ['web_fetches'] },
    ],
  ])('is read, %s', (_, change, holds) => {
    expect(readEvent(changed(change))).toMatchObject({ ok: true, value: holds });
  });
});

describe('unknown-key', () => {
  it.each([
    ['at the top', { cost: 1.5 }, 'cost'],
    ['in an entry of tokens', { tokens: [{ ...ENTRY, cost: 1.5 }] }, 'cost'],
    ['in a stretch', { stretches: [{ ...STRETCH, seconds: 240 }] }, 'seconds'],
    // JSON-LD would read this object as the identifier itself.
    [
      'in a value that is no list, though the key is known at the top',
      { serves: { id: 'x' } },
      'id',
    ],
    ['below a known key of an entry', { tokens: [{ ...ENTRY, input: { input: 1 } }] }, 'input'],
    ['in a list inside a list', { not_known: [[{ note: 1 }]] }, 'note'],
    ['before a field that is missing', { turns: undefined, title: 'x' }, 'title'],
  ])('is refused by its name %s', (_, change, field) => {
    expect(readEvent(changed(change))).toStrictEqual({
      ok: false,
      error: { rule: 'unknown-key', field },
    });
  });

  it('is refused by its name where it stands twice in a value that is itself overwritten', () => {
    const lost = changed({}).replace('"serves":', '"serves":{"cost":1,"cost":2},"serves":');

    expect(readEvent(lost)).toStrictEqual({
      ok: false,
      error: { rule: 'unknown-key', field: 'cost' },
    });
  });
});

describe('field-there', () => {
  it.each([
    ['a field that is missing', { turns: undefined }, 'turns'],
    ['a null', { turns: null }, 'turns'],
    ['a list in place of one value', { run: ['review'] }, 'run'],
    ['one value in place of a list', { not_known: 'web_fetches' }, 'not_known'],
    ['an object with no key in place of one value', { serves: {} }, 'serves'],
    ['a key that an entry lacks', { tokens: [{ ...ENTRY, effort: undefined }] }, 'effort'],
    ['an end that a stretch lacks', { stretches: [{ ...STRETCH, to: undefined }] }, 'to'],
    ['an entry that is no object', { tokens: [41] }, 'tokens'],
    ['a list with no version', { harness_versions: [] }, 'harness_versions'],
    ['a null among the versions', { harness_versions: ['2.1.0', null] }, 'harness_versions'],
    ['a field that is neither there nor named', { web_searches: undefined }, 'web_searches'],
    ['a field that is there and named', { not_known: ['web_fetches'] }, 'web_fetches'],
    ['a field that may not be named', { not_known: ['turns'] }, 'not_known'],
    ['a name that stands twice', { not_known: ['web_fetches', 'web_fetches'] }, 'not_known'],
    ['an agent with no working time', { active_seconds: undefined }, 'active_seconds'],
    ['an agent with no size of its brief', { brief_characters: undefined }, 'brief_characters'],
    ['a main session with a working time', { stretches: [] }, 'active_seconds'],
    [
      'a main session with the size of a brief',
      { ...MAIN_SESSION, brief_characters: 1 },
      'brief_characters',
    ],
  ])('refuses %s, and names the field', (_, change, field) => {
    expect(readEvent(changed(change))).toStrictEqual({
      ok: false,
      error: { rule: 'field-there', field },
    });
  });

  it('refuses a key that is written twice, since the first value would be lost unseen', () => {
    const twice = changed({}).replace('"role":', '"role":"what nobody would see","role":');

    expect(readEvent(twice)).toStrictEqual({
      ok: false,
      error: { rule: 'field-there', field: 'role' },
    });
  });
});

describe('a text that is no object', () => {
  it.each(['', '{ "id": ', '[]', 'null', '"UsageEvent"'])(
    'is refused with no word of it: %s',
    (text) => {
      expect(readEvent(text)).toStrictEqual({ ok: false, error: { rule: 'no-object' } });
    },
  );
});

it('leaves a wrong value of the right kind to the rules of the graph', () => {
  expect(readEvent(changed({ turns: 'forty-one', run: 41 }))).toMatchObject({
    ok: true,
    value: { turns: 'forty-one', run: 41 },
  });
});
