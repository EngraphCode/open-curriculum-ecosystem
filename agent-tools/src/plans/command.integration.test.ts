/** Proves, from source, what the plans command prints and how it ends, over a tree in memory. */

import { err } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import type { PlanFileSystem } from './file-system.js';
import { gitOver } from './test-helpers/git.js';
import { ONTOLOGY, ontologyTree } from './test-helpers/ontology-tree.js';
import { LISTED, registerFiles, WORDS } from './test-helpers/register.js';
import {
  lists,
  noCommit,
  noPlansBefore,
  plans,
  runPlans,
  runWith,
  type Tree,
} from './test-helpers/run-plans.js';
import { CRITERION, shapesFile } from './test-helpers/samples.js';
import { deliveryPlanTurtle, workPlanTurtle } from './test-helpers/turtle-samples.js';
import { treeOf, withSlashes } from './test-helpers/tree.js';

const IN = `/repo/${ONTOLOGY}`;
/** Another work plan, with ids of its own. */
const anotherWorkPlan = (fields?: Parameters<typeof workPlanTurtle>[0]): string =>
  workPlanTurtle(fields)
    .replaceAll(/0000000000(0[234])/gu, '0000000001$1')
    .replaceAll('Write the terms', 'Read the terms');

/** A plan with a field that the loader does not know, so that no rule can run. Its id ends in this. */
const unread = (end: string): string =>
  deliveryPlanTurtle
    .replaceAll('000000000001', `00000000000${end}`)
    .replace('p:summary', 'p:colour "red" ; p:summary');

/** The tree with none of the files whose path has these words in it. */
const without = (files: Tree, words: RegExp): Tree =>
  Object.fromEntries(Object.entries(files).filter(([file]) => !words.test(file)));

