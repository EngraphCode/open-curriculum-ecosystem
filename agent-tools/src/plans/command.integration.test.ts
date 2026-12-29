/** Proves, from source, what the plans command prints and how it ends, over a tree in memory. */

import { err } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import type { GitRunner } from '../coordination/git.js';
import type { CommandResult } from './command-result.js';
import { runPlansCommand } from './command.js';
import type { PlanFileSystem } from './file-system.js';
import { gitOver } from './test-helpers/git.js';
import { ONTOLOGY, ontologyTree } from './test-helpers/ontology-tree.js';
import { LISTED, registerFiles, WORDS } from './test-helpers/register.js';
import {
  CRITERION,
  deliveryPlanText,
  NOW,
  shapesFile,
  workPlanText,
} from './test-helpers/samples.js';
import { treeOf, withSlashes } from './test-helpers/tree.js';

type Tree = Readonly<Record<string, string>>;

const IN = `/repo/${ONTOLOGY}`;
const MINT = { now: Date.parse(NOW), digits: (count: number): string => '0'.repeat(count) };
/** What each checkout says of itself: the one that holds the ontology, and the one that holds the roots. */
const lists = {
  '/repo/.agent/plans/repositories.json': JSON.stringify({
    read_with: ['open-curriculum-ecosystem'],
    left_to_another_check: [],
    not_real: [],
  }),
  '/.agent/plans/repositories.json': JSON.stringify({
    read_with: ['alpha', 'beta'],
    left_to_another_check: [],
    not_real: [],
  }),
};

/** Git over a commit that holds no plan. */
const noPlansBefore = (files: Tree): GitRunner => gitOver({ tops: ['/', '/repo/'], files });
const noCommit =
  (files: Tree): GitRunner =>
  (args, cwd) =>
    args.includes('--verify')
      ? err(new Error('unknown revision'))
      : noPlansBefore(files)(args, cwd);

const plans = {
  '/plans/delivery-plan.md': deliveryPlanText,
  '/plans/work-plan.md': workPlanText(),
};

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

interface Run extends CommandResult {
  readonly written: Tree;
}

async function runWith(
  fileSystem: PlanFileSystem,
  runGit: GitRunner,
  argv: readonly string[],
  closed: readonly string[] = [],
): Promise<Run> {
  const written: Record<string, string> = {};
  const result = await runPlansCommand({
    argv,
    cwd: '/repo',
    mint: MINT,
    runGit,
    fileSystem: {
      ...fileSystem,
      writeFile: async (file, text) => {
        if (closed.includes(withSlashes(file))) {
          throw Object.assign(new Error('permission denied'), { code: 'EACCES' });
        }
        written[withSlashes(file)] = text;
      },
    },
  });
  return { ...result, errors: result.errors.map(withSlashes), written };
}

const runPlans = async (files: Tree, ...argv: readonly string[]): Promise<Run> =>
  runWith(treeOf({ ...lists, ...files }), noPlansBefore(files), argv);

