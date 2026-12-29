/** Proves, from source and over a tree in memory, what today's plans are compared with, and that no plan of main goes unread in silence. */

import { ok, type Result } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import type { GitRunner } from '../coordination/git.js';
import type { CommandResult } from './command-result.js';
import { runPlansCommand } from './command.js';
import { endedWith, gitOver, type GitTree } from './test-helpers/git.js';
import { ontologyTree } from './test-helpers/ontology-tree.js';
import { deliveryPlanText, NOW, WORK_PLAN, workPlanText } from './test-helpers/samples.js';
import { treeOf, withSlashes } from './test-helpers/tree.js';
import { PLAN, RULE_BASE } from './vocabulary.js';

type Tree = Readonly<Record<string, string>>;

const LISTS = '.agent/plans/repositories.json';
const TIERS = '.agent/plans/tiers';
const SHAPES = '/repo/.agent/ontologies/planning/shapes';
const RULES = '/repo/.agent/ontologies/planning/queries/rules';
const OTHER_ID = '01900000-0000-7000-8000-0000000000aa';

const listsWith = (notReal: readonly string[]): string =>
  JSON.stringify({
    read_with: ['alpha'],
    left_to_another_check: [],
    not_real: notReal.map((folder) => ({ folder, reason: 'invented for a guide' })),
  });

/** A rule that is broken wherever the id that a plan had is known, and says which it was. */
const TELLS_ID = `@prefix sh: <http://www.w3.org/ns/shacl#> .
@prefix plan: <https://example.org/oce/planning#> .
@prefix rule: <${RULE_BASE}> .
rule:had-id a sh:NodeShape ; sh:targetClass plan:WorkPlan ; sh:property rule:had-this-id .
rule:had-this-id a sh:PropertyShape ; sh:path plan:idBefore ;
  sh:not [ sh:hasValue "${WORK_PLAN}" ] ; sh:message "it had this id" .
`;

/** A rule that refuses each repository that stands at main, to show what a rule can see. */
const AT_MAIN_ASKED = `
PREFIX plan: <${PLAN}>
PREFIX sh: <http://www.w3.org/ns/shacl#>
SELECT ?subject (sh:Violation AS ?severity) ?message
WHERE { ?subject plan:readsAtMain ?message }
`;

const asOnMain: Tree = {
  [LISTS]: listsWith([]),
  [`${TIERS}/delivery-plan.md`]: deliveryPlanText,
  [`${TIERS}/work-plan.md`]: workPlanText(),
};

const inAlpha = (tree: Tree): Tree =>
  Object.fromEntries(Object.entries(tree).map(([file, text]) => [`/alpha/${file}`, text]));

interface Setting extends Pick<GitTree, 'moved' | 'says'> {
  readonly against?: string;
  /** The text of more rules, each by the name of its file. */
  readonly rules?: Tree;
  readonly today?: Tree;
  readonly onMain?: Tree;
  readonly watch?: (args: readonly string[]) => void;
}

/** The files of main but one. */
const mainWithout = (gone: string): Tree =>
  Object.fromEntries(Object.entries(asOnMain).filter(([file]) => file !== gone));

/** Run over `alpha`, with these files today and those on main. */
async function run({
  today = asOnMain,
  onMain = asOnMain,
  watch = () => undefined,
  against = 'origin/main',
  rules = {},
  ...git
}: Setting): Promise<CommandResult> {
  const queries: Tree = Object.fromEntries(
    Object.entries(rules).map(([name, text]) => [`${RULES}/${name}`, text]),
  );
  const files = {
    ...ontologyTree,
    [`${SHAPES}/had-id.ttl`]: TELLS_ID,
    ...queries,
    ...inAlpha(today),
  };
  const runs = gitOver({ tops: ['/alpha/'], files, onMain, ...git });
  const runGit: GitRunner = (args, cwd, input) => {
    watch(args);
    return runs(args, cwd, input);
  };
  const result = await runPlansCommand({
    argv: ['--root', `alpha=/alpha/${TIERS}`, '--against', against],
    cwd: '/repo',
    mint: { now: Date.parse(NOW), digits: (count) => '0'.repeat(count) },
    fileSystem: { ...treeOf(files), writeFile: async () => undefined },
    runGit,
  });
  return { ...result, errors: result.errors.map(withSlashes) };
}

