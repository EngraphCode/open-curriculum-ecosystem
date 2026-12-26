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
    ['in a folder of records', '/alpha/records/old/a.md', 'records/old/a.md'],
    ['in the README of the folder of plans', `${PLANS}/README.md`, '.agent/plans/tiers/README.md'],
    ['in a README elsewhere', '/alpha/docs/README.md', 'docs/README.md'],
    ['beside the folder of plans', '/alpha/.agent/plans/a.md', '.agent/plans/a.md'],
    ['under another ending of Markdown', '/alpha/docs/a.MARKDOWN', 'docs/a.MARKDOWN'],
  ])('is read %s', async (_, file, named) => {
    const { exitCode, output } = await run({ [file]: faulty });

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toContain(`(alpha/${named}) at `);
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

/** A plan that has something above its front matter. */
const under = (above: string): string => `${above}${workPlanText()}`;

describe('a plan whose front matter comes late', () => {
  it.each<[string, string]>([
    ['a comment', under('<!-- ours -->\n')],
    ['a title', under('# The work\n\n')],
    ['a space', under(' ')],
    ['a front matter of its own', under('---\nowner: us\n---\n\n')],
    ['a comment that is opened and holds it', `${under('<!--\n')}-->\n`],
    ['an example in a code fence', under('```yaml\n---\ntype: Vision\n---\n```\n\n')],
  ])('is refused by its file and its line, under %s', async (_, text) => {
    for (const file of [`${PLANS}/README.md`, `${PLANS}/a.md`, '/alpha/docs/a.md']) {
      const { exitCode, errors } = await run({ [file]: text });

      expect(exitCode).toBe(2);
      expect(errors.join('\n')).toMatch(
        /^late-front-matter: alpha: .*(?:README|a)\.md \(line \d+, "WorkPlan"\).*first line.*code fence/u,
      );
    }
  });

  it('is refused in a README of the folder of plans under any type', async () => {
    const text = under('# The work\n\n').replace('WorkPlan', 'workplan');
    const { errors } = await run({ [`${PLANS}/README.md`]: text });

    expect(errors.join('\n')).toMatch(/^late-front-matter: .*README\.md \(line 3, "workplan"\)/u);
  });

  it('is found where the file is saved as UTF-16 with no mark of it', async () => {
    const wide = Array.from(workPlanText(), (letter) => `${letter}\0`).join('');
    const { exitCode, output } = await run({ '/alpha/docs/a.md': wide });

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toContain('docs/a.md: no-front-matter: ');
  });

  it.each<[string, string]>([
    ['in a code fence', `# How\n\n\`\`\`yaml\n${workPlanText()}\n\`\`\`\n`],
    [
      'in a code fence of a list',
      '1. Write:\n\n   ~~~\n   ---\n   type: WorkPlan\n   ---\n   ~~~\n',
    ],
    [
      'in a code fence under a line across the page',
      '# How\n\n---\n\n```yaml\nid: one\ntype: WorkPlan\n```\n',
    ],
    ['by four spaces', '# How\n\n    ---\n    type: WorkPlan\n    ---\n'],
    ['with lines across the page', '# How\n\n---\n\nThe `type` is WorkPlan.\n\n---\n\nMore.\n'],
  ])('is no fault of a page that shows one %s', async (_, text) => {
    const files = { [`${PLANS}/README.md`]: text, '/alpha/docs/a.md': text };
    const { exitCode, errors } = await run(files);

    expect({ exitCode, errors }).toStrictEqual({ exitCode: 0, errors: [] });
  });
});

describe('a file in the folder of plans', () => {
  it.each<[string, string, string, string]>([
    ['a decision record', 'a.md', 'type: DecisionRecord', 'the type "DecisionRecord"'],
    [
      'a decision record in a README',
      'README.md',
      'type: DecisionRecord',
      'the type "DecisionRecord"',
    ],
    ['a type of another kind of page', 'README.md', 'type: Note', 'the type "Note"'],
    ['a level in other capitals', 'a.md', 'type: workplan', 'the type "workplan"'],
    ['a level and another type', 'a.md', 'type: [WorkPlan, Note]', 'the type "WorkPlan", "Note"'],
    ['a type that is a number', 'a.md', 'type: 3', 'the type "3"'],
    ['no type', 'a.md', 'colour: red', 'no type'],
  ])(
    'is refused with %s, before any rule, by the words that it may have',
    async (_, name, line, said) => {
      const { exitCode, output, errors } = await run({
        [`${PLANS}/${name}`]: workPlanText().replace('type: WorkPlan', line),
      });

      expect({ exitCode, output }).toStrictEqual({ exitCode: 2, output: [] });
      expect(errors.join('\n')).toContain(`${name} (`);
      expect(errors.join('\n')).toContain(`with ${said})`);
      expect(errors.join('\n')).toMatch(/^no-known-type: alpha: .*: DeliveryPlan, WorkPlan\./u);
    },
  );

  it('is left to be read where its front matter is no good YAML, since that is its fault', async () => {
    const { output } = await run({ [`${PLANS}/a.md`]: '---\nid: [\n---\n' });

    expect(output.join('\n')).toContain('a.md: bad-front-matter: ');
  });

  it('may be a README with a front matter that gives no type', async () => {
    const { exitCode } = await run({ [`${PLANS}/README.md`]: '---\ntitle: Ours\n---\n\n# Ours\n' });

    expect(exitCode).toBe(0);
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