/** The folders of rules with no rule in them. */
const withNoRule: Tree = {
  ...without(ontologyTree, /\/(?:shapes|queries\/rules)\//u),
  [`${IN}/shapes/.DS_Store`]: '',
  [`${IN}/queries/rules/.DS_Store`]: '',
};

/** What is printed of a repository of which main had no lists yet. */
const comparedWithMain = (repository: string): readonly string[] => [
  `${repository}: compared with main as it stood at base`,
  `${repository}: main has no .agent/plans/repositories.json there, so today's lists say which of its plans are read`,
];

describe('the check of plans', () => {
  it('prints a broken rule with its file and its part, gives no answer, and ends with 1', async () => {
    const files = {
      ...ontologyTree,
      ...plans,
      '/plans/work-plan.ttl': workPlanTurtle({ proofKind: 'reading' }),
    };

    expect(await runPlans(files, '--root', 'alpha=/plans')).toStrictEqual({
      exitCode: 1,
      output: [
        'alpha = /plans',
        'alpha: read with alpha, beta',
        ...comparedWithMain('alpha'),
        '',
        'Errors (1)',
        '- Write the terms (alpha/plans/work-plan.ttl) at 01900000-0000-7000-8000-000000000004: proof-kind: the kind of a proof is test [kind]',
        '',
        'To review (0)',
        'none',
        '',
        'Goals that no delivery plan advances yet (0)',
        'none',
        'A goal may be on this list, or missing from it, because of a plan with an error.',
        '',
        'Goes ahead without an agreement of its own (0)',
        'none',
        'A plan with an error may be missing from this list, or be on it although it is refused.',
      ],
      errors: [],
      written: {},
    });
  });

  it('names under an error the upkeep that has no agreement of its own', async () => {
    const { exitCode, output } = await runPlans(
      {
        ...ontologyTree,
        ...plans,
        '/plans/work-plan.ttl': workPlanTurtle({ proofKind: 'reading' }),
        [`${IN}/queries/answers/without-an-agreement.rq`]: `PREFIX plan: <https://example.org/oce/planning#>
SELECT ?plan ?title ("maintenance" AS ?kind) ("open" AS ?state) (?plan AS ?thing) (?title AS ?thingTitle) (false AS ?covered)
WHERE { ?plan a plan:DeliveryPlan ; plan:title ?title }`,
      },
      '--root',
      'alpha=/plans',
    );

    expect(exitCode).toBe(1);
    expect(output.slice(-3)).toStrictEqual([
      'Goes ahead without an agreement of its own (1)',
      '- The terms (alpha/plans/delivery-plan.ttl): maintenance, open. It restores The terms (alpha/plans/delivery-plan.ttl)',
      'A plan with an error may be missing from this list, or be on it although it is refused.',
    ]);
  });

  it('names under an error each goal that no delivery plan advances yet, and says what may be missing', async () => {
    const { exitCode, output } = await runPlans(
      {
        ...ontologyTree,
        ...plans,
        '/plans/work-plan.ttl': workPlanTurtle({ proofKind: 'reading' }),
        [`${IN}/queries/answers/not-advanced.rq`]: `PREFIX plan: <https://example.org/oce/planning#>
SELECT ?plan ?title ("It is lent." AS ?text) WHERE { ?plan a plan:DeliveryPlan ; plan:title ?title }`,
      },
      '--root',
      'alpha=/plans',
    );

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toContain(
      [
        '',
        'Goals that no delivery plan advances yet (1)',
        '- The terms (alpha/plans/delivery-plan.ttl): "It is lent."',
        'A goal may be on this list, or missing from it, because of a plan with an error.',
        '',
        'Goes ahead without an agreement of its own (0)',
      ].join('\n'),
    );
  });

  it('does not name among them a plan that has a fault and was read in part, and names it as such', async () => {
    const { output } = await runPlans(
      {
        ...ontologyTree,
        ...plans,
        '/plans/delivery-plan.ttl': unread('1'),
        [`${IN}/queries/answers/without-an-agreement.rq`]: `PREFIX plan: <https://example.org/oce/planning#>
SELECT ?plan ?title ("maintenance" AS ?kind) ("open" AS ?state) (?plan AS ?thing) (?title AS ?thingTitle) (false AS ?covered)
WHERE { ?plan plan:title ?title }`,
      },
      '--root',
      'alpha=/plans',
    );

    expect(output.filter((line) => line.startsWith('- '))).toStrictEqual([
      expect.stringMatching(/^- alpha\/plans\/delivery-plan\.ttl: unknown-key: /u),
      '- The terms (alpha/plans/delivery-plan.ttl)',
      '- Write the terms (alpha/plans/work-plan.ttl)',
      '- Write the terms (alpha/plans/work-plan.ttl): maintenance, open. It restores Write the terms (alpha/plans/work-plan.ttl)',
    ]);
  });

  it('gives the answers where no rule is broken, with what serves what where it is asked for', async () => {
    const files = { ...ontologyTree, ...plans };

    expect(await runPlans(files, '--root', 'alpha=/plans', '--map')).toMatchObject({
      exitCode: 0,
      output: [
        'alpha = /plans',
        'alpha: read with alpha, beta',
        ...comparedWithMain('alpha'),
        '',
        'Errors (0)',
        'none',
        '',
        'To review (0)',
        'none',
        '',
        'In progress (1)',
        '- The terms (alpha/plans/delivery-plan.ttl): 1 open, 0 done, 0 stopped',
        '',
        'Waits for another, or conflicts with it (0)',
        'none',
        '',
        'Stated with nobody acting (0)',
        'none',
        '',
        'Yielded (0)',
        'none',
        '',
        'Proofs that nobody writes yet (1)',
        '- The terms (alpha/plans/delivery-plan.ttl): the `test` of "It is lent." names no file in `runs` yet',
        '',
        'Goes ahead without an agreement of its own (0)',
        'none',
        '',
        'What serves what (2)',
        '- The terms (alpha/plans/delivery-plan.ttl)',
        '  - Write the terms (alpha/plans/work-plan.ttl)',
      ],
    });
  });

  it('names a plan that waits with what it waits for, and both of two that conflict', async () => {
    const files = {
      ...ontologyTree,
      ...plans,
      '/plans/read.ttl': anotherWorkPlan(),
      [`${IN}/queries/answers/blocked.rq`]: `PREFIX plan: <https://example.org/oce/planning#>
SELECT ?plan ?title ?reason ?other ?otherTitle WHERE {
  VALUES (?title ?reason ?otherTitle) {
    ("Read the terms" "conflicts" "Write the terms")
    ("Read the terms" "waits" "The terms")
    ("Write the terms" "conflicts" "Read the terms")
  }
  ?plan plan:title ?title . ?other plan:title ?otherTitle
} ORDER BY ?title ?reason`,
    };

    const { output } = await runPlans(files, '--root', 'alpha=/plans');

    const from = output.indexOf('Waits for another, or conflicts with it (2)');
    expect(output.slice(from, output.indexOf('', from))).toStrictEqual([
      'Waits for another, or conflicts with it (2)',
      '- Read the terms (alpha/plans/read.ttl)',
      '  - cannot run beside Write the terms (alpha/plans/work-plan.ttl)',
      '  - waits for The terms (alpha/plans/delivery-plan.ttl)',
      '- Write the terms (alpha/plans/work-plan.ttl)',
      '  - cannot run beside Read the terms (alpha/plans/read.ttl)',
    ]);
  });

  it('gives the rules the time that it was started at', async () => {
    const files = {
      ...ontologyTree,
      ...plans,
      '/plans/work-plan.ttl': workPlanTurtle({ agreedAt: '2026-01-03T09:00:00Z' }),
    };

    const { exitCode, output } = await runPlans(files, '--root', 'alpha=/plans');

    expect(exitCode).toBe(1);
    expect(output).toContain(
      '- Write the terms (alpha/plans/work-plan.ttl): agreed-later: it is agreed at a time that is still to come',
    );
  });

  it('names both files that hold one plan, and runs the rules over the others', async () => {
    const files = {
      ...ontologyTree,
      '/plans/delivery-plan.ttl': deliveryPlanTurtle,
      '/plans/its-copy.ttl': deliveryPlanTurtle,
      '/plans/work-plan.ttl': workPlanTurtle({ agreedAt: '2026-01-03T09:00:00Z' }),
    };

    const { exitCode, output } = await runPlans(files, '--root', 'alpha=/plans');

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toMatch(
      /^Errors \(at least 2\)\n- alpha\/plans\/delivery-plan\.ttl: duplicate-id: .*\n- alpha\/plans\/its-copy\.ttl: duplicate-id: .*\n\n/mu,
    );
    expect(output.join('\n')).toMatch(
      /^Not certain until the files above are mended \(1\)\n- .*work-plan\.ttl\): agreed-later: .* \(may follow from: alpha\/plans\/delivery-plan\.ttl, alpha\/plans\/its-copy\.ttl\)$/mu,
    );
  });

  it('names a record once that is no UTF-8, and runs the rules over the plans', async () => {
    const files = {
      ...ontologyTree,
      ...lists,
      '/plans/work-plan.ttl': workPlanTurtle({ proofKind: 'reading' }),
      '/plans/delivery-plan.ttl': deliveryPlanTurtle,
      '/records/a.md': '',
    };
    const tree = treeOf(files);
    const readFile: PlanFileSystem['readFile'] = async (file) =>
      withSlashes(file) === '/records/a.md' ? Uint8Array.from([0xff]) : tree.readFile(file);

    const { exitCode, output } = await runWith({ ...tree, readFile }, noPlansBefore(files), [
      '--root',
      'alpha=/plans',
      '--records',
      'alpha=/records',
    ]);

    expect(exitCode).toBe(1);
    expect(output).toContain('Errors (at least 2)');
    expect(output.join('\n')).toMatch(/^- alpha\/records\/a\.md: not-utf-8: /mu);
  });

  it('names all plans, or a value that no plan holds, where a finding is in no file', async () => {
    const shapes = shapesFile(
      'whole.ttl',
      `
rule:any-work a sh:PropertyShape ; sh:targetNode plan:WorkPlan ;
  sh:path plan:title ; sh:minCount 1 ; sh:message "a class has a title" .
rule:elsewhere a sh:NodeShape ; sh:targetNode <https://example.org/elsewhere> ;
  sh:nodeKind sh:Literal ; sh:message "it is a text" .`,
    );
    const files = { ...ontologyTree, ...plans, [`${IN}/shapes/whole.ttl`]: shapes.text };

    const { output } = await runPlans(files, '--root', 'alpha=/plans');

    expect(output.slice(output.indexOf('') + 1)).toStrictEqual([
      'Errors (2)',
      '- all plans: any-work: a class has a title [title]',
      '- in no plan (elsewhere): elsewhere: it is a text',
      '',
      'To review (0)',
      'none',
      '',
      'Goals that no delivery plan advances yet (0)',
      'none',
      'A goal may be on this list, or missing from it, because of a plan with an error.',
      '',
      'Goes ahead without an agreement of its own (0)',
      'none',
      'A plan with an error may be missing from this list, or be on it although it is refused.',
    ]);
  });

  it('names a decision record or a thing in use as a file of its folder', async () => {
    const shapes = shapesFile(
      'things.ttl',
      `rule:has-path a sh:PropertyShape ; sh:targetSubjectsOf plan:readFrom ;
        sh:path plan:path ; sh:minCount 1 ; sh:message "it has a path" .`,
    );
    const files = {
      ...ontologyTree,
      ...plans,
      [`${IN}/shapes/things.ttl`]: shapes.text,
      '/records/hours.md': `---\nid: ${CRITERION}\ntype: ThingInUse\n---\n`,
    };

    const { output } = await runPlans(
      files,
      '--root',
      'alpha=/plans',
      '--records',
      'alpha=/records',
    );

    expect(output.join('\n')).toContain('- alpha/records/hours.md: ');
  });

  it('tells the fault of a record from that of a plan with the same name in its own folder', async () => {
    const shapes = shapesFile(
      'things.ttl',
      `rule:has-path a sh:PropertyShape ; sh:targetSubjectsOf plan:readFrom ;
        sh:path plan:path ; sh:minCount 1 ; sh:message "it has a path" .`,
    );
    const files = {
      ...ontologyTree,
      ...plans,
      [`${IN}/shapes/things.ttl`]: shapes.text,
      '/records/delivery-plan.md': `---\nid: ${CRITERION.replace(/3$/u, '9')}\ntype: ThingInUse\n---\n`,
    };
    const argv = ['--root', 'alpha=/plans', '--records', 'alpha=/records'];

    const { output } = await runPlans(files, ...argv);

    expect(output).toContain('- alpha/records/delivery-plan.md: has-path: it has a path');
    expect(output).toContain(
      '- The terms (alpha/plans/delivery-plan.ttl): has-path: it has a path',
    );
  });

  it('names each root as it was given, and every file in them that cannot be read, at once', async () => {
    const LIST = '.agent/plans/repositories.json';
    const listed = lists['/.agent/plans/repositories.json'];
    const files = {
      ...ontologyTree,
      [`/one/${LIST}`]: listed,
      [`/two/${LIST}`]: listed,
      '/one/plans/a.ttl': unread('a'),
      '/two/plans/b.ttl': unread('b'),
    };

    const { output } = await runWith(treeOf(files), gitOver({ tops: ['/one/', '/two/'], files }), [
      '--root',
      'beta=/two/plans',
      '--root',
      'alpha=../one/plans',
    ]);

    expect(output.slice(0, 12)).toStrictEqual([
      'alpha = ../one/plans',
      'beta = /two/plans',
      'alpha: read with alpha, beta',
      'beta: read with alpha, beta',
      ...comparedWithMain('alpha'),
      ...comparedWithMain('beta'),
      '',
      'Errors (at least 2)',
      expect.stringMatching(/^- alpha\/plans\/a\.ttl: unknown-key: /u),
      expect.stringMatching(/^- beta\/plans\/b\.ttl: unknown-key: /u),
    ]);
  });
});

