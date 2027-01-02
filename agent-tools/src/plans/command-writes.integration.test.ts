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
import { PLAN_PREFIXES } from './test-helpers/turtle-samples.js';
import { treeOf, withNoDrive, withSlashes } from './test-helpers/tree.js';
import { PLAN } from './vocabulary.js';

const IN = `/repo/${ONTOLOGY}`;

/** What the command says of the version that it writes into this ontology. */
const versionIn = async (files: Tree): Promise<string> =>
  (await runPlans(files, '--stamp-ontology')).output.join();

/** The ontology, in which a version is an address, as in the real one. */
const withVersions: Tree = {
  ...ontologyTree,
  [`${IN}/context.jsonld`]: (ontologyTree[`${IN}/context.jsonld`] ?? '').replace(
    `"version":"${PLAN}hasVersion"`,
    `"version":{"@id":"${PLAN}hasVersion","@type":"@id"}`,
  ),
};

/** A plan that has no version yet. Its id ends in this digit. */
const newPlan = (end: number, more = ''): string => `${PLAN_PREFIXES}
:01900000-0000-7000-8000-00000000000${String(end)} a p:WorkPlan ;
  p:title "Caf\u00E9"${more} .
`;

describe('what the command writes', () => {
  it('puts a version into a new plan, and leaves one alone that has its version', async () => {
    const first = await runPlans(
      { ...withVersions, '/plans/a.ttl': newPlan(1) },
      '--stamp',
      '--root',
      'alpha=/plans',
    );
    const second = await runPlans(
      { ...withVersions, ...first.written },
      '--stamp',
      '--root',
      'alpha=/plans',
    );

    expect(first.output).toStrictEqual([
      'alpha: read with alpha, beta',
      'Stamped 1 of 1 plans',
      '- alpha/plans/a.ttl',
    ]);
    expect(first.written['/plans/a.ttl']).toMatch(/hasVersion>? [^ ]*[0-9a-f-]{36}/u);
    expect(second).toMatchObject({
      output: ['alpha: read with alpha, beta', 'Stamped 0 of 1 plans'],
      written: {},
    });
  });

  it('names each plan that it cannot stamp, with the cause and the line, and ends with 1', async () => {
    const files = {
      ...ontologyTree,
      '/plans/a.ttl': newPlan(1),
      '/plans/b.ttl': 'a b',
      '/plans/c.ttl': newPlan(3, ' ; p:colour "red"'),
    };

    const { exitCode, output, written } = await runPlans(
      files,
      '--stamp',
      '--root',
      'alpha=/plans',
    );

    expect({ exitCode, written: Object.keys(written) }).toStrictEqual({
      exitCode: 1,
      written: ['/plans/a.ttl'],
    });
    expect(output).toStrictEqual([
      'alpha: read with alpha, beta',
      'Stamped 1 of 3 plans',
      '- alpha/plans/a.ttl',
      '',
      'Not stamped (2)',
      expect.stringMatching(/^- alpha\/plans\/b\.ttl: bad-turtle: .*line 1/iu),
      '- alpha/plans/c.ttl: unknown-key: colour is not a field here.',
    ]);
  });

  it('goes on past a plan that cannot be written, and names what was written and what was not', async () => {
    const files = {
      ...ontologyTree,
      '/plans/a.ttl': newPlan(1),
      '/plans/b.ttl': newPlan(2),
      '/plans/c.ttl': newPlan(3),
    };
    const argv = ['--stamp', '--root', 'alpha=/plans'];

    const { written, ...ended } = await runWith(
      treeOf({ ...lists, ...files }),
      noPlansBefore(files),
      argv,
      ['/plans/b.ttl'],
    );

    expect(Object.keys(written)).toStrictEqual(['/plans/a.ttl', '/plans/c.ttl']);
    expect(ended).toStrictEqual({
      exitCode: 2,
      output: [
        'alpha: read with alpha, beta',
        'Stamped 2 of 3 plans',
        '- alpha/plans/a.ttl',
        '- alpha/plans/c.ttl',
        '',
        'Not stamped (1)',
        '- alpha/plans/b.ttl: unwritable: It could not be written (EACCES), and is as it was.',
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
    const files = {
      ...ontologyTree,
      '/docs/a.ttl': newPlan(1),
      '/records/non-compliant-plans/b.md': '---\ntype: WorkPlan\n---\n',
      '/plans/.DS_Store': 'left by macOS',
      '/.agent/plans/repositories.json': JSON.stringify({
        read_with: ['alpha'],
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
      written: ['/docs/a.ttl'],
    });
    expect(output).toStrictEqual([
      'alpha: read with alpha',
      'alpha: passed over, 1 page in records/non-compliant-plans/',
      'Stamped 1 of 1 plans',
      '- alpha/docs/a.ttl',
    ]);
  });

  it.each<[string, string, readonly string[]]>([
    ['the check', '/plans/a.ttl', []],
    ['the stamp', '/plans/a.ttl', ['--stamp']],
    ['the stamp, elsewhere in the checkout', '/docs/a.ttl', ['--stamp']],
  ])('leaves alone a file that is not UTF-8, which %s names', async (_, latin, flags) => {
    const text = newPlan(1);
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

    const { exitCode, output, written } = await runWith(fileSystem, noPlansBefore(files), argv);

    expect(exitCode).toBe(1);
    expect(Object.keys(written)).not.toContain(latin);
    expect(withNoDrive(output.join('\n'))).toContain(`not-utf-8: ${latin} is not saved as UTF-8`);
  });

  it('keeps every letter of a plan that is UTF-8', async () => {
    const text = newPlan(1);
    const files = { ...ontologyTree, '/plans/a.ttl': text };
    const { written } = await runPlans(files, '--stamp', '--root', 'alpha=/plans');

    expect(written['/plans/a.ttl']).toContain('p:title "Caf\u00E9"');
  });

  it('stamps nothing where no checkout holds the folder, as nothing is checked there', async () => {
    const files = { ...ontologyTree, '/plans/a.ttl': newPlan(1) };
    const run = await runWith(treeOf(files), () => err(new Error('no checkout')), [
      '--stamp',
      '--root',
      'alpha=/plans',
    ]);

    expect(run).toMatchObject({ exitCode: 2, output: [], written: {} });
    expect(run.errors.join('\n')).toMatch(/^no-checkout: \/plans is in no checkout of git/u);
  });

  it('names a plan that is Markdown, in the README of the folder of plans too, and stamps the others', async () => {
    const page = '---\nid: new\ntype: WorkPlan\n---\n';
    const files = { ...ontologyTree, '/plans/README.md': page, '/plans/a.ttl': newPlan(1) };
    const { exitCode, output, written } = await runPlans(
      files,
      '--stamp',
      '--root',
      'alpha=/plans',
    );

    expect(exitCode).toBe(1);
    expect(Object.keys(written)).toStrictEqual(['/plans/a.ttl']);
    expect(output.join('\n')).toMatch(/^- alpha\/plans\/README\.md: plan-not-turtle: /mu);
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

  it('is a delivery plan that is named, with its checkpoints, its stage and its pull request', async () => {
    expect(numbered(await textOf('delivery-plan'))).toBe(`:1
  a p:DeliveryPlan ;
  p:hasVersion v:new ;
  p:title "" ;
  p:state p:named ;
  p:workKind p:newWork ;
  p:hasStoppingCriterion :2 ;
  p:hasCheckpoint :3,
    :4,
    :5 ;
  p:hasStage :6 .

:2
  p:place 1 .

:7
  a p:Entry ;
  p:place 1 ;
  p:text "" ;
  p:entryOf :2 ;
  p:ofField p:text ;
  p:readAs p:asStop .

:3
  p:place 1 ;
  p:checkpointKind p:tripwire ;
  p:limitedBy :8 .

:8
  p:toStoppingCriterion :2 .

:4
  p:place 2 ;
  p:checkpointKind p:afterFirstWorkPlan .

:5
  p:place 3 ;
  p:checkpointKind p:beforePullRequest ;
  p:comesBefore :9 .

:9
  p:toPullRequest :10 .

:6
  p:place 1 ;
  p:hasPullRequest :10 .

:10
  p:place 1 .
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

  it('names each link that a delivery plan lacks, those of its checkpoints and its stage too', async () => {
    const { output } = await start('delivery-plan');

    expect(output.filter((line) => /^- `p:\S+`, with /u.test(line))).toStrictEqual([
      expect.stringMatching(/^- `p:serves`, with `p:toPlan`: .*strategic plan/u),
      expect.stringMatching(/^- `p:advances`, with `p:toCriterion`: .*strategic plan/u),
      expect.stringMatching(
        /^- `p:comesAfter`, with `p:toPlan`: in the checkpoint `p:afterFirstWorkPlan`, .*first work plan.*--new work-plan/u,
      ),
      expect.stringMatching(
        /^- `p:carries`, with `p:toPlan`: in the pull request, .*first work plan.*--new work-plan/u,
      ),
    ]);
    expect(output.join('\n')).not.toContain('`p:place`');
    expect(output.join('\n')).not.toContain('p:hasAgreement');
  });

  it('names the repository of a vision, its agreement, and no plan above', async () => {
    const print = (await start('vision')).output.join('\n');

    expect(print).toMatch(/- `p:visionOf`: .*repository.*`pnpm agent-tools:plans --ids 1`/u);
    expect(print).toMatch(/human engineer's own answer.*\n- `p:hasAgreement`$/mu);
    expect(print).toMatch(/No plan above is missing/u);
    expect(print).not.toContain('p:toPlan');
  });

  it('says that a gain which has not happened yet has another term', async () => {
    const print = (await start('strategic-plan', 0, strategicPlanTemplate)).output.join('\n');

    expect(print).toMatch(/`p:text`, of `p:happened`, or of `p:notYet` /u);
  });

  it.each([
    [
      'strategic-plan',
      /^It starts as `p:state p:sketch`.* no delivery plan of it starts until .*`p:active`/mu,
    ],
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