/** The commit whose files are read as those of main. */
async function comparedWith(says: Setting['says'], against?: string): Promise<readonly string[]> {
  const commits: string[] = [];
  const { errors } = await run({
    says,
    ...(against !== undefined && { against }),
    watch: (args) => {
      if (args[0] === 'ls-tree') {
        commits.push(args.at(-1) ?? '');
      }
    },
  });
  expect(errors).toStrictEqual([]);
  return commits;
}

const AT_MAIN = { 'merge-base': ok('head\n') };
const ON_MAIN = { ...AT_MAIN, 'origin/main^{commit}': ok('head\n'), HEAD: ok('refs/heads/main\n') };
const DETACHED = { ...ON_MAIN, HEAD: ok('HEAD\n') };

describe('a repository that stands at main', () => {
  it.each<[string, Setting['says'], readonly string[]]>([
    ['is told to the rules', ON_MAIN, ['- all plans: at-main-asked: alpha']],
    ['is not one on a branch', {}, []],
    ['is not one on a branch with no commit yet', AT_MAIN, []],
  ])('%s', async (_, says, said) => {
    const { output } = await run({ says, rules: { 'at-main-asked.rq': AT_MAIN_ASKED } });

    expect(output.filter((line) => line.includes('at-main-asked'))).toStrictEqual(said);
  });
});

describe('the commit of main that plans are compared with', () => {
  it.each<[string, Setting['says'], string]>([
    ['on a branch, where it left main', {}, 'base'],
    [
      'on a branch with no commit yet, the one it was cut from, since its files may differ from that',
      AT_MAIN,
      'head',
    ],
    ['on main itself, the one before the merge', ON_MAIN, 'first'],
    ['with a commit of main checked out, the one before that', DETACHED, 'first'],
    [
      'on main after a commit that is no merge, the one before it',
      { ...ON_MAIN, 'rev-list': ok('head only\n') },
      'only',
    ],
  ])('is, %s', async (_, says, commit) => {
    expect(await comparedWith(says)).toStrictEqual([commit]);
  });

  it.each<[string, string, string]>([
    ['refs/remotes/origin/main', 'refs/remotes/origin/main\n', 'first'],
    ['remotes/origin/main', 'refs/remotes/origin/main\n', 'first'],
    ['refs/heads/main', 'refs/heads/main\n', 'first'],
    ['main', 'refs/heads/main\n', 'first'],
    ['HEAD', 'refs/heads/main\n', 'first'],
    ['origin/feature/main', 'refs/remotes/origin/feature/main\n', 'head'],
  ])(
    'is the one before the merge where %s names the branch that is checked out, since that branch is main itself',
    async (against, fullName, commit) => {
      const named = { [`${against}^{commit}`]: ok('head\n'), [against]: ok(fullName) };

      expect(
        await comparedWith({ ...AT_MAIN, HEAD: ok('refs/heads/main\n'), ...named }, against),
      ).toStrictEqual([commit]);
    },
  );

  it.each<[string, string]>([
    ['an id', '\n'],
    ['a tag', 'refs/tags/v1\n'],
  ])(
    'is refused where %s names the commit that is checked out, since that compares it with itself',
    async (_, fullName) => {
      const says = {
        ...AT_MAIN,
        HEAD: ok('refs/heads/work\n'),
        'abc^{commit}': ok('head\n'),
        abc: ok(fullName),
      };
      const { exitCode, errors } = await run({ says, against: 'abc' });

      expect(exitCode).toBe(2);
      expect(errors.join('\n')).toMatch(
        /^compared-with-itself: abc names the commit that is checked out in .*with itself.*--against.*cut from.*before the merge/u,
      );
    },
  );

  it('is none where main begins with the commit that is checked out', async () => {
    expect(await comparedWith({ ...ON_MAIN, 'rev-list': ok('head\n') })).toStrictEqual([]);
  });

  it.each<[string, Setting['says'], RegExp]>([
    [
      'main is not there',
      { 'origin/main^{commit}': endedWith(128) },
      /^no-main-branch: .*git fetch origin.*no remote.*`--against main`.*no commit yet, make the first one/u,
    ],
    [
      'the clone is shallow',
      { '--is-shallow-repository': ok('true\n') },
      /^shallow-clone: .*--unshallow.*fetch-depth: 0/u,
    ],
    [
      'nothing is in common with main',
      { 'merge-base': endedWith(1) },
      /^no-merge-base: .*--against/u,
    ],
    [
      'the branch left main at two commits',
      { 'merge-base': ok('one\ntwo\n') },
      /^many-merge-bases: .*Merge origin\/main into the branch/u,
    ],
    [
      'main merged two branches at once',
      { ...ON_MAIN, 'rev-list': ok('head first second third\n') },
      /^many-parents: .*--against/u,
    ],
  ])('is refused where %s, with what to do', async (_, says, said) => {
    const { exitCode, errors } = await run({ says });

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(said);
  });

  it.each<[string, Setting['says']]>([
    ['whether the clone is whole', { '--is-shallow-repository': endedWith(128) }],
    ['which commit is checked out', { 'HEAD^{commit}': endedWith(128) }],
    ['where the branch left main', { 'merge-base': endedWith(128) }],
    ['which branch is checked out', { ...AT_MAIN, '--symbolic-full-name': endedWith(128) }],
    ['what was merged', { ...ON_MAIN, 'rev-list': endedWith(128) }],
    ['which files main had', { 'ls-tree': endedWith(128) }],
    ['what changed since', { diff: endedWith(128) }],
  ])('is refused where git fails to say %s', async (_, says) => {
    const { exitCode, errors } = await run({ says });

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(/^main-not-read: .*git status/u);
  });
});

