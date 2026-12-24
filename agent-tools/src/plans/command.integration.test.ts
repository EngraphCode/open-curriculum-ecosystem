/** Proves, from source, what the two commands print and how they end, over a tree in memory. */

import { describe, expect, it } from 'vitest';

import { runCaseCommand } from './case-command.js';
import type { CommandResult } from './command-result.js';
import { runPlansCommand } from './command.js';
import type { PlanFileSystem } from './file-system.js';
import { answerQueries } from './test-helpers/answer-queries.js';
import {
  deliveryPlanText,
  NOW,
  ontologyFiles,
  shapesFile,
  workPlanText,
} from './test-helpers/samples.js';
import { treeOf, withSlashes } from './test-helpers/tree.js';

const ONTOLOGY = '/repo/.agent/ontologies/planning';

/** What a command leaves behind, with the paths in its errors as a test writes them. */
const readable = (result: CommandResult): CommandResult => ({
  ...result,
  errors: result.errors.map(withSlashes),
});

/** The ontology's files where the commands look for them. */
const ontology: Readonly<Record<string, string>> = Object.fromEntries(
  [
    ontologyFiles.context,
    ...ontologyFiles.terms,
    { path: 'themes.ttl', text: '' },
    ...ontologyFiles.shapes.map(({ path, text }) => ({ path: `shapes/${path}`, text })),
    ...ontologyFiles.ruleQueries.map(({ path, text }) => ({ path: `queries/rules/${path}`, text })),
    ...Object.entries(answerQueries).map(([name, text]) => ({
      path: `queries/answers/${name}`,
      text,
    })),
  ].map(({ path, text }): [string, string] => [`${ONTOLOGY}/${path}`, text]),
);
/** The folders of rules with no rule in them. */
const ontologyWithNoRule = {
  ...Object.fromEntries(
    Object.entries(ontology).filter(([file]) => !/\/(?:shapes|queries)\//u.test(file)),
  ),
  [`${ONTOLOGY}/shapes/.DS_Store`]: '',
  [`${ONTOLOGY}/queries/rules/.DS_Store`]: '',
};
const withoutThemes = (files: Readonly<Record<string, string>>): Readonly<Record<string, string>> =>
  Object.fromEntries(Object.entries(files).filter(([file]) => !file.endsWith('/themes.ttl')));
const plans = {
  '/plans/delivery-plan.md': deliveryPlanText,
  '/plans/work-plan.md': workPlanText(),
};

async function runPlans(
  files: Readonly<Record<string, string>>,
  ...argv: readonly string[]
): Promise<CommandResult> {
  const fileSystem = treeOf(files);
  return readable(await runPlansCommand({ argv, cwd: '/repo', fileSystem, now: NOW }));
}

describe('the plans command', () => {
  it('prints a broken rule with its file, gives the answers still, and ends with 1', async () => {
    const files = {
      ...ontology,
      ...plans,
      '/plans/work-plan.md': workPlanText({ proofKind: 'hope' }),
    };

    expect(await runPlans(files, '--root', 'alpha=/plans')).toStrictEqual({
      exitCode: 1,
      output: [
        'alpha = /plans',
        '',
        'Errors (1)',
        '- alpha/work-plan.md#c1 (Write the terms) [proofs]: proof-kind: the kind of a proof is test or reading [kind]',
        '',
        'Tripwires (0)',
        'none',
        '',
        'In progress (1 live delivery plan)',
        '- The terms (alpha/delivery-plan.md): 1 not taken, 0 taken, 0 closed',
        '  - Write the terms (alpha/work-plan.md): taken by Ash since 2026-01-01T09:00:00Z',
        '',
        'Taken long ago: ask (1)',
        '- Write the terms (alpha/work-plan.md): taken by Ash since 2026-01-01T09:00:00Z, and not closed',
        '',
        'Ready (1)',
        '- Write the terms (alpha/work-plan.md)',
        '',
        'Not ready (0)',
        'none',
        '',
        'Stated with nobody acting (1)',
        '- The terms (alpha/delivery-plan.md): has ready work and nothing taken',
      ],
      errors: [],
    });
  });

  it('prints last what serves what, where it is asked for', async () => {
    const { exitCode, output } = await runPlans(
      { ...ontology, ...plans },
      '--root',
      'alpha=/plans',
      '--map',
    );

    expect(exitCode).toBe(0);
    expect(output.slice(-5)).toStrictEqual([
      '',
      'What serves what (2)',
      '- Restores',
      '  - The terms (alpha/delivery-plan.md)',
      '    - Write the terms (alpha/work-plan.md)',
    ]);
  });

  it('gives the rules the time it was started at, and ends with 0 on a warning', async () => {
    const files = {
      ...ontology,
      ...plans,
      '/plans/work-plan.md': workPlanText({ takenAt: '2026-01-03T09:00:00Z' }),
    };

    const { exitCode, output } = await runPlans(files, '--root', 'alpha=/plans');

    expect(exitCode).toBe(0);
    expect(output).toContain(
      '- alpha/work-plan.md: taken-in-the-future: it is taken at a time that is still to come',
    );
  });

  it('says that no rule was run when a file cannot be read', async () => {
    const files = { ...ontology, ...plans, '/plans/work-plan.md': 'no front matter' };

    const { exitCode, output } = await runPlans(files, '--root', 'alpha=/plans');

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toMatch(
      /- alpha\/work-plan\.md: no-front-matter: .*\n\nNo rule was run, and which work is ready is not known\.$/u,
    );
  });

  it('names a repository, and all plans, where a finding is in no file', async () => {
    const shapes = shapesFile(
      'whole.ttl',
      `
ps:one-vision a sh:PropertyShape ; sh:targetClass plan:Repository ;
  sh:path [ sh:inversePath plan:repository ] ; sh:minCount 1 ; sh:message "it has a vision" .
ps:any-work a sh:PropertyShape ; sh:targetNode plan:WorkPlan ;
  sh:path plan:title ; sh:minCount 1 ; sh:message "a class has a title" .`,
    );
    const files = { ...ontology, ...plans, [`${ONTOLOGY}/shapes/whole.ttl`]: shapes.text };

    const { output } = await runPlans(files, '--root', 'alpha=/plans');

    expect(output.slice(2, 5)).toStrictEqual([
      'Errors (2)',
      '- all plans: any-work: a class has a title [title]',
      '- alpha: one-vision: it has a vision',
    ]);
  });

  it('names the plan and the field that hold a value, and a value that no plan holds', async () => {
    const shapes = shapesFile(
      'values.ttl',
      `
ps:only-conflicts a sh:NodeShape ; sh:targetObjectsOf plan:edgeKind ;
  sh:in ( plan:conflict ) ; sh:message "every edge is a conflict" .
ps:elsewhere a sh:NodeShape ; sh:targetNode <https://example.org/elsewhere> ;
  sh:nodeKind sh:Literal ; sh:message "it is a text" .`,
    );
    const files = { ...ontology, ...plans, [`${ONTOLOGY}/shapes/values.ttl`]: shapes.text };

    const { output } = await runPlans(files, '--root', 'alpha=/plans');

    expect(output.slice(2, 5)).toStrictEqual([
      'Errors (2)',
      '- alpha/work-plan.md (Write the terms) [kind]: only-conflicts: every edge is a conflict',
      '- in no plan (https://example.org/elsewhere): elsewhere: it is a text',
    ]);
  });

  it('tells one faulty criterion of a plan from another, by its id', async () => {
    const shapes = shapesFile(
      'criteria.ttl',
      `ps:criterion-accepted a sh:PropertyShape ; sh:targetObjectsOf plan:hasCriterion ;
        sh:path plan:accepted ; sh:minCount 1 ; sh:message "it is accepted" .`,
    );
    const second = '  - id: "#c2"\n    text: The terms are read\nedges:';
    const files = {
      ...ontology,
      ...plans,
      '/plans/work-plan.md': workPlanText().replace('edges:', second),
      [`${ONTOLOGY}/shapes/${shapes.path}`]: shapes.text,
    };

    const { output } = await runPlans(files, '--root', 'alpha=/plans');

    expect(output.join('\n')).toContain('- alpha/work-plan.md#c1: criterion-accepted: ');
    expect(output.join('\n')).toContain('- alpha/work-plan.md#c2: criterion-accepted: ');
  });

  it('names each root as it was given, and every file in them that cannot be read, at once', async () => {
    const files = { ...ontology, '/one/a.md': 'no front matter', '/two/b.md': 'nor here' };

    const { output } = await runPlans(files, '--root', 'beta=/two', '--root', 'alpha=../one');

    expect(output.slice(0, 6)).toStrictEqual([
      'alpha = ../one',
      'beta = /two',
      '',
      'Errors (2)',
      expect.stringMatching(/^- alpha\/a\.md: no-front-matter: /u),
      expect.stringMatching(/^- beta\/b\.md: no-front-matter: /u),
    ]);
  });

  it('names a file that cannot be read before there is any rule', async () => {
    const files = { ...ontologyWithNoRule, '/plans/a.md': 'no front matter' };

    const { exitCode, output } = await runPlans(files, '--root', 'alpha=/plans');

    expect(exitCode).toBe(1);
    expect(output[3]).toMatch(/^- alpha\/a\.md: no-front-matter: /u);
  });

  it.each([
    ['no folder for them', {}],
    ['only a page about them', { '/repo/.agent/plans/tiers/README.md': '# Plans' }],
  ])('says how to read the plans of another repository where its own has %s', async (_, files) => {
    const { exitCode, output } = await runPlans(files);

    expect(exitCode).toBe(0);
    expect(output.join('\n')).toMatch(
      /no plans in `\.agent\/plans\/tiers`.*another repository's.*--root <repository>=<whole path>/u,
    );
  });

  it('does not say that there are no plans where a file stands in the place of their folder', async () => {
    const fileSystem: PlanFileSystem = {
      ...treeOf({}),
      readdir: async () => {
        throw Object.assign(new Error('not a directory'), { code: 'ENOTDIR' });
      },
    };

    const { exitCode, errors } = await runPlansCommand({
      argv: [],
      cwd: '/repo',
      fileSystem,
      now: NOW,
    });

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(/^missing-root: .* is not a folder\. /u);
  });

  it('reads the plans of its own repository when no root is given', async () => {
    const files = { ...ontology, '/repo/.agent/plans/tiers/bad.md': 'no front matter' };

    const { output } = await runPlans(files);

    expect(output[0]).toBe('open-curriculum-ecosystem = .agent/plans/tiers');
    expect(output[3]).toMatch(/^- open-curriculum-ecosystem\/bad\.md: no-front-matter/u);
  });

  it.each([
    ['no rule', { ...ontologyWithNoRule, ...plans }, ['--root', 'alpha=/plans'], 'no-rule: '],
    ['a root that is not there', ontology, ['--root', 'alpha=/gone'], 'missing-root: '],
    [
      'a root that holds a file with another ending',
      { ...ontology, ...plans, '/plans/late.txt': deliveryPlanText },
      ['--root', 'alpha=/plans'],
      'stray-file: /plans/late.txt ',
    ],
    ['two roots with one name', {}, ['--root', 'a=/one', '--root', 'a=/two'], 'bad-root-name: '],
    ['a root with a bad name', ontology, ['--root', 'al pha=/plans'], 'bad-root-name: '],
    ['no rules beside the plans', plans, ['--root', 'alpha=/plans'], 'missing-file: '],
    [
      'rules that are not Turtle',
      { ...ontology, ...plans, [`${ONTOLOGY}/shapes/bad.ttl`]: 'ps:' },
      ['--root', 'alpha=/plans'],
      'bad-turtle: bad.ttl: ',
    ],
    [
      'no list of themes',
      withoutThemes({ ...ontology, ...plans }),
      ['--root', 'alpha=/plans'],
      `missing-file: ${ONTOLOGY}/themes.ttl `,
    ],
    [
      'themes that are not Turtle',
      { ...ontology, ...plans, [`${ONTOLOGY}/themes.ttl`]: 'theme:' },
      ['--root', 'alpha=/plans'],
      'bad-turtle: themes.ttl: ',
    ],
    [
      'an answer query that is not there',
      Object.fromEntries(
        Object.entries({ ...ontology, ...plans }).filter(([file]) => !file.endsWith('/serves.rq')),
      ),
      ['--root', 'alpha=/plans'],
      `missing-file: ${ONTOLOGY}/queries/answers/serves.rq `,
    ],
    [
      'an answer query that it does not ask',
      { ...ontology, ...plans, [`${ONTOLOGY}/queries/answers/blocked-odd.rq`]: 'SELECT * {}' },
      ['--root', 'alpha=/plans'],
      'stray-file: blocked-odd.rq ',
    ],
    [
      'an answer query that is none',
      { ...ontology, ...plans, [`${ONTOLOGY}/queries/answers/serves.rq`]: 'ASK {}' },
      ['--root', 'alpha=/plans'],
      'not-a-select: serves.rq: ',
    ],
    ['a flag it does not know', {}, ['--rot', 'alpha=/plans'], 'Invalid flags: '],
    ['a root with no folder', {}, ['--root', 'alpha'], 'Invalid flags: '],
  ])('ends with 2 for %s, and says why', async (_, files, argv, said) => {
    const { exitCode, output, errors } = await runPlans(files, ...argv);

    expect({ exitCode, output }).toStrictEqual({ exitCode: 2, output: [] });
    expect(errors.join('\n').startsWith(said)).toBe(true);
  });

  it.each([
    ['the plans command', async () => runPlans({}, '--help')],
    [
      'the run of the cases',
      async () => runCaseCommand({ argv: ['--help'], cwd: '/repo', fileSystem: treeOf({}) }),
    ],
  ])('tells how to use %s', async (_, start) => {
    const { exitCode, output } = await start();

    expect(exitCode).toBe(0);
    expect(output.join('\n')).toMatch(/^Usage: /u);
  });
});

it('the help of the plans command says what becomes of a theme in another repository', async () => {
  const { output } = await runPlans({}, '--help');

  expect(output.join('\n')).toMatch(/another repository leaves\s+`themes` out/u);
});

async function run(
  files: Readonly<Record<string, string>>,
  ...argv: readonly string[]
): Promise<CommandResult> {
  const fileSystem = treeOf({ ...ontology, ...files });
  return readable(await runCaseCommand({ argv, cwd: '/repo', fileSystem }));
}

describe('the run of the cases', () => {
  const own = `${ONTOLOGY}/cases/rules/a-bad-proof`;
  const base = {
    [`${ONTOLOGY}/cases/base/themes.ttl`]: '',
    [`${ONTOLOGY}/cases/base/alpha/delivery-plan.md`]: deliveryPlanText,
  };
  const caseFiles = (rule: string, folder = own): Readonly<Record<string, string>> => ({
    [`${folder}/case.json`]: JSON.stringify({
      rows: [],
      now: NOW,
      breaks: { [rule]: { severity: 'error', places: ['alpha/work-plan.md [proofs]'] } },
    }),
    [`${folder}/alpha/work-plan.md`]: workPlanText({ proofKind: 'hope' }),
  });

  it('ends with 0 when every case is as it says', async () => {
    const files = { ...base, ...caseFiles('proof-kind') };
    const { exitCode, errors } = await run(files, '--cases', 'a-bad-proof');

    expect({ exitCode, errors }).toStrictEqual({ exitCode: 0, errors: [] });
  });

  it('runs a case that is given by its name', async () => {
    const other = { [`${ONTOLOGY}/cases/rules/another/case.json`]: 'not JSON' };
    const files = { ...base, ...caseFiles('proof-kind'), ...other };

    expect(await run(files, '--cases', 'a-bad-proof')).toMatchObject({ exitCode: 0 });
    expect(await run(files, '--cases', 'a-bad-proof,another')).toMatchObject({ exitCode: 1 });
  });

  it('runs the cases it is given, wherever they are, and no other', async () => {
    const files = {
      ...base,
      ...caseFiles('edge-kind'),
      ...caseFiles('proof-kind', '/scratch/one'),
    };

    expect(await run(files, '--cases', '/scratch/one')).toMatchObject({ exitCode: 0 });
  });

  it.each([
    ['shapes', '/scratch/proofs.ttl', ontologyFiles.shapes[1]?.text, 0],
    ['a query', '/scratch/taken-in-the-future.rq', ontologyFiles.ruleQueries[0]?.text, 1],
  ])('runs the rules of a file of %s alone', async (_, file, text = '', exitCode) => {
    const files = { ...base, ...caseFiles('proof-kind'), [file]: text };

    const argv = ['--cases', 'a-bad-proof', '--shapes', file];

    expect(await run(files, ...argv)).toMatchObject({ exitCode });
  });

  it('ends with 2 when there is no rule, and none was asked for', async () => {
    const fileSystem = treeOf({ ...ontologyWithNoRule, ...base, ...caseFiles('proof-kind') });

    const argv = ['--cases', 'a-bad-proof'];

    const { exitCode, errors } = await runCaseCommand({ argv, cwd: '/repo', fileSystem });

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(/^no-rule: /u);
  });

  it.each([
    ['--cases', '/scratch/one', '/scratch/two'],
    ['--shapes', '/scratch/one.ttl', '/scratch/two.ttl'],
  ])('refuses %s when it is given twice', async (flag, one, two) => {
    const { exitCode, errors } = await run({}, flag, one, flag, two);

    expect(exitCode).toBe(2);
    expect(errors[0]).toContain(`Invalid flags: ${flag} is given twice`);
  });

  it('refuses files of shapes that hold no rule', async () => {
    const files = {
      ...base,
      ...caseFiles('proof-kind'),
      '/scratch/empty.ttl': '# no rule yet',
      '/scratch/words.ttl': '<https://example.org/a> <https://example.org/b> "c" .',
    };

    const { exitCode, errors } = await run(
      files,
      '--cases',
      'a-bad-proof',
      '--shapes',
      '/scratch/empty.ttl,/scratch/words.ttl',
    );

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(/^no-rule: .*empty\.ttl/u);
  });

  it('refuses a link in the place of a case', async () => {
    const link = `${ONTOLOGY}/cases/rules/linked`;
    const fileSystem = treeOf({ ...ontology, ...base, ...caseFiles('proof-kind') }, [link]);

    const { exitCode, errors } = readable(
      await runCaseCommand({ argv: [], cwd: '/repo', fileSystem }),
    );

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(/^link: .*cases\/rules\/linked/u);
  });

  it.each([
    ['a plan beside the repositories', 'work-plan.md', 'stray-file'],
    ['a file it does not know', 'notes.txt', 'stray-file'],
    ['a folder that cannot name a repository', 'my repo/a.md', 'bad-root-name'],
  ])('names the case that holds %s', async (_, file, name) => {
    const files = { ...base, ...caseFiles('proof-kind'), [`${own}/${file}`]: '' };

    const { exitCode, errors } = await run(files);

    expect(exitCode).toBe(2);
    expect(errors.join('\n').startsWith(`${name}: The case "a-bad-proof": `)).toBe(true);
    expect(errors.join('\n')).toContain(file.split('/')[0]);
  });

  it('passes over the file that macOS leaves in a case', async () => {
    const files = { ...base, ...caseFiles('proof-kind'), [`${own}/.DS_Store`]: '' };

    expect(await run(files, '--cases', 'a-bad-proof')).toMatchObject({ exitCode: 0 });
  });

  it('runs no rule when it is asked for none', async () => {
    const { exitCode, errors } = await run(
      { ...base, ...caseFiles('proof-kind') },
      '--cases',
      'a-bad-proof',
      '--shapes',
      'none',
    );

    expect(exitCode).toBe(1);
    expect(errors.join('\n')).toContain('expected and not found: proof-kind');
  });

  it('ends with 1 when one is not, and names it', async () => {
    const files = { ...base, ...caseFiles('edge-kind') };
    const { exitCode, errors } = await run(files, '--cases', 'a-bad-proof');

    expect(exitCode).toBe(1);
    expect(errors.slice(1)).toStrictEqual([
      '  a-bad-proof',
      '    - expected and not found: edge-kind (error) at alpha/work-plan.md [proofs]',
      '    - found and not expected: proof-kind (error) at alpha/work-plan.md [proofs]',
    ]);
  });

  it.each([
    ['there is no folder of cases', {}, 'missing-file: '],
    [
      'the folder holds no case',
      {
        ...base,
        [`${ONTOLOGY}/cases/rules/.DS_Store`]: '',
        [`${ONTOLOGY}/cases/parts/.DS_Store`]: '',
        [`${ONTOLOGY}/cases/lists/stage-1.json`]: '{ "rows": [], "rules": {} }',
      },
      'no-case: ',
    ],
    ['there is no base set', caseFiles('proof-kind'), 'missing-file: '],
    ['a case does not say what it breaks', { [`${own}/alpha/a.md`]: '' }, 'missing-file: '],
  ])('ends with 2 when %s', async (_, files, said) => {
    const { exitCode, errors } = await run(files);

    expect(exitCode).toBe(2);
    expect(errors.join('\n').startsWith(said)).toBe(true);
  });
});