describe('the check of plans', () => {
  it('prints a broken rule with its file and its part, gives no answer, and ends with 1', async () => {
    const files = {
      ...ontologyTree,
      ...plans,
      '/plans/work-plan.md': workPlanText({ proofKind: 'reading' }),
    };

    expect(await runPlans(files, '--root', 'alpha=/plans')).toStrictEqual({
      exitCode: 1,
      output: [
        'alpha = /plans',
        'alpha: read with alpha, beta',
        ...comparedWithMain('alpha'),
        '',
        'Errors (1)',
        '- Write the terms (alpha/plans/work-plan.md) at 01900000-0000-7000-8000-000000000004: proof-kind: the kind of a proof is test [kind]',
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
        '/plans/work-plan.md': workPlanText({ proofKind: 'reading' }),
        [`${IN}/queries/answers/without-an-agreement.rq`]: `PREFIX plan: <https://terms.example.org/planning#>
SELECT ?plan ?title ("maintenance" AS ?kind) ("open" AS ?state) (?plan AS ?thing) (?title AS ?thingTitle) (false AS ?covered)
WHERE { ?plan a plan:DeliveryPlan ; plan:title ?title }`,
      },
      '--root',
      'alpha=/plans',
    );

    expect(exitCode).toBe(1);
    expect(output.slice(-3)).toStrictEqual([
      'Goes ahead without an agreement of its own (1)',
      '- The terms (alpha/plans/delivery-plan.md): maintenance, open. It restores The terms (alpha/plans/delivery-plan.md)',
      'A plan with an error may be missing from this list, or be on it although it is refused.',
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
        'In progress (1)',
        '- The terms (alpha/plans/delivery-plan.md): 1 open, 0 done, 0 stopped',
        '',
        'Ready (1)',
        '- Write the terms (alpha/plans/work-plan.md)',
        '',
        'Not ready (0)',
        'none',
        '',
        'Stated with nobody acting (0)',
        'none',
        '',
        'Yielded (0)',
        'none',
        '',
        'Proofs that nobody writes yet (1)',
        '- The terms (alpha/plans/delivery-plan.md): it is proved by `alpha/tests/a.test.ts`, which is not there',
        '',
        'Goes ahead without an agreement of its own (0)',
        'none',
        '',
        'What serves what (2)',
        '- The terms (alpha/plans/delivery-plan.md)',
        '  - Write the terms (alpha/plans/work-plan.md)',
      ],
    });
  });

  it('gives the rules the time that it was started at', async () => {
    const files = {
      ...ontologyTree,
      ...plans,
      '/plans/work-plan.md': workPlanText({ agreedAt: '2026-01-03T09:00:00Z' }),
    };

    const { exitCode, output } = await runPlans(files, '--root', 'alpha=/plans');

    expect(exitCode).toBe(1);
    expect(output).toContain(
      '- Write the terms (alpha/plans/work-plan.md): agreed-later: it is agreed at a time that is still to come',
    );
  });

  it('says that no rule was run when a file cannot be read', async () => {
    const files = { ...ontologyTree, ...plans, '/plans/work-plan.md': 'no front matter' };

    const { exitCode, output } = await runPlans(files, '--root', 'alpha=/plans');

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toMatch(
      /- alpha\/plans\/work-plan\.md: no-front-matter: .*\n\nNo rule was run, and which work is ready is not known\.$/u,
    );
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
      '/records/other.md': 'no record',
    };

    const { output } = await runPlans(
      files,
      '--root',
      'alpha=/plans',
      '--records',
      'alpha=/records',
    );

    expect(output.join('\n')).toContain('- alpha/records/hours.md: ');
    expect(output.join('\n')).not.toContain('other.md');
  });

  it('tells the fault of a record from that of a plan with the same path in its own folder', async () => {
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
    expect(output).toContain('- The terms (alpha/plans/delivery-plan.md): has-path: it has a path');
  });

  it('names each root as it was given, and every file in them that cannot be read, at once', async () => {
    const files = { ...ontologyTree, '/one/a.md': 'no front matter', '/two/b.md': 'nor here' };

    const { output } = await runPlans(files, '--root', 'beta=/two', '--root', 'alpha=../one');

    expect(output.slice(0, 12)).toStrictEqual([
      'alpha = ../one',
      'beta = /two',
      'alpha: read with alpha, beta',
      'beta: read with alpha, beta',
      ...comparedWithMain('alpha'),
      ...comparedWithMain('beta'),
      '',
      'Errors (2)',
      expect.stringMatching(/^- alpha\/one\/a\.md: no-front-matter: /u),
      expect.stringMatching(/^- beta\/two\/b\.md: no-front-matter: /u),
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
      '/plans/work-plan.md': workPlanText({ proofKind: 'reading' }),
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
    const files = { ...ontologyTree, '/repo/.agent/plans/tiers/bad.md': 'no front matter' };

    const { output } = await runPlans(files);

    expect(output[0]).toBe('open-curriculum-ecosystem = .agent/plans/tiers');
    expect(output.join('\n')).toMatch(
      /^- open-curriculum-ecosystem\/\.agent\/plans\/tiers\/bad\.md: no-front-matter/mu,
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
      'a root that holds a file with another ending',
      { ...all, '/plans/late.txt': deliveryPlanText },
      ROOT,
      'stray-file: /plans/late.txt ',
    ],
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
      'stray-file: odd.rq ',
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

  it('ends with 2 where git does not have the commit to compare with', async () => {
    const { exitCode, errors } = await runWith(treeOf({ ...lists, ...all }), noCommit(all), ROOT);

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(
      /^no-main-branch: .*git fetch origin.*no remote.*`--against main`.*no commit yet, make the first one/u,
    );
  });
});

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
