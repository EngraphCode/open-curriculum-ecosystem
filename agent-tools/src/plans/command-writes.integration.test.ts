/** Proves, from source, what the plans command writes, over a tree in memory. */

import { err } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import type { PlanFileSystem } from './file-system.js';
import { ONTOLOGY, ontologyTree } from './test-helpers/ontology-tree.js';
import {
  idsIn,
  numbered,
  ontologyOfTemplates,
  planTemplates,
  strategicPlanTemplate,
} from './test-helpers/plan-templates.js';
import {
  lists,
  mintFrom,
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

describe('a new plan from the template of its level', () => {
  const files = { ...lists, ...ontologyTree, ...planTemplates };
  const start = async (level: string, first = 0, more: Tree = {}) =>
    runWith(
      treeOf({ ...files, ...more }),
      noPlansBefore(files),
      ['--new', level, '/plans/new.ttl'],
      [],
      mintFrom(first),
    );
  const textOf = async (level: string, first = 0): Promise<string> =>
    (await start(level, first)).written['/plans/new.ttl'] ?? '';

  it('has ids of its own in each run, with the same things and links inside', async () => {
    const one = await textOf('work-plan');
    const other = await textOf('work-plan', 1000);
    const all = [one, other, ...Object.values(planTemplates)].flatMap(idsIn);
    const shared = idsIn(one).filter((id) => all.indexOf(id) !== all.lastIndexOf(id));

    expect(idsIn(one)).toHaveLength(6);
    expect(shared).toStrictEqual([]);
    expect(idsIn(other).filter((id) => all.indexOf(id) !== all.lastIndexOf(id))).toStrictEqual([]);
    expect(numbered(other)).toBe(numbered(one));
  });

  it('keeps the structure of a work plan, and no word, path, number or link of the example', async () => {
    expect(numbered(await textOf('work-plan'))).toBe(`:1
  a p:WorkPlan ;
  p:hasVersion v:new ;
  p:title "" ;
  p:state p:open ;
  p:hasDecision :2 ;
  p:hasCriterion :3 ;
  p:hasGain :4 .

:2
  p:place 1 ;
  p:question "" .

:3
  p:place 1 ;
  p:hasProof :5 .

:5
  p:proofKind p:test .

:6
  a p:Entry ;
  p:place 1 ;
  p:text "" ;
  p:entryOf :5 ;
  p:ofField p:shows ;
  p:readAs p:asProof .

:4
  a p:Gain ;
  p:place 1 ;
  p:who "" .
`);
  });

  it('is a delivery plan that is named, with no checkpoint and no stage', async () => {
    expect(numbered(await textOf('delivery-plan'))).toBe(`:1
  a p:DeliveryPlan ;
  p:hasVersion v:new ;
  p:title "" ;
  p:state p:named ;
  p:workKind p:newWork ;
  p:hasStoppingCriterion :2 .

:2
  p:place 1 .

:3
  a p:Entry ;
  p:place 1 ;
  p:text "" ;
  p:entryOf :2 ;
  p:ofField p:text ;
  p:readAs p:asStop .
`);
  });

  it('is a vision that nobody has agreed to', async () => {
    expect(numbered(await textOf('vision'))).toBe(`:1
  a p:Vision ;
  p:hasVersion v:new ;
  p:title "" .

:2
  a p:Entry ;
  p:place 1 ;
  p:text "" ;
  p:entryOf :1 ;
  p:ofField p:theVision .

:3
  a p:Entry ;
  p:place 2 ;
  p:text "" ;
  p:entryOf :1 ;
  p:ofField p:theVision ;
  p:layoutBefore " " .
`);
  });

  it('comes with the name of everything that is missing, and of each kind that was kept', async () => {
    const { exitCode, output } = await start('work-plan');
    const named = output.filter((line) => line.startsWith('- '));

    expect(exitCode).toBe(0);
    expect(named).toStrictEqual([
      '- line 8: `p:title`',
      '- line 16: `p:question`',
      '- line 28: `p:text`, of `p:shows`, kept as `p:readAs p:asProof`, to confirm or to change',
      '- line 36: `p:who`',
      expect.stringMatching(/^- `p:serves`, with `p:toPlan`: .*delivery plan/u),
      '- `p:writes`',
      '- `p:findsFirst`, with `p:path`',
      '- `p:hasProof`, with `p:runs`',
      '- `p:estimateMinutes`',
      '- line 23: `p:proofKind p:test`',
      '- `pnpm agent-tools:plans --stamp`',
      '- `pnpm agent-tools:plans`',
    ]);
  });

  it('says that each empty text has to be filled in, and that the check does not find every one', async () => {
    const [first] = (await start('vision')).output;

    expect(first).toBe(
      'Wrote /plans/new.ttl, a new `p:Vision` with ids of its own. Each empty text named below has to be filled in or taken out, and the check does not find every one that is left empty.',
    );
  });

  it('names beside an empty text the kind that it keeps, and none where it has none', async () => {
    const ofDelivery = (await start('delivery-plan')).output;
    const ofVision = (await start('vision')).output;

    expect(ofDelivery.filter((line) => line.includes('`p:text`, of'))).toStrictEqual([
      expect.stringMatching(
        /, of `p:text`, kept as `p:readAs p:asStop`, to confirm or to change$/u,
      ),
    ]);
    expect(ofVision.filter((line) => line.includes('`p:text`, of'))).toStrictEqual([
      expect.stringMatching(/, of `p:theVision`$/u),
      expect.stringMatching(/, of `p:theVision`$/u),
    ]);
  });

  it('names the criterion that a delivery plan advances, and says when its stages come', async () => {
    const print = (await start('delivery-plan')).output.join('\n');

    expect(print).toMatch(/- `p:serves`, with `p:toPlan`: .*strategic plan/u);
    expect(print).toMatch(/- `p:advances`, with `p:toCriterion`: /u);
    expect(print).toMatch(/`p:hasCheckpoint` and `p:hasStage`/u);
    expect(print).toContain('- `p:place`');
  });

  it('names the repository of a vision, and no plan above', async () => {
    const print = (await start('vision')).output.join('\n');

    expect(print).toMatch(/- `p:visionOf`: .*repository.*`pnpm agent-tools:plans --ids 1`/u);
    expect(print).toMatch(/No plan above is missing/u);
    expect(print).not.toMatch(/p:toPlan|p:hasStage/u);
  });

  it('says that a gain which has not happened yet has another term', async () => {
    const print = (await start('strategic-plan', 0, strategicPlanTemplate)).output.join('\n');

    expect(print).toMatch(/`p:text`, of `p:happened`, or of `p:notYet` /u);
  });

  it.each([
    ['strategic-plan', /^It starts as `p:state p:sketch`.* no delivery plans until .*`p:active`/mu],
    ['delivery-plan', /^It starts as `p:state p:named`/mu],
    ['work-plan', /^It starts as `p:state p:open`/mu],
  ])('says in which state a %s starts', async (level, said) => {
    expect((await start(level, 0, strategicPlanTemplate)).output.join('\n')).toMatch(said);
  });

  it('speaks of no state where the level has none', async () => {
    expect((await start('vision')).output.join('\n')).not.toContain('p:state');
  });

  it.each(['vision', 'delivery-plan', 'work-plan'])(
    'is refused by the check, and by the stamp, as long as a %s is not filled in',
    async (level) => {
      const root = ['--root', 'alpha=/plans'];
      const made = { ...ontologyOfTemplates, ...(await start(level)).written };
      const checked = await runPlans(made, ...root);

      expect(checked).toMatchObject({ exitCode: 1, errors: [] });
      expect(checked.output.join('\n')).toContain('alpha/plans/new.ttl: bad-value: title ');
      expect(await runPlans(made, '--stamp', ...root)).toMatchObject({ exitCode: 1, written: {} });
    },
  );

  it('does not take the place of a file that is there', async () => {
    const run = await start('work-plan', 0, { '/plans/new.ttl': 'Mine.' });

    expect(run).toMatchObject({ exitCode: 2, output: [], written: {} });
    expect(run.errors.join('\n')).toMatch(/^already-there: \/plans\/new\.ttl/u);
  });

  it('may be there in part where the disk fails midway, and the message says so', async () => {
    const run = await runWith(
      treeOf(files),
      noPlansBefore(files),
      ['--new', 'work-plan', '/plans/new.ttl'],
      ['/plans/new.ttl'],
    );

    expect(run).toMatchObject({ exitCode: 2, output: [], written: {} });
    expect(run.errors.join('\n')).toMatch(
      /^unwritable: \/plans\/new\.ttl: .*\(EACCES\), and may be there in part\..*take it out before you try again/u,
    );
  });

  it('is not made where there is no template of its level', async () => {
    const run = await start('job-card');

    expect(run).toMatchObject({ exitCode: 2, output: [], written: {} });
    expect(run.errors.join('\n')).toMatch(/^no-template: .*`p:JobCard`/u);
  });

  it.each([
    ['a level that is none', ['--new', 'plan', 'a.ttl']],
    ['no level and no file', ['--new']],
    ['no file', ['--new', 'work-plan']],
    ['an option in the place of the file', ['--new', 'work-plan', '--stamp']],
    ['another option beside it', ['--new', 'work-plan', 'a.ttl', '--stamp']],
    ['another option before it', ['--ids', '3', '--new', 'work-plan', 'a.ttl']],
    ['a second file', ['--new', 'work-plan', 'a.ttl', 'b.ttl']],
  ])('is not made where the command is given %s', async (_, argv) => {
    const run = await runPlans({ ...ontologyTree, ...planTemplates }, ...argv);

    expect(run).toMatchObject({ exitCode: 2, output: [], written: {} });
    expect(run.errors.join('\n')).toMatch(/^Invalid flags: /u);
  });
});
