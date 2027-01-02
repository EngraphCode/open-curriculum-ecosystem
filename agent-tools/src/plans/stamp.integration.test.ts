/** Proves what is written into a plan's text, and what is left as it is. */

import { mapErr, unwrap, unwrapOrThrow } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { readOntology } from './build-graph.js';
import { stamp as stampPlan } from './stamp.js';
import { ontologyFiles } from './test-helpers/samples.js';
import { markIn, type Mint } from './uuid-v7.js';
import { PLAN as TERM } from './vocabulary.js';

/** The types and the fields that the stamp treats in a way of their own. */
const WORDS = JSON.stringify({
  JobCard: `${TERM}JobCard`,
  StrategicPlan: `${TERM}StrategicPlan`,
  state: `${TERM}state`,
  agreed: { '@id': `${TERM}hasAgreement`, '@context': { at: `${TERM}at` } },
}).slice(1, -1);

const ontology = unwrap(
  readOntology({
    ...ontologyFiles,
    context: {
      path: 'context.jsonld',
      text: ontologyFiles.context.text.replace('"@context":{', `"@context":{${WORDS},`),
    },
  }),
);

/** A mint that counts, so that no two ids of a text are the same, and every run gives the same. */
const newMint = (): Mint => {
  let given = 0;
  return {
    now: Date.parse('2026-01-02T09:00:00Z'),
    digits: (count) => String((given += 1)).padStart(count, '0'),
  };
};

/** Stamp the text of one plan, or say why it cannot be. */
const stampOf = async (text: string) =>
  stampPlan({ repository: 'alpha', path: 'a.md', text }, newMint(), ontology);
const stamp = async (text: string): Promise<string> =>
  unwrapOrThrow(
    mapErr(await stampOf(text), (faults) => new Error(faults.map((one) => one.message).join())),
  );

const PLAN = `---
id: new
type: WorkPlan
title: One
criteria:
  - id: new
    text: It is so
---

# One
`;

const lineOf = (text: string, key: string): string | undefined =>
  new RegExp(`^ *${key}: (.*)$`, 'mu').exec(text)?.[1];

/** The version that an agreement to a plan of this type and in this state is given. */
const agreedAs = async (type: string, state: string, plan = PLAN): Promise<string | undefined> => {
  const text = await stamp(
    plan
      .replace('type: WorkPlan', `type: ${type}\nstate: ${state}`)
      .replace(
        '\n---\n',
        '\nagreed:\n  - id: new\n    at: 2026-01-01T09:00:00Z\n    version: new\n---\n',
      ),
  );
  return text.split('version: ').at(-1)?.slice(0, 36);
};