describe('a passed number of plans', () => {
  const ASKED =
    '- The terms (alpha/plans/delivery-plan.ttl): cap-work-plans: there are 2, and 1 is the number at which to look';
  /** A rule that asks for a review where a delivery plan has more than one work plan. */
  const asking = {
    ...ontologyTree,
    ...plans,
    [`${IN}/queries/rules/cap-work-plans.rq`]: `PREFIX plan: <https://example.org/oce/planning#>
PREFIX sh: <http://www.w3.org/ns/shacl#>
SELECT ?subject (sh:Warning AS ?severity) (CONCAT("there are ", STR(?count), ", and 1 is the number at which to look") AS ?message)
WHERE {
  { SELECT ?subject (COUNT(?one) AS ?count) WHERE { ?one plan:serves ?subject } GROUP BY ?subject }
  FILTER(?count > 1)
}`,
  };
  it('is let through with the review asked for, and every list is printed as with no error', async () => {
    const two = { ...plans, '/plans/read.ttl': anotherWorkPlan() };
    const { exitCode, output } = await runPlans({ ...asking, ...two }, '--root', 'alpha=/plans');
    const notAsked = await runPlans({ ...ontologyTree, ...two }, '--root', 'alpha=/plans');

    expect(exitCode).toBe(0);
    expect(notAsked.output).toContain(
      '- The terms (alpha/plans/delivery-plan.ttl): 1 open, 0 done, 0 stopped',
    );
    expect(output.join('\n')).toBe(
      notAsked.output.join('\n').replace('To review (0)\nnone', `To review (1)\n${ASKED}`),
    );
  });

  it('is asked about beside a broken rule too, which alone ends the command with 1', async () => {
    const { exitCode, output } = await runPlans(
      { ...asking, '/plans/read.ttl': anotherWorkPlan({ proofKind: 'reading' }) },
      '--root',
      'alpha=/plans',
    );

    expect(exitCode).toBe(1);
    expect(output.slice(output.indexOf('Errors (1)')).slice(0, 5)).toStrictEqual([
      'Errors (1)',
      expect.stringContaining('proof-kind: the kind of a proof is test'),
      '',
      'To review (1)',
      ASKED,
    ]);
  });
});

