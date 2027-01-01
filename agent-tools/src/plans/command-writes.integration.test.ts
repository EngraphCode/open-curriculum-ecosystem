/** Proves, from source, what the plans command writes, over a tree in memory. */

import { err } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import type { PlanFileSystem } from './file-system.js';
import { ONTOLOGY, ontologyTree } from './test-helpers/ontology-tree.js';
import {
  lists,
  noPlansBefore,
  plans,
  runPlans,
  runWith,
  type Tree,
} from './test-helpers/run-plans.js';
import { PLAN_PREFIXES } from './test-helpers/turtle-samples.js';
import { treeOf, withSlashes } from './test-helpers/tree.js';
import { PLAN } from './vocabulary.js';

const IN = `/repo/${ONTOLOGY}`;

/** What the command says of the version that it writes into this ontology. */
const versionIn = async (files: Tree): Promise<string> =>
  (await runPlans(files, '--stamp-ontology')).output.join();

/** The ontology, in which a version is an address, as in the real one. */
const withVersions: Tree = {
  ...ontologyTree,
  [`${IN}/context.jsonld`]: (ontologyTree[`${IN}/context.jsonld`] ?? '').replace(
    `"version":"${PLAN}hasVersion"`,
    `"version":{"@id":"${PLAN}hasVersion","@type":"@id"}`,
  ),
};

/** A plan that has no version yet. Its id ends in this digit. */
const newPlan = (end: number, more = ''): string => `${PLAN_PREFIXES}
:01900000-0000-7000-8000-00000000000${String(end)} a p:WorkPlan ;
  p:title "Caf\u00E9"${more} .
`;

