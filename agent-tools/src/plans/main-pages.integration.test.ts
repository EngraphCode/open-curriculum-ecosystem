/** Proves, from source and over a tree in memory, that a page that main has in the folder of plans is judged, whatever it says. */

import { describe, expect, it } from 'vitest';

import type { CommandResult } from './command-result.js';
import { runPlansCommand } from './command.js';
import { gitOver } from './test-helpers/git.js';
import { ontologyTree } from './test-helpers/ontology-tree.js';
import { DELIVERY_PLAN, NOW } from './test-helpers/samples.js';
import { deliveryPlanTurtle } from './test-helpers/turtle-samples.js';
import { treeOf } from './test-helpers/tree.js';

type Tree = Readonly<Record<string, string>>;

const TIERS = '.agent/plans/tiers';
const OLD_PAGES = 'records/non-compliant-plans';

/** A page that does not say that it is a plan. */
const WORDS = '# Words';

/** Another plan than the one that main and the branch have both. */
const ANOTHER_PLAN = deliveryPlanTurtle.replaceAll(
  DELIVERY_PLAN,
  '01900000-0000-7000-8000-0000000000aa',
);

/** What main and the branch have both. It has no fault. */
const SHARED: Tree = {
  '.agent/plans/repositories.json': JSON.stringify({ read_with: ['alpha'] }),
  [`${TIERS}/delivery-plan.ttl`]: deliveryPlanTurtle,
};

/**
 * Run over `alpha`, where main has one page with the text `then`, and the branch has this text at this place, or has
 * the page no more. Git calls the page moved where the text is the same.
 */
async function run(
  onMain: string,
  today?: string,
  text = WORDS,
  then = WORDS,
): Promise<CommandResult> {
  const now: Tree = { ...SHARED, ...(today !== undefined && { [today]: text }) };
  const files = {
    ...ontologyTree,
    ...Object.fromEntries(Object.entries(now).map(([file, held]) => [`/alpha/${file}`, held])),
  };
  return runPlansCommand({
    argv: ['--root', `alpha=/alpha/${TIERS}`],
    cwd: '/repo',
    mint: { now: Date.parse(NOW), digits: (count) => '0'.repeat(count) },
    fileSystem: { ...treeOf(files), writeFile: async () => undefined },
    runGit: gitOver({
      tops: ['/alpha/'],
      files,
      onMain: { ...SHARED, [onMain]: then },
      moved: today !== undefined && today !== onMain && text === then ? { [onMain]: today } : {},
    }),
  });
}

describe('a page that main has in the folder of plans, and that does not say that it is a plan', () => {
  it.each(['README.md', 'old.md', 'work-plans/old/a.md', 'a.markdown'])(
    'is refused by one error where the branch still has it, as %s',
    async (name) => {
      const file = `${TIERS}/${name}`;
      const { exitCode, output } = await run(file, file);

      expect(exitCode).toBe(1);
      expect(output).toContain('Errors (at least 1)');
      expect(output.join('\n')).toContain(`- alpha/${file}: plan-not-turtle: `);
      expect(output.join('\n')).toContain(
        `move it out of the folder of plans. The Turtle stands at the same path but for the ending, and the Markdown file goes. Where you move one that main has too, move it, with the text that main has, to \`${OLD_PAGES}/\`, leave no other new copy of it, and stage it: the plans of main are compared.`,
      );
    },
  );

  it.each(['README.md', 'old.md'])('is told where it was %s and is gone', async (name) => {
    const { exitCode, output } = await run(`${TIERS}/${name}`);

    expect(exitCode).toBe(1);
    expect(output).toContain('Errors (at least 1)');
    expect(output.join('\n')).toContain(
      `Move it, with the text that main has, to \`${OLD_PAGES}/\`, leave no other new copy of it, and stage it.`,
    );
  });

  it.each([
    ['went to another folder than that of the old plans', '.agent/plans/old.md', WORDS],
    ['was written anew as Turtle', `${TIERS}/old.ttl`, ANOTHER_PLAN],
  ])('is still told, with what to do, where it %s', async (_, now, text) => {
    const before = `${TIERS}/old.md`;
    const { exitCode, output } = await run(before, now, text);

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toContain(
      `- alpha/${before}: unreadable-on-main: Main, where this checkout left it, has this file so that it cannot be read, so nobody can compare it with what it was. Move it, with the text that main has, to \`${OLD_PAGES}/\`, leave no other new copy of it, and stage it. If main`,
    );
  });

  it('is told no more where it went to the folder of the old plans', async () => {
    const { exitCode, errors } = await run(`${TIERS}/README.md`, `${OLD_PAGES}/README.md`);

    expect({ exitCode, errors }).toStrictEqual({ exitCode: 0, errors: [] });
  });
});

describe('a page that main has elsewhere, and that does not say that it is a plan', () => {
  it.each([`${OLD_PAGES}/README.md`, '.agent/plans/README.md', 'docs/a.md'])(
    'is no fault, as %s',
    async (file) => {
      const { exitCode, errors } = await run(file, file);

      expect({ exitCode, errors }).toStrictEqual({ exitCode: 0, errors: [] });
    },
  );
});

describe('a page that main has elsewhere as a plan that cannot be read', () => {
  it('is told where to go, where it was mended in its place', async () => {
    const file = 'docs/a.md';
    const { exitCode, output } = await run(file, file, WORDS, '---\ntype: WorkPlan\n');

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toContain(
      `- alpha/${file}: unreadable-on-main: Main, where this checkout left it, has this file so that it cannot be read, so nobody can compare it with what it was. Move it, with the text that main has, to \`${OLD_PAGES}/\`, leave no other new copy of it, and stage it. If main`,
    );
  });
});