describe('the list of every request', () => {
  const withRegister = { ...ontologyTree, ...plans, ...registerFiles };

  it('opens with what it does not hold, is printed where it is asked for, and else nobody is shown the words', async () => {
    const asked = await runPlans(withRegister, '--root', 'alpha=/plans', '--requests');
    const notAsked = await runPlans(withRegister, '--root', 'alpha=/plans');

    expect(asked.exitCode).toBe(0);
    expect(asked.output.join('\n')).toContain(`Every request (1)\n${LISTED}\n\nIn progress`);
    expect(notAsked.output).toContain('Requests (1)');
    expect(notAsked.output.join('\n')).not.toContain(WORDS);
  });

  it('is printed under errors too, and says there that a plan may be missing', async () => {
    const files = {
      ...withRegister,
      '/plans/work-plan.ttl': workPlanTurtle({ proofKind: 'reading' }),
    };

    const { exitCode, output } = await runPlans(files, '--root', 'alpha=/plans', '--requests');

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toContain(
      `Every request (1)\nA plan with an error may be missing from this list, or be on it although it is refused.\n${LISTED}`,
    );
  });
});

describe('the plans of its own repository', () => {
  it('are not read as none where a file stands in the place of their folder', async () => {
    const tree = treeOf(ontologyTree);
    const fileSystem: PlanFileSystem = {
      ...tree,
      readdir: async (folder) =>
        withSlashes(folder) === '/repo/.agent/plans/tiers'
          ? Promise.reject(Object.assign(new Error('not a directory'), { code: 'ENOTDIR' }))
          : tree.readdir(folder),
    };

    const { exitCode, errors } = await runWith(fileSystem, noPlansBefore({}), []);

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(/^missing-root: .* is not a folder\. /u);
  });

  it('are read when no root is given', async () => {
    const files = { ...ontologyTree, '/repo/.agent/plans/tiers/bad.ttl': unread('a') };

    const { output } = await runPlans(files);

    expect(output[0]).toBe('open-curriculum-ecosystem = .agent/plans/tiers');
    expect(output.join('\n')).toMatch(
      /^- open-curriculum-ecosystem\/\.agent\/plans\/tiers\/bad\.ttl: unknown-key/mu,
    );
  });
});

