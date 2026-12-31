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
import { treeOf, withSlashes } from './test-helpers/tree.js';

const IN = `/repo/${ONTOLOGY}`;

/** What the command says of the version that it writes into this ontology. */
const versionIn = async (files: Tree): Promise<string> =>
  (await runPlans(files, '--stamp-ontology')).output.join();

describe('what the command writes', () => {
  it('puts ids and a version into a new plan, and leaves one alone that has its version', async () => {
    const first = await runPlans(
      { ...ontologyTree, '/plans/a.md': '---\nid: new\ntype: WorkPlan\n---\n' },
      '--stamp',
      '--root',
      'alpha=/plans',
    );
    const second = await runPlans(
      { ...ontologyTree, ...first.written },
      '--stamp',
      '--root',
      'alpha=/plans',
    );

    expect(first.output).toStrictEqual([
      'alpha: read with alpha, beta',
      'Stamped 1 of 1 plans',
      '- alpha/plans/a.md',
    ]);
    expect(first.written['/plans/a.md']).toMatch(
      /^---\nid: [0-9a-f-]{36}\nversion: [0-9a-f-]{36}\n/u,
    );
    expect(second).toMatchObject({
      output: ['alpha: read with alpha, beta', 'Stamped 0 of 1 plans'],
      written: {},
    });
  });

  it('names each plan that it cannot stamp, with the cause and the line, and ends with 1', async () => {
    const files = {
      ...ontologyTree,
      '/plans/a.md': '---\nid: new\ntype: WorkPlan\n---\n',
      '/plans/b.md': '---\nid: new\ntitle: "One\n---\n',
      '/plans/c.md': '---\nid: new\ntype: WorkPlan\ncolour: red\n---\n',
    };

    const { exitCode, output, written } = await runPlans(
      files,
      '--stamp',
      '--root',
      'alpha=/plans',
    );

    expect({ exitCode, written: Object.keys(written) }).toStrictEqual({
      exitCode: 1,
      written: ['/plans/a.md'],
    });
    expect(output).toStrictEqual([
      'alpha: read with alpha, beta',
      'Stamped 1 of 3 plans',
      '- alpha/plans/a.md',
      '',
      'Not stamped (2)',
      expect.stringMatching(/^- alpha\/plans\/b\.md: bad-front-matter: .*line 3/iu),
      '- alpha/plans/c.md: unknown-key: Line 4: colour is not a field here.',
    ]);
  });

  it('goes on past a plan that cannot be written, and names what was written and what was not', async () => {
    const plan = '---\nid: new\ntype: WorkPlan\n---\n';
    const files = {
      ...ontologyTree,
      '/plans/a.md': plan,
      '/plans/b.md': plan,
      '/plans/c.md': plan,
    };
    const argv = ['--stamp', '--root', 'alpha=/plans'];

    const { written, ...ended } = await runWith(
      treeOf({ ...lists, ...files }),
      noPlansBefore(files),
      argv,
      ['/plans/b.md'],
    );

    expect(Object.keys(written)).toStrictEqual(['/plans/a.md', '/plans/c.md']);
    expect(ended).toStrictEqual({
      exitCode: 2,
      output: [
        'alpha: read with alpha, beta',
        'Stamped 2 of 3 plans',
        '- alpha/plans/a.md',
        '- alpha/plans/c.md',
        '',
        'Not stamped (1)',
        '- alpha/plans/b.md: unwritable: It could not be written (EACCES), and is as it was.',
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
    const plan = '---\nid: new\ntype: WorkPlan\n---\n';
    const files = {
      ...ontologyTree,
      '/docs/a.md': plan,
      '/old/b.md': plan,
      '/plans/README.md': 'Words.',
      '/.agent/plans/repositories.json': JSON.stringify({
        read_with: ['alpha'],
        left_to_another_check: [],
        not_real: [{ folder: 'old/', reason: 'They are examples.' }],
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
      written: ['/docs/a.md'],
    });
    expect(output).toStrictEqual([
      'alpha: read with alpha',
      'alpha: not real, and passed over, 1 in old/: They are examples.',
      'Stamped 1 of 1 plans',
      '- alpha/docs/a.md',
    ]);
  });

  it.each<[string, string, readonly string[]]>([
    ['the check', '/plans/a.md', []],
    ['the stamp', '/plans/a.md', ['--stamp']],
    ['the stamp, elsewhere in the checkout', '/docs/a.md', ['--stamp']],
  ])('is nothing where a file is not UTF-8, which %s names', async (_, latin, flags) => {
    const text = '---\nid: new\ntype: WorkPlan\ntitle: Caf\u00E9\n---\n';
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
    const text = '---\nid: new\ntype: WorkPlan\ntitle: Caf\u00E9\n---\n';
    const files = { ...ontologyTree, '/plans/a.md': text };
    const { written } = await runPlans(files, '--stamp', '--root', 'alpha=/plans');

    expect(written['/plans/a.md']).toContain('title: Caf\u00E9\n');
  });

  it('stamps nothing where no checkout holds the folder, as nothing is checked there', async () => {
    const files = { ...ontologyTree, '/plans/a.md': '---\nid: new\ntype: WorkPlan\n---\n' };
    const run = await runWith(treeOf(files), () => err(new Error('no checkout')), [
      '--stamp',
      '--root',
      'alpha=/plans',
    ]);

    expect(run).toMatchObject({ exitCode: 2, output: [], written: {} });
    expect(run.errors.join('\n')).toMatch(/^no-checkout: \/plans is in no checkout of git/u);
  });

  it('stamps a plan in the README of the folder of plans, as the check asks', async () => {
    const files = { ...ontologyTree, '/plans/README.md': '---\nid: new\ntype: WorkPlan\n---\n' };
    const { output, written } = await runPlans(files, '--stamp', '--root', 'alpha=/plans');

    expect(output).toContain('Stamped 1 of 1 plans');
    expect(Object.keys(written)).toStrictEqual(['/plans/README.md']);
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