describe('what the command writes', () => {
  it('puts a version into a new plan, and leaves one alone that has its version', async () => {
    const first = await runPlans(
      { ...withVersions, '/plans/a.ttl': newPlan(1) },
      '--stamp',
      '--root',
      'alpha=/plans',
    );
    const second = await runPlans(
      { ...withVersions, ...first.written },
      '--stamp',
      '--root',
      'alpha=/plans',
    );

    expect(first.output).toStrictEqual([
      'alpha: read with alpha, beta',
      'Stamped 1 of 1 plans',
      '- alpha/plans/a.ttl',
    ]);
    expect(first.written['/plans/a.ttl']).toMatch(/hasVersion>? [^ ]*[0-9a-f-]{36}/u);
    expect(second).toMatchObject({
      output: ['alpha: read with alpha, beta', 'Stamped 0 of 1 plans'],
      written: {},
    });
  });

  it('names each plan that it cannot stamp, with the cause and the line, and ends with 1', async () => {
    const files = {
      ...ontologyTree,
      '/plans/a.ttl': newPlan(1),
      '/plans/b.ttl': 'a b',
      '/plans/c.ttl': newPlan(3, ' ; p:colour "red"'),
    };

    const { exitCode, output, written } = await runPlans(
      files,
      '--stamp',
      '--root',
      'alpha=/plans',
    );

    expect({ exitCode, written: Object.keys(written) }).toStrictEqual({
      exitCode: 1,
      written: ['/plans/a.ttl'],
    });
    expect(output).toStrictEqual([
      'alpha: read with alpha, beta',
      'Stamped 1 of 3 plans',
      '- alpha/plans/a.ttl',
      '',
      'Not stamped (2)',
      expect.stringMatching(/^- alpha\/plans\/b\.ttl: bad-turtle: .*line 1/iu),
      '- alpha/plans/c.ttl: unknown-key: colour is not a field here.',
    ]);
  });

  it('goes on past a plan that cannot be written, and names what was written and what was not', async () => {
    const files = {
      ...ontologyTree,
      '/plans/a.ttl': newPlan(1),
      '/plans/b.ttl': newPlan(2),
      '/plans/c.ttl': newPlan(3),
    };
    const argv = ['--stamp', '--root', 'alpha=/plans'];

    const { written, ...ended } = await runWith(
      treeOf({ ...lists, ...files }),
      noPlansBefore(files),
      argv,
      ['/plans/b.ttl'],
    );

    expect(Object.keys(written)).toStrictEqual(['/plans/a.ttl', '/plans/c.ttl']);
    expect(ended).toStrictEqual({
      exitCode: 2,
      output: [
        'alpha: read with alpha, beta',
        'Stamped 2 of 3 plans',
        '- alpha/plans/a.ttl',
        '- alpha/plans/c.ttl',
        '',
        'Not stamped (1)',
        '- alpha/plans/b.ttl: unwritable: It could not be written (EACCES), and is as it was.',
      ],
      errors: [],
    });
  });

  it('is no version of the ontology where its file cannot be written', async () => {
    const file = `${IN}/version.ttl`;
    const { written, ...ended } = await runWith(
      treeOf(ontologyTree),
      noPlansBefore(ontologyTree),
      ['--stamp-ontology'],
      [file],
    );

    expect(written).toStrictEqual({});
    expect(ended).toStrictEqual({
      exitCode: 2,
      output: [],
      errors: [
        `unwritable: ${file}: It could not be written (EACCES), and is as it was.`,
        'Underneath: permission denied',
      ],
    });
  });

  it('stamps a plan that lies outside the folder of plans, and says what it passed over', async () => {
    const files = {
      ...ontologyTree,
      '/docs/a.ttl': newPlan(1),
      '/records/non-compliant-plans/b.md': '---\ntype: WorkPlan\n---\n',
      '/plans/README.md': 'Words.',
      '/.agent/plans/repositories.json': JSON.stringify({
        read_with: ['alpha'],
      }),
    };

    const { exitCode, output, written } = await runPlans(
      files,
      '--stamp',
      '--root',
      'alpha=/plans',
    );

    expect({ exitCode, written: Object.keys(written) }).toStrictEqual({
      exitCode: 0,
      written: ['/docs/a.ttl'],
    });
    expect(output).toStrictEqual([
      'alpha: read with alpha',
      'alpha: passed over, 1 in records/non-compliant-plans/',
      'Stamped 1 of 1 plans',
      '- alpha/docs/a.ttl',
    ]);
  });

  it.each<[string, string, readonly string[]]>([
    ['the check', '/plans/a.ttl', []],
    ['the stamp', '/plans/a.ttl', ['--stamp']],
    ['the stamp, elsewhere in the checkout', '/docs/a.ttl', ['--stamp']],
  ])('is nothing where a file is not UTF-8, which %s names', async (_, latin, flags) => {
    const text = newPlan(1);
    const files = { ...lists, ...ontologyTree, ...plans, [latin]: text };
    const tree = treeOf(files);
    const fileSystem: PlanFileSystem = {
      ...tree,
      readFile: async (file) =>
        withSlashes(file) === latin
          ? Uint8Array.from(text, (letter) => letter.codePointAt(0) ?? 0)
          : tree.readFile(file),
    };
    const argv = [...flags, '--root', 'alpha=/plans'];

    const { exitCode, errors, written } = await runWith(fileSystem, noPlansBefore(files), argv);

    expect({ exitCode, written }).toStrictEqual({ exitCode: 2, written: {} });
    expect(errors.join('\n')).toContain(`not-utf-8: ${latin} is not saved as UTF-8`);
  });

  it('keeps every letter of a plan that is UTF-8', async () => {
    const text = newPlan(1);
    const files = { ...ontologyTree, '/plans/a.ttl': text };
    const { written } = await runPlans(files, '--stamp', '--root', 'alpha=/plans');

    expect(written['/plans/a.ttl']).toContain('p:title "Caf\u00E9"');
  });

  it('stamps nothing where no checkout holds the folder, as nothing is checked there', async () => {
    const files = { ...ontologyTree, '/plans/a.ttl': newPlan(1) };
    const run = await runWith(treeOf(files), () => err(new Error('no checkout')), [
      '--stamp',
      '--root',
      'alpha=/plans',
    ]);

    expect(run).toMatchObject({ exitCode: 2, output: [], written: {} });
    expect(run.errors.join('\n')).toMatch(/^no-checkout: \/plans is in no checkout of git/u);
  });

  it('is nothing where a plan is Markdown, in the README of the folder of plans too', async () => {
    const page = '---\nid: new\ntype: WorkPlan\n---\n';
    const files = { ...ontologyTree, '/plans/README.md': page, '/plans/a.ttl': newPlan(1) };
    const { exitCode, errors, written } = await runPlans(
      files,
      '--stamp',
      '--root',
      'alpha=/plans',
    );

    expect({ exitCode, written }).toStrictEqual({ exitCode: 2, written: {} });
    expect(errors.join('\n')).toMatch(/^plan-not-turtle: alpha: .*plans\/README\.md/u);
  });

  it('writes the version of the ontology into its own file, the same for the same text', async () => {
    const file = `${IN}/version.ttl`;
    const first = await runPlans(ontologyTree, '--stamp-ontology');
    const second = await runPlans({ ...ontologyTree, ...first.written }, '--stamp-ontology');

    expect(first.written[file]).toMatch(/owl:versionIRI <[^>]*\/version\/[0-9a-f-]{36}>/u);
    expect(second.written).toStrictEqual(first.written);
  });

  it.each([
    'context.jsonld',
    'planning.ttl',
    'version.ttl',
    'rules/agreed.ttl',
    'rules/new/family.ttl',
    'shapes/parts/proofs.ttl',
    'queries/rules/agreed-later.rq',
  ])('writes another version once %s says something else', async (name) => {
    const file = `${IN}/${name}`;
    // A word of the version in it hides no change, on that line or another.
    const changed = { ...ontologyTree, [file]: `${ontologyTree[file] ?? ''} # owl:versionIRI` };

    expect(await versionIn(changed)).toMatch(/version\/[0-9a-f-]{36}$/u);
    expect(await versionIn(changed)).not.toBe(await versionIn(ontologyTree));
  });

  it('prints as many new ids as it is asked for', async () => {
    const { exitCode, output } = await runPlans({}, '--ids', '3');

    expect(exitCode).toBe(0);
    expect(output).toHaveLength(3);
    expect(output.every((id) => /^[0-9a-f]{8}-[0-9a-f]{4}-7/u.test(id))).toBe(true);
  });

  it('tells how it is used', async () => {
    const { exitCode, output } = await runPlans({}, '--help');

    expect(exitCode).toBe(0);
    expect(output.join('\n')).toMatch(/^Usage: /u);
  });
});