describe('a check that cannot be made', () => {
  const ROOT = ['--root', 'alpha=/plans'];
  const all = { ...ontologyTree, ...plans };

  it.each<[string, Tree, readonly string[], string]>([
    ['no rule', { ...withNoRule, ...plans }, ROOT, 'no-rule: '],
    ['a root that is not there', ontologyTree, ['--root', 'alpha=/gone'], 'missing-root: '],
    [
      'two roots with one name',
      ontologyTree,
      ['--root', 'a=/one', '--root', 'a=/two'],
      'bad-root-name: ',
    ],
    ['a root with a bad name', ontologyTree, ['--root', 'al pha=/plans'], 'bad-root-name: '],
    ['a folder of records that is not there', all, [...ROOT, '--records', 'a=/gone'], 'missing-'],
    ['no rules beside the plans', plans, ROOT, 'missing-file: '],
    [
      'rules that are not Turtle',
      { ...all, [`${IN}/shapes/bad.ttl`]: 'ps:' },
      ROOT,
      'bad-turtle: bad.ttl: ',
    ],
    ['no list of themes', without(all, /themes\.ttl$/u), ROOT, `missing-file: ${IN}/themes.ttl `],
    [
      'an answer query that is not there',
      without(all, /\/map\.rq$/u),
      ROOT,
      `missing-file: ${IN}/queries/answers/map.rq `,
    ],
    [
      'an answer query that it does not ask',
      { ...all, [`${IN}/queries/answers/odd.rq`]: 'SELECT * {}' },
      ROOT,
      `stray-file: odd.rq is no answer query that the command asks, in ${IN}/queries/answers. `,
    ],
    [
      'an answer query that is none',
      { ...all, [`${IN}/queries/answers/map.rq`]: 'ASK {}' },
      ROOT,
      'not-a-select: map.rq: ',
    ],
    ['a flag it does not know', {}, ['--rot', 'alpha=/plans'], 'Invalid flags: '],
    ['a root with no folder', {}, ['--root', 'alpha'], 'Invalid flags: '],
    ['a number of ids that is none', {}, ['--ids', '0'], 'Invalid flags: '],
  ])('ends with 2 for %s, and says why', async (_, files, argv, said) => {
    const { exitCode, output, errors } = await runPlans(files, ...argv);

    expect({ exitCode, output }).toStrictEqual({ exitCode: 2, output: [] });
    expect(errors.join('\n').startsWith(said)).toBe(true);
  });

  it('ends with 2 where git does not list the files of a repository that plans name files of', async () => {
    const files = { ...lists, ...all, '/beta/docs/page.md': '# A page' };
    const git = noPlansBefore(files);
    const { exitCode, errors } = await runWith(
      treeOf(files),
      (args, cwd, input) =>
        cwd.endsWith('beta') ? err(new Error('not a git repository')) : git(args, cwd, input),
      [...ROOT, '--files', 'beta=/beta'],
    );

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toContain('no-list-of-files');
  });

  it('ends with 2 where git does not have the commit to compare with', async () => {
    const { exitCode, errors } = await runWith(treeOf({ ...lists, ...all }), noCommit(all), ROOT);

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(/^origin-main-not-fetched: .*git fetch origin/u);
  });
});
