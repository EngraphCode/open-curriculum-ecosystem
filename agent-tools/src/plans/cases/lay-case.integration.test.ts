/** Proves what each kind of change does to the set of plans of a case. */

import { mapErr, unwrapOrThrow } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { readOntology } from '../build-graph.js';
import { ontologyFiles as samples } from '../test-helpers/samples.js';
import { PLAN } from '../vocabulary.js';
import type { Change } from './case-form.js';
import { putIdsOfFiles } from './case-text.js';
import { layCase, type LaidCase } from './lay-case.js';

const AGREED_WORD = `"agreed":{"@id":"${PLAN}hasAgreement"}`;
const ontologyFiles = {
  ...samples,
  context: {
    path: 'context.jsonld',
    text: samples.context.text.replace('"@context":{', `"@context":{${AGREED_WORD},`),
  },
};
const A = 'alpha/a.md';
const OLD = 'alpha/old.md';
const plan = `---
id: 01900000-0000-7000-8000-00000000000a
version: none
type: WorkPlan
title: One
agreed:
  id: 01900000-0000-7000-8000-00000000000b
  version: none
---

# One
`;
const ground = {
  plans: new Map([[A, plan]]),
  ended: new Map([[OLD, plan.replaceAll('01900000', '01800000')]]),
  records: new Map([['alpha/r.md', 'A record']]),
  ontology: ontologyFiles,
  facts: { now: '2026-01-02T09:00:00Z', places: ['alpha/src/'], ids: { a: 'the-id' } },
};

const lay = async (...changes: readonly Change[]): Promise<LaidCase> =>
  unwrapOrThrow(mapErr(await layCase(ground, changes, readOntology), (why) => new Error(why)));
const textOf = ({ plans }: LaidCase, path = 'a.md'): string =>
  plans.find((one) => one.path === path)?.text ?? '';
const versionOf = ({ ontology }: LaidCase): string | undefined =>
  /versionIRI .*$/mu.exec(
    ontology.terms.find(({ path }) => path === 'version.ttl')?.text ?? '',
  )?.[0];
const TITLE: Change = { in: A, from: 'title: One', to: 'title: {a}' };
const VERSION = /^version: [0-9a-f-]{36}$/mu;
const AGREED = /^ {2}version: [0-9a-f-]{36}$/mu;

