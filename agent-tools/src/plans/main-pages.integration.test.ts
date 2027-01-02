/** Proves, from source and over a tree in memory, that a page that main has in the folder of plans is judged, whatever it says. */

import { describe, expect, it } from 'vitest';

import type { CommandResult } from './command-result.js';
import { runPlansCommand } from './command.js';
import { gitOver } from './test-helpers/git.js';
import { ontologyTree } from './test-helpers/ontology-tree.js';
import { NOW } from './test-helpers/samples.js';
import { deliveryPlanTurtle } from './test-helpers/turtle-samples.js';
import { treeOf } from './test-helpers/tree.js';

type Tree = Readonly<Record<string, string>>;

const TIERS = '.agent/plans/tiers';
const OLD_PAGES = 'records/non-compliant-plans';

/** A page that does not say that it is a plan. */
const WORDS = '# Words';

/** What main and the branch have both. It has no fault. */
const SHARED: Tree = {
  '.agent/plans/repositories.json': JSON.stringify({ read_with: ['alpha'] }),
  [`${TIERS}/delivery-plan.ttl`]: deliveryPlanTurtle,
};

/** Run over `alpha`, where main has one page and the branch has it at this place, or has it no more. */
async function run(onMain: string, today?: string): Promise<CommandResult> {
  const now: Tree = { ...SHARED, ...(today !== undefined && { [today]: WORDS }) };
  const files = {
    ...ontologyTree,
    ...Object.fromEntries(Object.entries(now).map(([file, text]) => [`/alpha/${file}`, text])),
  };
  return runPlansCommand({
    argv: ['--root', `alpha=/alpha/${TIERS}`],
    cwd: '/repo',
    mint: { now: Date.parse(NOW), digits: (count) => '0'.repeat(count) },
    fileSystem: { ...treeOf(files), writeFile: async () => undefined },
    runGit: gitOver({
      tops: ['/alpha/'],
      files,
      onMain: { ...SHARED, [onMain]: WORDS },
      moved: today !== undefined && today !== onMain ? { [onMain]: today } : {},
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
        `move it out of the folder of plans. The Turtle stands at the same path but for the ending, and the Markdown file goes. Where you move one that main has too, move it, unchanged, to \`${OLD_PAGES}/\``,
      );
    },
  );

  it.each(['README.md', 'old.md'])('is told where it was %s and is gone', async (name) => {
    const { exitCode, output } = await run(`${TIERS}/${name}`);

    expect(exitCode).toBe(1);
    expect(output).toContain('Errors (at least 1)');
    expect(output.join('\n')).toContain(`Move it, unchanged, to \`${OLD_PAGES}/\`.`);
  });

  it('is still told where it went to another folder than that of the old plans', async () => {
    const before = `${TIERS}/README.md`;
    const { exitCode, output } = await run(before, '.agent/plans/README.md');

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toContain(`- alpha/${before}: unreadable-on-main: `);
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