const work = `${TIERS}/work-plan.md`;
const outside = 'docs/pages/work-plan.md';
const hadId = (path: string): string => `(alpha/${path}): had-this-id: it had this id`;

describe('the print', () => {
  it('says which commit the plans were compared with', async () => {
    const { output } = await run({});

    expect(output).toContain('alpha: compared with main as it stood at base');
    expect(output.join('\n')).not.toMatch(/today's (?:form|lists)/u);
  });

  it('says that nothing was compared where main begins with the commit that is checked out', async () => {
    const { output } = await run({ says: { ...ON_MAIN, 'rev-list': ok('head\n') } });

    expect(output.join('\n')).toMatch(/^alpha: compared with nothing/mu);
  });

  it('says that the lists of today were used where main has none', async () => {
    const { output } = await run({ onMain: mainWithout(LISTS) });

    expect(output.join('\n')).toMatch(/^alpha: main has no .*repositories\.json there/mu);
  });
});

describe('the id that a plan had on main', () => {
  it.each<[string, Setting, string]>([
    ['as it stands', {}, work],
    [
      'where it stood in quotes',
      { onMain: { ...asOnMain, [work]: workPlanText().replace(WORK_PLAN, `"${WORK_PLAN}"`) } },
      work,
    ],
    [
      'where another line of the page starts as an id does',
      { onMain: { ...asOnMain, [work]: workPlanText().replace('id: ', '# a note\nid: ') } },
      work,
    ],
    [
      'where the plan was moved',
      {
        today: { ...asOnMain, [work]: '', [`${TIERS}/new/plan.md`]: workPlanText() },
        moved: { [work]: `${TIERS}/new/plan.md` },
      },
      `${TIERS}/new/plan.md`,
    ],
    [
      'where the plan lies outside the folder of plans',
      { today: { ...asOnMain, [work]: '', [outside]: workPlanText() }, moved: { [work]: outside } },
      outside,
    ],
  ])('is known %s', async (_, { today, ...setting }, path) => {
    const there = Object.fromEntries(
      Object.entries(today ?? asOnMain).filter(([, text]) => text !== ''),
    );
    const { output, errors } = await run({ ...setting, today: there });

    expect(errors).toStrictEqual([]);
    expect(output.join('\n')).toContain(hadId(path));
  });

  it('is that of main also where git does not say that the file has changed', async () => {
    const today = { ...asOnMain, [work]: workPlanText().replace(WORK_PLAN, OTHER_ID) };
    const { output } = await run({ today, says: { diff: ok('') } });

    expect(output.join('\n')).toContain(hadId(work));
  });

  it('is none for a plan that main did not have', async () => {
    const { exitCode } = await run({ onMain: mainWithout(work) });

    expect(exitCode).toBe(0);
  });
});

describe('the place of a plan on main', () => {
  const MOVED = `PREFIX plan: <https://example.org/oce/planning#>
PREFIX sh: <http://www.w3.org/ns/shacl#>
SELECT ?subject (sh:Violation AS ?severity) (CONCAT("it was at ", ?was) AS ?message) WHERE {
  ?subject plan:filePath ?is . GRAPH plan:onMain { ?subject plan:filePath ?was } FILTER(?is != ?was)
}`;
  const rules = { 'moved.rq': MOVED };
  const lyingAt = (place: string): Tree => ({ ...mainWithout(work), [place]: workPlanText() });

  it.each<[string, Tree]>([
    ['in the folder of plans', asOnMain],
    ['outside it', lyingAt(outside)],
  ])('is the same for a plan that did not move, %s', async (_, tree) => {
    const { output, errors } = await run({ today: tree, onMain: tree, rules });

    expect(errors).toStrictEqual([]);
    expect(output.join('\n')).not.toContain('it was at');
  });

  it.each<[string, string, string, string]>([
    ['into the folder of plans', outside, work, '../../../docs/pages/work-plan.md'],
    ['out of it', work, outside, 'work-plan.md'],
    ['inside it', work, `${TIERS}/new/plan.md`, 'work-plan.md'],
  ])('is another for a plan that moved %s', async (_, before, now, was) => {
    const setting = { today: lyingAt(now), onMain: lyingAt(before), moved: { [before]: now } };
    const { output } = await run({ ...setting, rules });

    expect(output.join('\n')).toContain(`it was at ${was}`);
  });
});

describe('a plan on main', () => {
  it.each<[string, Tree, RegExp]>([
    ['has bad front matter', { [work]: '---\ntitle: [\n---\n' }, /work-plan\.md: /u],
    ['has no front matter', { [work]: 'only words' }, /work-plan\.md: /u],
    ['has no id', { [work]: workPlanText().replace(`id: ${WORK_PLAN}\n`, '') }, /work-plan\.md: /u],
    ['lies elsewhere and is broken', { [outside]: '---\ntype: WorkPlan\n' }, /docs\/pages/u],
    ['has a type that nobody knows', { [outside]: '---\ntype: Wrok\ncriteria: a\n---\n' }, /type/u],
    ['has the id of another', { [outside]: workPlanText() }, /is taken by/u],
  ])('is refused where it %s, also when today it is mended', async (_, more, said) => {
    const { exitCode, errors } = await run({ onMain: { ...asOnMain, ...more } });

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(
      /^unreadable-on-main: alpha: main at base .*To run the change that mends it, .*--against/u,
    );
    expect(errors.join('\n')).toMatch(said);
  });

  const old = workPlanText()
    .replace('title:', 'judged_by: somebody\ntitle:')
    .replace('---\n\n#', '---\n\n<b>Old</b>\n\n## Gone\n\nWords.\n\n#');

  it.each<[string, Tree, readonly string[]]>([
    [
      'has fields and a page of another form',
      { [work]: old },
      [
        `Write the terms (alpha/${work}) does not have today's form`,
        'judged_by is not a field here',
        'No plan has the heading "Gone"',
        'Compared as it was typed: Line 16: HTML is written here',
      ],
    ],
    [
      'has a type that nobody knows, and an id',
      { [work]: '', [outside]: workPlanText().replace('type: WorkPlan', 'type: Wrok') },
      [`(alpha/${outside}) does not have today's form`, 'type "Wrok"'],
    ],
    [
      'has no type, and an id',
      { [work]: '', [outside]: workPlanText().replace('type: WorkPlan\n', '') },
      ['it has `criteria`, which only a plan has, and no known `type`'],
    ],
  ])('is read as far as it goes where it %s, and the print names what', async (_, more, said) => {
    const onMain = Object.fromEntries(
      Object.entries({ ...asOnMain, ...more }).filter(([, text]) => text !== ''),
    );
    const moved = { [outside]: work };
    const { output, errors } = await run({ onMain, moved });
    const print = output.join('\n');

    expect(errors).toStrictEqual([]);
    expect(print).toContain('Errors (1)');
    expect(print).toContain(hadId(work));
    said.forEach((words) => {
      expect(print).toContain(words);
    });
  });

  it('is no measure for the plan here, whose fault is refused all the same', async () => {
    const both = { ...asOnMain, [work]: old };
    const { exitCode, output } = await run({ today: both, onMain: both });

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toContain('No rule was run');
  });

  it.each<[string, Result<string, Error>]>([
    ['fails', endedWith(128)],
    ['has no such content', ok('held-x missing\0')],
    ['says nothing', ok('')],
  ])('is refused where git gives no text of it, since it %s', async (_, said) => {
    const { exitCode, errors } = await run({
      says: { 'cat-file': said },
    });

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(/^main-not-read: git does not say what .* held at base/u);
  });

  it('is read whole beside a page of main that holds a null', async () => {
    const pages = { 'a.md': 'one\0two\n', 'b.md': '' };
    const { output, errors } = await run({ onMain: { ...pages, ...asOnMain } });

    expect(errors).toStrictEqual([]);
    expect(output.join('\n')).toContain(hadId(work));
  });

  it('may link to a plan that is in no file there, since that may be in another repository', async () => {
    const { errors } = await run({ onMain: mainWithout(`${TIERS}/delivery-plan.md`) });

    expect(errors).toStrictEqual([]);
  });

  it('is not read where the lists of main left its folder out, whatever today says', async () => {
    const drawn = { 'docs/drawn/a.md': '---\ntype: WorkPlan\n' };
    const { errors } = await run({
      onMain: { ...asOnMain, ...drawn, [LISTS]: listsWith(['docs/drawn/']) },
    });

    expect(errors).toStrictEqual([]);
  });

  it('is not read where main has no lists yet and those of today leave its folder out', async () => {
    const drawn = { 'docs/drawn/a.md': '---\ntype: WorkPlan\n' };
    const { errors, output } = await run({
      today: { ...asOnMain, ...drawn, [LISTS]: listsWith(['docs/drawn/']) },
      onMain: { ...mainWithout(LISTS), ...drawn },
    });

    expect(errors).toStrictEqual([]);
    expect(output.join('\n')).toContain('docs/drawn/: invented for a guide (main does not have');
  });

  it.each<[string, Setting]>([
    [
      'its folder is put on a list',
      {
        today: { ...asOnMain, 'docs/a.md': withOtherIds(), [LISTS]: listsWith(['docs/']) },
        onMain: { ...asOnMain, 'docs/a.md': withOtherIds() },
      },
    ],
    [
      'it is moved to a folder that was on one',
      {
        today: { ...asOnMain, 'docs/a.md': withOtherIds(), [LISTS]: listsWith(['docs/']) },
        onMain: { ...asOnMain, 'a.md': withOtherIds(), [LISTS]: listsWith(['docs/']) },
        moved: { 'a.md': 'docs/a.md' },
      },
    ],
  ])('is refused where %s, since nothing would say that it went', async (_, setting) => {
    const { exitCode, errors } = await run(setting);

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(/^hidden-plan: alpha: .*docs\/a\.md.*Take the entry out/u);
  });

  it.each(['{}', '{'])('is refused where the lists on main are %s', async (text) => {
    const { exitCode, errors } = await run({ onMain: { ...asOnMain, [LISTS]: text } });

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(/^bad-lists-on-main: .*--against/su);
  });
});

function withOtherIds(): string {
  return deliveryPlanText.replace(/^id: .*$/mu, `id: ${OTHER_ID}`);
}
