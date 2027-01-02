/** Proves, from source and over a tree in memory, that every plan of a checkout is found, wherever it lies. */

import { describe, expect, it } from 'vitest';

import type { CommandResult } from './command-result.js';
import { runPlansCommand } from './command.js';
import type { PlanFileSystem } from './file-system.js';
import { gitOver } from './test-helpers/git.js';
import { ontologyTree } from './test-helpers/ontology-tree.js';
import { NOW, workPlanText } from './test-helpers/samples.js';
import { deliveryPlanTurtle, workPlanTurtle } from './test-helpers/turtle-samples.js';
import { treeOf, withNoDrive, withSlashes } from './test-helpers/tree.js';

type Tree = Readonly<Record<string, string>>;

const LISTS = '/alpha/.agent/plans/repositories.json';
const PLANS = '/alpha/.agent/plans/tiers';

const alpha: Tree = {
  ...ontologyTree,
  [LISTS]: JSON.stringify({ read_with: ['alpha'] }),
  [`${PLANS}/delivery-plan.ttl`]: deliveryPlanTurtle,
};

/** What a run finds beside its files. */
interface Beside {
  readonly links?: readonly string[];
  /** Files that git has and that are gone from the disk. */
  readonly gone?: Tree;
  /** Files that are on the disk and that git has not been told of. */
  readonly untracked?: readonly string[];
  /** What stands in place of the disk. */
  readonly disk?: Partial<PlanFileSystem>;
}

/** Run over `alpha` with these files in it too. */
async function run(
  more: Tree,
  { links = [], gone = {}, untracked = [], disk = {} }: Beside = {},
): Promise<CommandResult> {
  const files = { ...alpha, ...more };
  const linked = Object.fromEntries(links.map((link) => [link, '']));
  const result = await runPlansCommand({
    argv: ['--root', `alpha=${PLANS}`],
    cwd: '/repo',
    mint: { now: Date.parse(NOW), digits: (count) => '0'.repeat(count) },
    fileSystem: { ...treeOf(files, links), writeFile: async () => undefined, ...disk },
    runGit: gitOver({ tops: ['/alpha/'], files: { ...files, ...linked, ...gone }, untracked }),
  });
  return { ...result, errors: result.errors.map(withNoDrive) };
}

/** A work plan with a fault, so that the print names it where it was read. */
const faulty = workPlanTurtle({ proofKind: 'reading' });

describe('a plan', () => {
  it.each([
    ['in a folder of records', '/alpha/records/old/a.ttl', 'records/old/a.ttl'],
    ['beside the folder of plans', '/alpha/.agent/plans/a.ttl', '.agent/plans/a.ttl'],
    ['under an ending in capitals', '/alpha/docs/a.TTL', 'docs/a.TTL'],
  ])('is read %s', async (_, file, named) => {
    const { exitCode, output } = await run({ [file]: faulty });

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toContain(`(alpha/${named}) at `);
  });

  it('is read once, where it lies in the folder of plans', async () => {
    const { output } = await run({ [`${PLANS}/work-plan.ttl`]: faulty });

    expect(output).toContain('Errors (1)');
  });

  it('is read before git has been told of its file', async () => {
    const file = '/alpha/docs/a.ttl';
    const { output } = await run({ [file]: faulty }, { untracked: [file] });

    expect(output.join('\n')).toContain('(alpha/docs/a.ttl) at ');
  });

  it('may be there and be closed to the check, which names the file and judges the others', async () => {
    const files = { '/alpha/docs/a.ttl': '' };
    const readFile: PlanFileSystem['readFile'] = async (file) =>
      withSlashes(file) in files
        ? Promise.reject(Object.assign(new Error('permission denied'), { code: 'EACCES' }))
        : treeOf({ ...alpha, '/alpha/docs/b.ttl': faulty }).readFile(file);
    const { exitCode, output } = await run(
      { ...files, '/alpha/docs/b.ttl': faulty },
      { disk: { readFile } },
    );

    expect(exitCode).toBe(1);
    expect(output).toContain('Errors (at least 2)');
    expect(output.join('\n')).toMatch(/^- alpha\/docs\/a\.ttl: unreadable: .*\(EACCES\)/mu);
    expect(output.join('\n')).toContain('(alpha/docs/b.ttl) at ');
  });

  it('is read once where the disk and git spell a letter of its name in two ways', async () => {
    const onDisk = `${PLANS}/caf\u00E9.ttl`.normalize('NFD');
    const inGit = onDisk.normalize('NFC');
    const disk = treeOf({ ...alpha, [onDisk]: faulty });
    const { output } = await run(
      { [inGit]: faulty },
      { disk: { ...disk, readFile: (file) => disk.readFile(file.normalize('NFD')) } },
    );

    expect(output).toContain('Errors (1)');
    expect(output.join('\n')).toContain(`(${inGit.slice(1)}) at `);
  });

  it('that no longer is on the disk is not looked for', async () => {
    const { exitCode } = await run({}, { gone: { '/alpha/docs/a.ttl': faulty } });

    expect(exitCode).toBe(0);
  });
});

