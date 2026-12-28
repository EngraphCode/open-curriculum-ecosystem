/** Proves, from source, what the plans command prints with `--up` and how it ends, over a tree in memory. */

import { describe, expect, it } from 'vitest';

import type { CommandResult } from './command-result.js';
import { runPlansCommand } from './command.js';
import { gitOver } from './test-helpers/git.js';
import { ONTOLOGY } from './test-helpers/ontology-tree.js';
import { deliveryPlanText, NOW, shapesFile, workPlanText } from './test-helpers/samples.js';
import { PRINTED_WAY, sixLevels, sixLevelsOntology } from './test-helpers/six-levels.js';
import { treeOf } from './test-helpers/tree.js';

type Tree = Readonly<Record<string, string>>;

const IN = `/repo/${ONTOLOGY}`;

const files = {
  ...sixLevelsOntology,
  ...sixLevels,
  '/.agent/plans/repositories.json': JSON.stringify({
    read_with: ['alpha'],
    left_to_another_check: [],
    not_real: [],
  }),
};

/** A delivery plan, and a work plan under it that breaks a rule. Neither is on the way. */
const besideWithError = {
  '/plans/delivery-plan.md': deliveryPlanText,
  '/plans/work-plan.md': workPlanText({ proofKind: 'reading' }),
};

const up = async (tree: Tree, plan: string): Promise<CommandResult> =>
  runPlansCommand({
    argv: ['--root', 'alpha=/plans', '--up', plan],
    cwd: '/repo',
    mint: { now: Date.parse(NOW), digits: (count) => '0'.repeat(count) },
    runGit: gitOver({ tops: ['/', '/repo/'], files: tree }),
    fileSystem: {
      ...treeOf(tree),
      writeFile: async () => {
        throw new Error('a print writes nothing');
      },
    },
  });

describe('the way up from a plan to the vision', () => {
  /** A rule that refuses an initiative which leads up to nothing. */
  const leadsUp = shapesFile(
    'links.ttl',
    `rule:leads-up a sh:PropertyShape ; sh:targetClass plan:Initiative ;
      sh:path plan:serves ; sh:minCount 1 ; sh:message "it leads up to nothing" .`,
  );

  it('gives each of the five under the plan that says it, and tells the older form and what nobody has said', async () => {
    const { exitCode, output } = await up(files, 'plans/card.md');

    expect(output.join('\n').split('\n')).toStrictEqual(PRINTED_WAY);
    expect(exitCode).toBe(0);
  });

  it('stands after the errors where a plan breaks a rule and the way is whole', async () => {
    const withError = { ...files, ...besideWithError };

    const { exitCode, output } = await up(withError, 'plans/card.md');

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toMatch(/^Errors \(1\)\n- .*proof-kind: .*\n\n/u);
    expect(output.join('\n').endsWith(`\n\n${PRINTED_WAY.join('\n')}`)).toBe(true);
  });

  it('is not printed where it is broken above the plan, and one line says why', async () => {
    const broken = {
      ...files,
      [`${IN}/shapes/links.ttl`]: leadsUp.text,
      '/plans/initiative.md': sixLevels['/plans/initiative.md'].replace(/^serves: .*\n/mu, ''),
    };

    const { exitCode, output } = await up(broken, 'plans/card.md');

    expect(exitCode).toBe(1);
    expect(output).toStrictEqual([
      'Errors (1)',
      '- Borrow first (alpha/plans/initiative.md): leads-up: it leads up to nothing [serves]',
      '',
      'No way up is printed: the links up from The names (alpha/plans/card.md) end before a vision.',
    ]);
  });

  it('is not printed where a file cannot be read, and one line says why', async () => {
    const { exitCode, output } = await up({ ...files, '/plans/bad.md': 'none' }, 'plans/card.md');

    expect(exitCode).toBe(1);
    expect(output.at(-1)).toBe(
      'No way up is printed: no plan is known while a file cannot be read.',
    );
  });

  it('gives as the size of a delivery plan the jobs that can be counted', async () => {
    const { output } = await up(files, 'plans/delivery.md');

    expect(output[1]).toBe('  Size: jobs with a page that have not ended: 3');
  });

  it('names the part that an entry under `Who gains` lacks', async () => {
    const card = sixLevels['/plans/card.md'].replace(/^ {2}- \*\*Value:.*\n/mu, '');

    const { output } = await up({ ...files, '/plans/card.md': card }, 'plans/card.md');

    expect(output).toContain('    Value for "A reader of the name": Nobody has said.');
    expect(output.at(-2)).toContain('Said by nobody: 2.');
  });

  it.each([
    ['no plan', 'gone.md', 'no-such-plan: '],
    ['two plans', 'd.md', 'more-than-one-plan: '],
    ['nothing at all', '', 'Invalid flags: --up '],
  ])('ends with 2 where the name fits %s', async (_, name, said) => {
    const two = {
      ...files,
      '/plans/old-card.md': sixLevels['/plans/card.md'].replace(/0206$/mu, '0207'),
    };

    const { exitCode, output, errors } = await up(two, name);

    expect({ exitCode, output }).toStrictEqual({ exitCode: 2, output: [] });
    expect(errors.join('\n').startsWith(said)).toBe(true);
  });
});