describe('a case', () => {
  it('leaves what it does not change, letter for letter', async () => {
    expect(textOf(await lay())).toBe(plan);
  });

  it('stamps what it changes, with the agreement made to the text as it now is', async () => {
    const text = textOf(await lay(TITLE));

    expect(text).toContain('title: the-id');
    expect(text).toMatch(VERSION);
    expect(text).toMatch(AGREED);
  });

  it('has nothing on main unless it says so', async () => {
    expect((await lay(TITLE)).main).toStrictEqual([]);
  });

  it('has on main what stood before, stamped as today is, and today what came after', async () => {
    const laid = await lay(TITLE, { mainHeldThis: true }, { in: A, from: '# One', to: '# Two' });

    expect(laid.main).toStrictEqual((await lay(TITLE)).plans);
    expect(textOf(laid)).toBe(textOf(await lay(TITLE, { in: A, from: '# One', to: '# Two' })));
  });

  it('keeps on main a plan that is taken away after it', async () => {
    const laid = await lay({ mainHeldThis: true }, { remove: A });

    expect(laid.main.map(({ path }) => path)).toStrictEqual(['a.md']);
    expect(laid.plans).toStrictEqual([]);
  });

  it.each<[string, Change]>([
    ['an id', { in: A, from: 'title: One', to: 'title: 01800000-0000-7000-8000-00000000000a' }],
    ['a file', { copy: OLD, to: 'alpha/b.md' }],
  ])(
    'has the work that ended before it, on main too, where it names %s of it',
    async (_, change) => {
      const laid = await lay(change);

      expect(laid.main.map(({ path }) => path)).toStrictEqual(['old.md']);
      expect(textOf(laid, 'old.md')).toBe(laid.main[0]?.text);
    },
  );

  it('gives a copy the same ids with that work and without it', async () => {
    const copied: Change = { copy: A, to: 'alpha/b.md' };
    const named: Change = { in: OLD, from: 'title: One', to: 'title: Old' };

    expect(textOf(await lay(named, copied), 'b.md')).toBe(textOf(await lay(copied), 'b.md'));
  });

  it('has none of the work that ended before it where it names none', async () => {
    expect((await lay(TITLE)).plans.map(({ path }) => path)).toStrictEqual(['a.md']);
  });

  it('keeps the version or the agreement where it is told to', async () => {
    const version = textOf(await lay(TITLE, { keep: 'version', of: A }));
    const agreement = textOf(await lay(TITLE, { keep: 'agreement', of: A }));

    expect(version).toMatch(/^version: none$/mu);
    expect(version).toMatch(AGREED);
    expect(agreement).toMatch(VERSION);
    expect(agreement).toMatch(/^ {2}version: none$/mu);
  });

  it('keeps an agreement that was made between two changes', async () => {
    const before = textOf(await lay({ agree: A }));
    const after = textOf(await lay({ agree: A }, TITLE));

    expect(AGREED.exec(after)?.[0]).toBe(AGREED.exec(before)?.[0]);
    expect(VERSION.exec(after)?.[0]).not.toBe(VERSION.exec(before)?.[0]);
  });

  it('copies a plan with other ids and its own title', async () => {
    const copy = textOf(await lay({ copy: A, to: 'alpha/b.md', title: 'Two' }), 'b.md');

    expect(copy).toMatch(/^title: Two$/mu);
    expect(copy).toMatch(/^# Two$/mu);
    expect(copy).not.toContain('01900000');
  });

  it('moves, removes and writes a file', async () => {
    const { plans, records } = await lay(
      { move: A, to: 'beta/b.md' },
      { remove: 'alpha/r.md' },
      { write: 'alpha/c.md', text: '{a}' },
    );

    expect(plans.map(({ repository, path }) => `${repository}/${path}`)).toStrictEqual([
      'beta/b.md',
      'alpha/c.md',
    ]);
    expect(plans[1]?.text).toBe('the-id');
    expect(records).toStrictEqual([]);
  });

  it('says what is there, what is read, what stands at main, and which id a file had', async () => {
    const { atMain, plans, places, repositories } = await lay(
      { place: 'alpha/new.ts' },
      { noPlace: 'alpha/src/' },
      { repository: 'beta' },
      { unread: 'alpha' },
      { standsAtMain: 'beta' },
      { before: A, id: '{a}' },
    );

    expect(await Promise.all(['alpha/new.ts', 'alpha/src/'].map(places.isThere))).toStrictEqual([
      true,
      false,
    ]);
    expect(repositories).toStrictEqual(['alpha', 'beta']);
    expect(places.repositories).toStrictEqual(['beta']);
    expect(atMain).toStrictEqual(['beta']);
    expect(plans[0]?.idBefore).toBe('the-id');
  });

  it('changes a file of the ontology, and not that of the next case', async () => {
    const change: Change = { ontology: 'planning.ttl', from: '"Intent"', to: '"Aim"' };

    expect((await lay(change)).ontology.terms[0]?.text).toContain('"Aim"');
    expect((await lay()).ontology).toBe(ontologyFiles);
  });

  it('gives a changed ontology the version of its text only where it is told to', async () => {
    const change: Change = { ontology: 'planning.ttl', from: '"Intent"', to: '"Aim"' };
    const stamped = await lay(change, { stampOntology: true });

    expect(versionOf(await lay(change))).toBe(versionOf(await lay()));
    expect(versionOf(stamped)).not.toBe(versionOf(await lay()));
    expect(stamped.ontology.terms[0]?.text).toContain('"Aim"');
  });

  it.each<[string, Change]>([
    ['is no file of the set', { in: 'alpha/z.md', from: 'a', to: 'b' }],
    ['is no plan of the set', { copy: 'alpha/z.md', to: 'alpha/b.md' }],
    ['is no file of the set', { move: 'alpha/z.md', to: 'alpha/b.md' }],
    ['is no file of the set', { remove: 'alpha/z.md' }],
    ['0 times', { in: A, from: 'nowhere', to: 'b' }],
    ['2 times', { ontology: 'planning.ttl', from: 'rdfs:subPropertyOf', to: 'b' }],
    ['is no file of it', { ontology: 'odd.ttl', from: 'a', to: 'b' }],
  ])('cannot be laid where what it changes %s', async (said, change) => {
    const laid = await layCase(ground, [change], readOntology);

    expect(!laid.ok && laid.error).toContain(said);
  });
});

describe('the id of a file, as a case names it', () => {
  const said = `at {id of ${A}}`;

  it('is that of the plan that the file held on main, where the plan is gone today', async () => {
    const { plans, main } = await lay({ mainHeldThis: true }, { remove: A });

    expect(putIdsOfFiles(said, [...plans, ...main])).toBe(
      'at 01900000-0000-7000-8000-00000000000a',
    );
  });

  it('stays as it is typed where no plan has the file, so that the case fails by its name', () => {
    expect(putIdsOfFiles(said, [])).toBe(said);
  });
});