/** What is said of a page of Markdown that is refused: in the folder of plans, and elsewhere. */
const notTurtle = (file: string): string =>
  `- alpha/${file}: plan-not-turtle: A plan is Turtle, in a file whose name ends in .ttl, and this one is Markdown. ${
    `/alpha/${file}`.startsWith(`${PLANS}/`)
      ? 'Write it as a plan in Turtle, or move it out of the folder of plans.'
      : 'Write it as Turtle at the same path but for the ending, and take the Markdown file out.'
  }`;

/** Every line on a plan in Markdown. */
const onMarkdown = ({ output }: CommandResult): readonly string[] =>
  output.filter((line) => line.includes(': plan-not-turtle: '));

describe('a plan in Markdown', () => {
  const page = workPlanText();
  const wide = Array.from(page, (letter) => `${letter}\0`).join('');

  it.each<[string, string, string]>([
    ['in the folder of plans', `${PLANS}/a.md`, page],
    ['there under an ending in capitals', `${PLANS}/a.MD`, page],
    ['there in the README', `${PLANS}/README.md`, page],
    ['there with no front matter', `${PLANS}/a.md`, '# Words'],
    ['there with no front matter, deep in it', `${PLANS}/work-plans/old/a.md`, '# Words'],
    ['there in a README with words about the plans', `${PLANS}/README.md`, '# Our plans'],
    ['there in a README deep in it', `${PLANS}/work-plans/README.md`, '# Our plans'],
    ['there in a README that gives no type', `${PLANS}/README.md`, '---\ntitle: Ours\n---\n'],
    ['there with no front matter, as .markdown', `${PLANS}/a.markdown`, '# Words'],
    ['there with no front matter, as .mdx', `${PLANS}/a.MDX`, '# Words'],
    ['there with a front matter that is no good YAML', `${PLANS}/a.md`, '---\nid: [\n---\n'],
    ['there with no type', `${PLANS}/a.md`, page.replace('type: WorkPlan\n', '')],
    ['there with the type of a record', `${PLANS}/a.md`, '---\ntype: DecisionRecord\n---\n'],
    ['there in a README with another type', `${PLANS}/README.md`, '---\ntype: Note\n---\n'],
    ['beside the folder of plans', '/alpha/.agent/plans/a.md', page],
    ['elsewhere', '/alpha/docs/a.md', page],
    ['in a README elsewhere', '/alpha/docs/README.md', page],
    ['under another ending of Markdown', '/alpha/docs/a.MARKDOWN', page],
    ['with a type that is none', '/alpha/docs/a.md', page.replace('WorkPlan', 'WorkPaln')],
    ['with a field of a plan and no type', '/alpha/docs/a.md', '---\ncriteria: []\n---\n'],
    ['under the mark that some editors put first', '/alpha/docs/a.md', `\uFEFF${page}`],
    ['saved as UTF-16 with no mark of it', '/alpha/docs/a.md', wide],
  ])('is refused by one error that says what to do, %s', async (_, file, text) => {
    const result = await run({ [file]: text });

    expect(result).toMatchObject({ exitCode: 1, errors: [] });
    expect(result.output).toContain('Errors (at least 1)');
    expect(onMarkdown(result)).toStrictEqual([
      expect.stringContaining(notTurtle(file.slice('/alpha/'.length))),
    ]);
  });

  it('is named with every other, beside its own Turtle too', async () => {
    const result = await run({
      [`${PLANS}/a.ttl`]: workPlanTurtle(),
      [`${PLANS}/a.md`]: page,
      '/alpha/docs/b.md': page,
    });

    expect(onMarkdown(result)).toStrictEqual([
      expect.stringContaining(notTurtle('.agent/plans/tiers/a.md')),
      expect.stringContaining(notTurtle('docs/b.md')),
    ]);
  });

  it('hides nothing that the rules find in the others', async () => {
    const { output } = await run({ '/alpha/docs/b.md': page, [`${PLANS}/a.ttl`]: faulty });

    expect(output).toContain('Errors (at least 1)');
    expect(output).toContain('Not certain until the files above are mended (1)');
    expect(output.join('\n')).toContain('(alpha/.agent/plans/tiers/a.ttl) at ');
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
    ['a code fence that is never closed', under('# How\n\n```sh\npnpm check\n\n')],
    ['a fence in a list that is never closed', '1. Run:\n\n   ~~~\n   ---\n   type: WorkPlan\n   '],
  ])('is refused by its file, under %s', async (_, text) => {
    for (const [file, toDo] of [
      [`${PLANS}/README.md`, 'move it out of the folder of plans'],
      [`${PLANS}/a.md`, 'move it out of the folder of plans'],
      ['/alpha/docs/a.md', 'code fence'],
    ] as const) {
      const result = await run({ [file]: text });

      expect(result.exitCode).toBe(1);
      expect(onMarkdown(result)).toStrictEqual([
        expect.stringContaining(notTurtle(file.slice('/alpha/'.length))),
      ]);
      expect(onMarkdown(result).join('')).toContain(toDo);
    }
  });

  it.each<[string, string, number]>([
    ['is refused where its level is typed with an escape', String.raw`"Work\x50lan"`, 1],
    ['is none where another type is typed with an escape', String.raw`"\x4Eote"`, 0],
  ])('%s, outside the folder of plans', async (_, type, ends) => {
    const text = `# The work\n\n---\ntype: ${type}\n---\n`;
    const result = await run({ '/alpha/docs/a.md': text });

    expect(result.exitCode).toBe(ends);
    expect(onMarkdown(result)).toHaveLength(ends);
  });

  it('is refused in a README of the folder of plans under any type', async () => {
    const text = under('# The work\n\n').replace('WorkPlan', 'workplan');
    const result = await run({ [`${PLANS}/README.md`]: text });

    expect(onMarkdown(result)).toStrictEqual([
      expect.stringContaining(notTurtle('.agent/plans/tiers/README.md')),
    ]);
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
    [
      'in a code fence that the last line closes',
      '# How\n\n~~~~\n---\ntype: WorkPlan\n---\n~~~\n~~~~',
    ],
    [
      'in no front matter, under a code fence that is never closed',
      '# How\n\n```sh\nls\n\n---\n\nThe level is WorkPlan.\n\n---\n\nMore.\n',
    ],
    ['by four spaces', '# How\n\n    ---\n    type: WorkPlan\n    ---\n'],
    ['with lines across the page', '# How\n\n---\n\nThe `type` is WorkPlan.\n\n---\n\nMore.\n'],
  ])('is no fault of a page that shows one %s', async (_, text) => {
    const files = { '/alpha/.agent/plans/README.md': text, '/alpha/docs/a.md': text };
    const { exitCode, errors } = await run(files);

    expect({ exitCode, errors }).toStrictEqual({ exitCode: 0, errors: [] });
  });
});