describe('a stamp', () => {
  it('puts an id in the place of each new one, and adds the version', async () => {
    const stamped = await stamp(PLAN);

    expect(stamped).not.toContain('new');
    expect(stamped.split('\n').slice(1, 4)).toStrictEqual([
      expect.stringMatching(/^id: [0-9a-f-]{36}$/u),
      expect.stringMatching(/^version: [0-9a-f-]{36}$/u),
      'type: WorkPlan',
    ]);
  });

  it('leaves a text alone that has its version, and gives a changed text another', async () => {
    const stamped = await stamp(PLAN);
    const changed = await stamp(stamped.replace('It is so', 'It is not so'));

    expect(await stamp(stamped)).toBe(stamped);
    expect(lineOf(changed, 'version')).not.toBe(lineOf(stamped, 'version'));
    expect(lineOf(changed, 'id')).toBe(lineOf(stamped, 'id'));
  });

  it('fills an empty version', async () => {
    expect(await stamp(PLAN.replace('type:', 'version:\ntype:'))).toMatch(
      /^version: [0-9a-f-]{36}$/mu,
    );
  });

  it('gives a job card an id from its text, and another only where more than its state has changed', async () => {
    const card = await stamp(PLAN.replace('WorkPlan', 'JobCard\nstate: open'));
    const done = await stamp(card.replace('state: open', 'state: done'));
    const changed = await stamp(card.replace('It is so', 'It is not so'));

    expect(lineOf(done, 'id')).toBe(lineOf(card, 'id'));
    expect(lineOf(done, 'version')).not.toBe(lineOf(card, 'version'));
    expect(lineOf(changed, 'id')).not.toBe(lineOf(card, 'id'));
    expect(lineOf(changed, 'version')).not.toBe(lineOf(card, 'version'));
    for (const text of [card, done, changed]) {
      expect(await stamp(text)).toBe(text);
    }
  });

  it('writes what is agreed where the author asks, and changes no agreement that is there', async () => {
    const agreed = 'agreed:\n  id: new\n  version: new\n  at: 2026-01-01T09:00:00Z\n';
    const text = await stamp(PLAN.replace('criteria:', `${agreed}criteria:`));
    const [, yes] = /agreed:\n.*\n( {2}version: .*)\n/u.exec(text) ?? [];

    expect(yes).toMatch(/^ {2}version: [0-9a-f-]{36}$/u);
    expect(await stamp(text.replace('It is so', 'It is not so'))).toContain(`${yes ?? 'none'}\n`);
  });

  it('gives a plan that is agreed to another version, which the next stamp leaves alone', async () => {
    const agreed =
      'agreed:\n  id: 01900000-0000-7000-8000-000000000009\n  version: new\n  at: 2026-01-01T09:00:00Z\n';
    const before = await stamp(PLAN);
    const text = await stamp(before.replace('criteria:', `${agreed}criteria:`));

    expect(lineOf(text, 'version')).not.toBe(lineOf(before, 'version'));
    expect(await stamp(text)).toBe(text);
  });

  it.each([
    ['no front matter', '# One\n', 'no-front-matter'],
    ['front matter that is never closed', '---\nid: new\n', 'bad-front-matter'],
    ['YAML that cannot be read', PLAN.replace('title: One', 'title: "One'), 'bad-front-matter'],
    ['a field that there is not', PLAN.replace('title:', 'colour:'), 'unknown-key'],
    ['no id', PLAN.replace('id: new\n', ''), 'bad-id'],
    ['a version of several values', PLAN.replace('type:', 'version:\n  - new\ntype:'), 'bad-value'],
  ])('says why a text with %s is not stamped', async (_, text, name) => {
    const stamped = await stampOf(text);

    expect(stamped.ok ? stamped.value : stamped.error).toContainEqual(
      expect.objectContaining({ name, repository: 'alpha', path: 'a.md' }),
    );
  });

  it('stamps a plan that links to one that is not read with it', async () => {
    const text = PLAN.replace('title:', 'serves: 01900000-0000-7000-8000-000000000009\ntitle:');

    expect(await stamp(text)).toMatch(/^version: [0-9a-f-]{36}$/mu);
  });

  it('leaves the state out of an agreement, at every level', async () => {
    expect(await agreedAs('StrategicPlan', 'active')).toBe(
      await agreedAs('StrategicPlan', 'sketch'),
    );
    expect(await agreedAs('DeliveryPlan', 'live')).toBe(await agreedAs('DeliveryPlan', 'written'));
  });

  it('makes an agreement to a plan one to all that it says, though it is only named', async () => {
    const more = PLAN.replace('It is so', 'It is not so');
    const other = PLAN.replaceAll('One', 'Two');

    expect(await agreedAs('DeliveryPlan', 'named', more)).not.toBe(
      await agreedAs('DeliveryPlan', 'named'),
    );
    expect(await agreedAs('DeliveryPlan', 'named', other)).not.toBe(
      await agreedAs('DeliveryPlan', 'named'),
    );
    expect(await agreedAs('DeliveryPlan', 'live', more)).not.toBe(
      await agreedAs('DeliveryPlan', 'live'),
    );
  });

  it('reads a type in quotes as the same type without them', async () => {
    const card = await stamp(PLAN.replace('WorkPlan', '"JobCard"'));

    expect(await agreedAs('"DeliveryPlan"', 'live')).toBe(
      await agreedAs('"DeliveryPlan"', 'written'),
    );
    expect(markIn(lineOf(card, 'id') ?? '')).toBe(markIn(lineOf(card, 'version') ?? 'none'));
  });

  it('gives an id and a version that are asked for in quotes, or beside a comment', async () => {
    const agreed =
      'agreed: # the yes\n  - id: "new" # its own\n    at: 2026-01-01T09:00:00Z\n    version: \'new\'\n';
    const text = await stamp(
      PLAN.replace('id: new', 'id: "new"').replace('criteria:', `${agreed}criteria:`),
    );

    expect(text).not.toContain('new');
    expect(text).toMatch(/^id: "[0-9a-f-]{36}"\nversion: [0-9a-f-]{36}$/mu);
    expect(text).toMatch(
      /^ {2}- id: "[0-9a-f-]{36}" # its own\n {4}at: .*\n {4}version: '[0-9a-f-]{36}'$/mu,
    );
  });

  it('leaves alone what only looks like a field, in a text of several lines', async () => {
    const text = PLAN.replace('text: It is so', 'text: |\n      id: new\n      type: JobCard');

    expect(await stamp(text)).toContain('      id: new\n      type: JobCard\n');
  });
});
