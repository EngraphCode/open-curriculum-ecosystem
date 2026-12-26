/** Proves, from source and over a tree in memory, that every plan of a checkout is found, wherever it lies. */

import { describe, expect, it } from 'vitest';

import type { CommandResult } from './command-result.js';
import { runPlansCommand } from './command.js';
import { gitOver } from './test-helpers/git.js';
import { ontologyTree } from './test-helpers/ontology-tree.js';
import { deliveryPlanText, NOW, workPlanText } from './test-helpers/samples.js';
import { treeOf, withSlashes } from './test-helpers/tree.js';

type Tree = Readonly<Record<string, string>>;

const LISTS = '/alpha/.agent/plans/repositories.json';
const PLANS = '/alpha/.agent/plans/tiers';

const alpha: Tree = {
  ...ontologyTree,
  [LISTS]: JSON.stringify({ read_with: ['alpha'], left_to_another_check: [], not_real: [] }),
  [`${PLANS}/delivery-plan.md`]: deliveryPlanText,
};

/** Run over `alpha` with these files in it too, these links, and these files gone from the disk alone. */
async function run(
  more: Tree,
  { links = [], gone = {} }: { links?: readonly string[]; gone?: Tree } = {},
): Promise<CommandResult> {
  const files = { ...alpha, ...more };
  const linked = Object.fromEntries(links.map((link) => [link, '']));
  const result = await runPlansCommand({
    argv: ['--root', `alpha=${PLANS}`],
    cwd: '/repo',
    mint: { now: Date.parse(NOW), digits: (count) => '0'.repeat(count) },
    fileSystem: { ...treeOf(files, links), writeFile: async () => undefined },
    runGit: gitOver({ tops: ['/alpha/'], files: { ...files, ...linked, ...gone } }),
  });
  return { ...result, errors: result.errors.map(withSlashes) };
}

/** A work plan with a fault, so that the print names it where it was read. */
const faulty = workPlanText({ proofKind: 'reading' });

describe('a plan', () => {
  it.each([
    ['in a folder of records', '/alpha/records/old/a.md', '../../../records/old/a.md'],
    ['in the README of the folder of plans', `${PLANS}/README.md`, 'README.md'],
    ['in a README elsewhere', '/alpha/docs/README.md', '../../../docs/README.md'],
    ['beside the folder of plans', '/alpha/.agent/plans/a.md', '../a.md'],
    ['under another ending of Markdown', '/alpha/docs/a.MARKDOWN', '../../../docs/a.MARKDOWN'],
  ])('is read %s', async (_, file, named) => {
    const { exitCode, output } = await run({ [file]: faulty });

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toContain(`- alpha/${named} at `);
  });

  it('is read once, where it lies in the folder of plans', async () => {
    const { output } = await run({ [`${PLANS}/work-plan.md`]: faulty });

    expect(output).toContain('Errors (1)');
  });

  it('that no longer is on the disk is not looked for', async () => {
    const { exitCode } = await run({}, { gone: { '/alpha/docs/a.md': faulty } });

    expect(exitCode).toBe(0);
  });

  it('is refused under a type that is none, by a field that only a plan has', async () => {
    const { exitCode, output, errors } = await run({
      '/alpha/docs/a.md': faulty.replace('WorkPlan', 'WorkPaln'),
      '/alpha/docs/b.md': '---\ncriteria: []\n---\n',
    });

    expect({ exitCode, output }).toStrictEqual({ exitCode: 2, output: [] });
    expect(errors.join('\n')).toMatch(
      /^no-known-type: alpha: .*docs\/a\.md \(`criteria`, with the type "WorkPaln"\); docs\/b\.md \(`criteria`, with no type\).*DeliveryPlan, WorkPlan.*another name.*`not_real`/u,
    );
  });
});

describe('a page that is no plan', () => {
  it.each([
    ['fields that other pages have too', '---\ntype: Note\ntitle: Seeds\nserves: gardeners\n---\n'],
    ['the field of a plan inside another field', '---\nform:\n  criteria: []\n---\n'],
    ['the field of a plan in its text', '# Seeds\n\n---\ncriteria: []\n---\n'],
    ['a line of its own first', '---\n\nSeeds: many\n'],
    ['no good YAML', '---\ntitle: [\n---\n'],
    ['a record that plans link to', '---\ntype: ThingInUse\ncriteria: []\n---\n'],
  ])('is passed over with %s', async (_, text) => {
    const { exitCode } = await run({ '/alpha/docs/page.md': text });

    expect(exitCode).toBe(0);
  });
});

describe('a symbolic link in a checkout', () => {
  it.each([
    ['to a folder', { '/alpha/docs/far/a.txt': '' }, '/alpha/docs/far'],
    ['to a Markdown file', {}, '/alpha/docs/a.md'],
  ])('is refused where it leads %s', async (_, more, link) => {
    const { exitCode, errors } = await run(more, { links: [link] });

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(/^link: .*\/docs\/(?:far|a\.md) is a symbolic link/u);
  });

  it('is passed over where it can hold no plan', async () => {
    const { exitCode } = await run({}, { links: ['/alpha/docs/licence'] });

    expect(exitCode).toBe(0);
  });
});