describe('a page that does not say that it is a plan', () => {
  it.each<[string, string]>([
    ['in the folder above that of the plans', '/alpha/.agent/plans'],
    ['in the folder of old plans', '/alpha/records/non-compliant-plans'],
    ['deep in the folder of old plans', '/alpha/records/non-compliant-plans/work-plans'],
  ])('is no fault %s', async (_, folder) => {
    const result = await run({
      [`${folder}/README.md`]: '---\ntitle: Ours\n---\n\n# Ours\n',
      [`${folder}/a.md`]: '# Words',
    });

    expect(onMarkdown(result)).toStrictEqual([]);
    expect(result).toMatchObject({ exitCode: 0, errors: [] });
  });

  it.each(['non-compliant-plans', 'records/non-compliant-plans', 'archive'])(
    'is refused in a folder %s that lies in the folder of plans',
    async (folder) => {
      const result = await run({ [`${PLANS}/${folder}/a.md`]: '# Words' });

      expect(result.exitCode).toBe(1);
      expect(onMarkdown(result)).toHaveLength(1);
    },
  );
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
  ])(
    'is one error where it leads %s, beside what is found in the others',
    async (_, more, link) => {
      const files = { ...more, '/alpha/docs/b.ttl': faulty };
      const { exitCode, output } = await run(files, { links: [link] });

      expect(exitCode).toBe(1);
      expect(output).toContain('Errors (at least 2)');
      expect(output.join('\n')).toMatch(
        /^- alpha(\/docs\/(?:far|a\.md)): link: \/alpha\1 is a symbolic link/mu,
      );
      expect(output.join('\n')).toContain('(alpha/docs/b.ttl) at ');
    },
  );

  it('is told once where it lies in the folder of plans, and is not followed', async () => {
    const link = `${PLANS}/work-plan.ttl`;
    const tree = treeOf(alpha, [link]);
    const readFile: PlanFileSystem['readFile'] = async (file) =>
      withSlashes(file) === link ? new TextEncoder().encode(faulty) : tree.readFile(file);
    const { output } = await run({}, { links: [link], disk: { readFile } });

    expect(output).toContain('Errors (at least 1)');
    expect(output.join('\n')).toMatch(/^- alpha\/.*\/work-plan\.ttl: link: /mu);
  });

  it('stops the check where the list of repositories is one', async () => {
    const tree = treeOf(alpha);
    const { exitCode, errors } = await run(
      {},
      {
        disk: {
          readdir: async (folder) =>
            (await tree.readdir(folder)).map((entry) =>
              entry.name === 'repositories.json'
                ? { ...entry, isFile: false, isLink: true }
                : entry,
            ),
        },
      },
    );

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(
      /^link: \/alpha\/\.agent\/plans\/repositories\.json is a symbolic link/u,
    );
  });

  it('is an error where what it leads to cannot be read, and not taken for no folder', async () => {
    const link = '/alpha/docs/closed';
    const tree = treeOf({ ...alpha }, [link]);
    const closed = Object.assign(new Error('permission denied'), { code: 'EACCES' });
    const { exitCode, output } = await run(
      {},
      {
        links: [link],
        disk: {
          readdir: async (folder) =>
            withSlashes(folder) === link ? Promise.reject(closed) : tree.readdir(folder),
        },
      },
    );

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toMatch(
      /^- alpha\/docs\/closed: unreadable: \/alpha\/docs\/closed could not be read \(EACCES\)/mu,
    );
  });

  it('is passed over where it can hold no plan', async () => {
    const { exitCode } = await run({}, { links: ['/alpha/docs/licence'] });

    expect(exitCode).toBe(0);
  });
});
