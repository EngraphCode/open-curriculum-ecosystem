/** Proves, from source and over a tree in memory, what today's plans are compared with, and that no plan of main goes unread in silence. */

import { ok, type Result } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import type { GitRunner } from '../coordination/git.js';
import type { CommandResult } from './command-result.js';
import { runPlansCommand } from './command.js';
import { endedWith, gitOver, type GitTree } from './test-helpers/git.js';
import { ontologyTree } from './test-helpers/ontology-tree.js';
import { DELIVERY_PLAN, NOW, WORK_PLAN, workPlanText } from './test-helpers/samples.js';
import { deliveryPlanTurtle, workPlanTurtle } from './test-helpers/turtle-samples.js';
import { PLAN, RULE_BASE } from './vocabulary.js';
import { treeOf, withNoDrive } from './test-helpers/tree.js';

type Tree = Readonly<Record<string, string>>;

const LISTS = '.agent/plans/repositories.json';
const TIERS = '.agent/plans/tiers';
const SHAPES = '/repo/.agent/ontologies/planning/shapes';
const RULES = '/repo/.agent/ontologies/planning/queries/rules';
const OTHER_ID = '01900000-0000-7000-8000-0000000000aa';

const LISTED = JSON.stringify({ read_with: ['alpha'] });

/** A rule that is broken wherever the id that a plan had is known, and says which it was. */
const TELLS_ID = `@prefix sh: <http://www.w3.org/ns/shacl#> .
@prefix plan: <https://example.org/oce/planning#> .
@prefix rule: <${RULE_BASE}> .
rule:had-id a sh:NodeShape ; sh:targetClass plan:WorkPlan ; sh:property rule:had-this-id .
rule:had-this-id a sh:PropertyShape ; sh:path plan:idBefore ;
  sh:not [ sh:hasValue "${WORK_PLAN}" ] ; sh:message "it had this id" .
`;

/** A rule that names each delivery plan that is read today and was on main. */
const ON_BOTH = `PREFIX plan: <${PLAN}>
PREFIX sh: <http://www.w3.org/ns/shacl#>
SELECT ?subject (sh:Violation AS ?severity) ("it is on both sides" AS ?message)
WHERE { ?subject a plan:DeliveryPlan . GRAPH plan:onMain { ?subject a plan:DeliveryPlan } }
`;

const asOnMain: Tree = {
  [LISTS]: LISTED,
  [`${TIERS}/delivery-plan.ttl`]: deliveryPlanTurtle,
  [`${TIERS}/work-plan.ttl`]: workPlanTurtle(),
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

/** The files of main, and one more. */
const mainWith = (file: string, text: string): Tree => ({ ...asOnMain, [file]: text });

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
  return { ...result, errors: result.errors.map(withNoDrive) };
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
/** What git says where these branches stand at these commits. */
const standing = (branches: Tree): Setting['says'] => ({
  'for-each-ref': ok(
    Object.entries(branches)
      .map(([name, commit]) => `${commit} ${name}\n`)
      .join(''),
  ),
});
const ON_MAIN = {
  ...AT_MAIN,
  ...standing({
    'refs/heads/main': 'head',
    'refs/heads/new': 'head',
    'refs/remotes/origin/feature/main': 'head',
    'refs/remotes/origin/main': 'head',
  }),
  HEAD: ok('refs/heads/main\n'),
};
const DETACHED = { ...ON_MAIN, HEAD: endedWith(1) };
const IN_NO_COMMIT = { '--name-only': ok('a-file\n') };
/** Main merged the commit that is checked out, and stood at two others. */
const MERGED_INTO_MAIN = { 'rev-list': ok('tip first head\nfirst\n') };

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
    [
      'with an older commit of main checked out, the one before that',
      { ...DETACHED, 'rev-list': ok('tip head other\nhead first second\nfirst\n') },
      'first',
    ],
    [
      'while a merge of main waits to be committed, the main that it brings',
      { MERGE_HEAD: ok('merged\n'), merged: ok('tip\n') },
      'tip',
    ],
    [
      'on main with a change in no commit, its last commit',
      { ...ON_MAIN, ...IN_NO_COMMIT },
      'head',
    ],
    [
      'with a commit of main checked out and a change in no commit, that commit',
      { ...DETACHED, ...IN_NO_COMMIT },
      'head',
    ],
    [
      'on main with a change in no commit, its last commit also where that merged two branches',
      { ...ON_MAIN, ...IN_NO_COMMIT, 'rev-list': ok('head first second third\n') },
      'head',
    ],
    [
      'where a branch here is called origin/main too, still that of the remote',
      standing({ 'refs/heads/origin/main': 'old', 'refs/remotes/origin/main': 'tip' }),
      'base',
    ],
  ])('is, %s', async (_, says, commit) => {
    expect(await comparedWith(says)).toStrictEqual([commit]);
  });

  it.each([
    'refs/remotes/origin/main',
    'remotes/origin/main',
    'refs/heads/main',
    'heads/main',
    'main',
    'origin/feature/main',
    'new',
  ])(
    'is on main the one before the merge where %s is given, since any other would be main itself',
    async (against) => {
      expect(await comparedWith(ON_MAIN, against)).toStrictEqual(['first']);
    },
  );

  it.each([
    ['the id of a commit', 'tip'],
    ['a tag', 'v1'],
    ['a tag by its whole name', 'refs/tags/v1'],
    ['a commit counted back from main', 'origin/main~3'],
    ['what is checked out, whatever it is', 'HEAD'],
    ['the branch before this one, whatever it is', '@{-1}'],
    ['a pattern', 'origin/*'],
    ['nothing', ''],
  ])('is refused where main is given as %s', async (_, against) => {
    const { exitCode, errors } = await run({ against });

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toContain(`not-a-branch: \`--against\` is given "${against}", `);
    expect(errors.join('\n')).toMatch(/Leave it out .*origin\/main/u);
  });

  it('is refused where a branch is given that stands at another commit than origin/main', async () => {
    const says = standing({ 'refs/heads/main': 'old', 'refs/remotes/origin/main': 'tip' });
    const { exitCode, errors } = await run({ says, against: 'main' });

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(
      /^not-at-origin-main: main stands at another commit than origin\/main in .*Leave `--against` out.*`git remote set-branches --add origin main`, and then `git fetch origin`/u,
    );
  });

  /** What git says of a repository whose own branches are all that is known. */
  const OWN_ALONE = standing({
    'refs/heads/early': 'old',
    'refs/heads/main': 'tip',
    'refs/heads/origin/main': 'old',
  });

  it.each(['main', 'early', 'origin/main'])(
    'is refused where there is a remote and origin/main is not known, also where %s is given',
    async (against) => {
      const { exitCode, errors } = await run({ says: OWN_ALONE, against });

      expect(exitCode).toBe(2);
      expect(errors.join('\n')).toMatch(
        /^origin-main-not-fetched: .*`git remote set-branches --add origin main`, and then `git fetch origin`/u,
      );
    },
  );

  it('is found by the branch main in a repository with no remote', async () => {
    expect(await comparedWith({ ...OWN_ALONE, remote: ok('') }, 'main')).toStrictEqual(['base']);
  });

  it.each(['early', 'origin/main'])(
    'is refused in a repository with no remote where the branch %s is given, which is not main',
    async (against) => {
      const { exitCode, errors } = await run({ says: { ...OWN_ALONE, remote: ok('') }, against });

      expect(exitCode).toBe(2);
      expect(errors.join('\n')).toMatch(/^no-main-branch: .*`--against main`/u);
    },
  );

  it('is none where main begins with the commit that is checked out', async () => {
    expect(await comparedWith({ ...ON_MAIN, 'rev-list': ok('head\n') })).toStrictEqual([]);
  });

  it.each<[string, Setting['says'], RegExp]>([
    [
      'main is not there',
      { ...standing({}), remote: ok('') },
      /^no-main-branch: .*no remote.*`--against main`.*no commit yet, make the first one/u,
    ],
    [
      'the clone is shallow',
      { '--is-shallow-repository': ok('true\n') },
      /^shallow-clone: .*--unshallow.*fetch-depth: 0/u,
    ],
    [
      'nothing is in common with main',
      { 'merge-base': endedWith(1) },
      /^no-merge-base: .*Make the branch again from origin\/main/u,
    ],
    [
      'the branch left main at two commits',
      { 'merge-base': ok('one\ntwo\n') },
      /^many-merge-bases: .*Merge origin\/main into the branch/u,
    ],
    [
      'main merged two branches at once',
      { ...ON_MAIN, 'rev-list': ok('head first second third\n') },
      /^many-parents: (?!.*--against).*next merge.*A branch .* is checked/u,
    ],
    [
      'the commit that is checked out is in main by a merged branch alone',
      { ...DETACHED, ...MERGED_INTO_MAIN },
      /^never-main: .*Check out .*`git log --first-parent head`/u,
    ],
    [
      'the branch main stands at a commit that is in origin/main by a merged branch alone',
      { ...ON_MAIN, ...MERGED_INTO_MAIN },
      /^never-main: /u,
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
    ['which branch is checked out', { ...AT_MAIN, HEAD: endedWith(128) }],
    ['where its branches stand', { 'for-each-ref': endedWith(128) }],
    ['which remotes it has', { ...standing({}), remote: endedWith(128) }],
    ['what was merged', { ...ON_MAIN, 'rev-list': endedWith(128) }],
    ['whether a merge waits', { MERGE_HEAD: endedWith(128) }],
    ['what is in no commit', { ...ON_MAIN, '--name-only': endedWith(128) }],
    ['which files main had', { 'ls-tree': endedWith(128) }],
    ['what changed since', { diff: endedWith(128) }],
  ])('is refused where git fails to say %s', async (_, says) => {
    const { exitCode, errors } = await run({ says });

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(/^main-not-read: .*git status/u);
  });
});

const work = `${TIERS}/work-plan.ttl`;
const outside = 'docs/pages/work-plan.ttl';
/** Where the same plan stood on main while it was a page of Markdown. */
const workPage = `${TIERS}/work-plan.md`;
const outsidePage = 'docs/pages/work-plan.md';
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
      'where it was a page, with the id in quotes',
      {
        onMain: {
          ...mainWithout(work),
          [workPage]: workPlanText().replace(WORK_PLAN, `"${WORK_PLAN}"`),
        },
      },
      work,
    ],
    [
      'where another line of the page starts as an id does',
      {
        onMain: {
          ...mainWithout(work),
          [workPage]: workPlanText().replace('id: ', '# a note\nid: '),
        },
      },
      work,
    ],
    [
      'where the plan was moved',
      {
        today: { ...asOnMain, [work]: '', [`${TIERS}/new/plan.ttl`]: workPlanTurtle() },
        moved: { [work]: `${TIERS}/new/plan.ttl` },
      },
      `${TIERS}/new/plan.ttl`,
    ],
    [
      'where the plan lies outside the folder of plans',
      {
        today: { ...asOnMain, [work]: '', [outside]: workPlanTurtle() },
        moved: { [work]: outside },
      },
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
    const today = { ...asOnMain, [work]: workPlanTurtle().replace(WORK_PLAN, OTHER_ID) };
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
  const lyingAt = (place: string): Tree => ({ ...mainWithout(work), [place]: workPlanTurtle() });

  it.each<[string, Tree]>([
    ['in the folder of plans', asOnMain],
    ['outside it', lyingAt(outside)],
  ])('is the same for a plan that did not move, %s', async (_, tree) => {
    const { output, errors } = await run({ today: tree, onMain: tree, rules });

    expect(errors).toStrictEqual([]);
    expect(output.join('\n')).not.toContain('it was at');
  });

  it.each<[string, string, string, string]>([
    ['into the folder of plans', outside, work, '../../../docs/pages/work-plan.ttl'],
    ['out of it', work, outside, 'work-plan.ttl'],
    ['inside it', work, `${TIERS}/new/plan.ttl`, 'work-plan.ttl'],
  ])('is another for a plan that moved %s', async (_, before, now, was) => {
    const setting = { today: lyingAt(now), onMain: lyingAt(before), moved: { [before]: now } };
    const { output } = await run({ ...setting, rules });

    expect(output.join('\n')).toContain(`it was at ${was}`);
  });
});

describe('a plan on main', () => {
  it.each<[string, Tree, RegExp]>([
    ['has bad front matter', { [workPage]: '---\ntitle: [\n---\n' }, /work-plan\.md: /u],
    ['has no front matter', { [workPage]: 'only words' }, /work-plan\.md: /u],
    [
      'has no id',
      { [workPage]: workPlanText().replace(`id: ${WORK_PLAN}\n`, '') },
      /work-plan\.md: /u,
    ],
    ['lies elsewhere and is broken', { [outsidePage]: '---\ntype: WorkPlan\n' }, /docs\/pages/u],
    [
      'has a type that nobody knows',
      { [outsidePage]: '---\ntype: Wrok\ncriteria: a\n---\n' },
      /type/u,
    ],
    ['has the id of another', { [outside]: workPlanTurtle() }, /is taken by/u],
  ])('is refused where it %s, also when here it is gone', async (_, more, said) => {
    const { exitCode, output } = await run({ onMain: { ...asOnMain, ...more } });

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toMatch(
      /^- alpha\/(\S+): unreadable-on-main: Main, where this branch left it \(on main itself: before its last merge\), has the file "\1" so that it cannot be read, and here it is gone\. /mu,
    );
    expect(output.join('\n')).toContain(
      ' If main has been mended since, merge main into this branch, or, on main itself, wait for the next merge. At base: ',
    );
    expect(output.join('\n')).toMatch(said);
    expect(output.join('\n')).not.toContain('--against');
  });

  it('hides nothing of the others where it cannot be read', async () => {
    const onMain = { ...asOnMain, 'docs/a.md': '---\ntype: WorkPlan\n' };
    const { output } = await run({ onMain });

    expect(output).toContain('Errors (2)');
    expect(output.join('\n')).toContain(': unreadable-on-main: ');
    expect(output.join('\n')).toContain(hadId(work));
  });

  const old = workPlanText()
    .replace('title:', 'judged_by: somebody\ntitle:')
    .replace('---\n\n#', '---\n\n<b>Old</b>\n\n## Gone\n\nWords.\n\n#');

  it.each<[string, Tree, readonly string[]]>([
    [
      'has fields and a page of another form',
      { [work]: '', [workPage]: old },
      [
        `Write the terms (alpha/${workPage}) does not have today's form`,
        'judged_by is not a field here',
        'No plan has the heading "Gone"',
        'Compared as it was typed: Line 16: HTML is written here',
      ],
    ],
    [
      'has a type that nobody knows, and an id',
      { [work]: '', [outsidePage]: workPlanText().replace('type: WorkPlan', 'type: Wrok') },
      [`(alpha/${outsidePage}) does not have today's form`, 'type "Wrok"'],
    ],
    [
      'has no type, and an id',
      { [work]: '', [outsidePage]: workPlanText().replace('type: WorkPlan\n', '') },
      ['it has `criteria`, which only a plan has, and no known `type`'],
    ],
  ])('is read as far as it goes where it %s, and the print names what', async (_, more, said) => {
    const onMain = Object.fromEntries(
      Object.entries({ ...asOnMain, ...more }).filter(([, text]) => text !== ''),
    );
    const moved = { [outsidePage]: work };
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
    const both = {
      ...asOnMain,
      [work]: workPlanTurtle().replace('p:title', 'p:colour "red" ; p:title'),
    };
    const { exitCode, output } = await run({ today: both, onMain: both });

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toContain(`- alpha/${work}: unknown-key: `);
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
    const { errors } = await run({ onMain: mainWithout(`${TIERS}/delivery-plan.ttl`) });

    expect(errors).toStrictEqual([]);
  });

  it('is read whatever folders the lists of main left out, since those of today leave out none', async () => {
    const then = JSON.stringify({
      read_with: ['alpha'],
      left_to_another_check: [],
      not_real: [{ folder: 'docs/drawn/', reason: 'invented for a guide' }],
    });
    const { output } = await run({
      onMain: { ...asOnMain, 'docs/drawn/a.md': '---\ntype: WorkPlan\n', [LISTS]: then },
    });

    expect(output.join('\n')).toMatch(/^- alpha\/docs\/drawn\/a\.md: unreadable-on-main: /mu);
  });

  it('is still read where it now lies in the folder of old pages, since only a page is passed over', async () => {
    const old = 'records/non-compliant-plans/a.ttl';
    const { output, errors } = await run({
      today: { ...asOnMain, [old]: withOtherIds() },
      onMain: { ...asOnMain, 'docs/a.ttl': withOtherIds() },
      moved: { 'docs/a.ttl': old },
      rules: { 'on-both.rq': ON_BOTH },
    });

    expect(errors).toStrictEqual([]);
    expect(output.join('\n')).not.toContain('passed over');
    expect(output.join('\n')).toContain(`(alpha/${old}): on-both: it is on both sides`);
  });

  it.each(['docs/a.md.template', 'docs/a.md.case'])(
    'is missed nowhere where it was a page outside the folder of plans, and is now %s',
    async (now) => {
      const { output, errors } = await run({
        today: { ...asOnMain, [now]: withOtherIds() },
        onMain: { ...asOnMain, 'docs/a.ttl': withOtherIds() },
        moved: { 'docs/a.ttl': now },
      });

      expect(errors).toStrictEqual([]);
      expect(output.join('\n')).not.toContain(OTHER_ID);
    },
  );

  it.each(['{}', '{'])('is refused where the lists on main are %s', async (text) => {
    const { exitCode, errors } = await run({ onMain: { ...asOnMain, [LISTS]: text } });

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(/^bad-lists-on-main: .*how it stood on main at base/su);
    expect(errors.join('\n')).not.toContain('--against');
  });
});

describe('a file of main that cannot be read', () => {
  const BROKEN = '---\ntype: WorkPlan\n';
  const OLD_PAGES = 'records/non-compliant-plans/';
  const broken = `${TIERS}/old.md`;

  it('is told to go to the folder of old pages where it was a bad page, and here is only taken out', async () => {
    const { exitCode, output } = await run({ onMain: mainWith(broken, BROKEN) });

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toContain(
      `and here it is gone. Move it, unchanged, to \`${OLD_PAGES}\`. A move counts once its new place is staged with \`git add\`. `,
    );
  });

  it('is told nowhere where it was a bad page, and git says that it was moved to the folder of old pages', async () => {
    const now = `${OLD_PAGES}old.md`;
    const { output } = await run({
      today: mainWith(now, BROKEN),
      onMain: mainWith(broken, BROKEN),
      moved: { [broken]: now },
    });

    expect(output.join('\n')).toContain(hadId(work));
    expect(output.join('\n')).not.toContain('unreadable-on-main');
  });

  it('is told to be put back where it was bad Turtle, and here is gone', async () => {
    const { exitCode, output } = await run({ onMain: mainWith(`${TIERS}/old.ttl`, 'a b') });

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toContain(
      'and here it is gone. Put it back. It stays an error, also once it is mended here. A move counts once its new place is staged with `git add`. ',
    );
  });

  const MENDED = withOtherIds();
  const NOBODY_CAN_COMPARE =
    ': unreadable-on-main: Main, where this branch left it (on main itself: before its last merge), has this file so that it cannot be read, so nobody can compare it with what it was. If main has been mended since, merge main into this branch, or, on main itself, wait for the next merge. At base: ';

  it.each<[string, string, string, GitTree['moved']]>([
    ['in its place', `${TIERS}/old.ttl`, `${TIERS}/old.ttl`, {}],
    [
      'at another place',
      `${TIERS}/old.ttl`,
      `${TIERS}/new.ttl`,
      { [`${TIERS}/old.ttl`]: `${TIERS}/new.ttl` },
    ],
    ['as Turtle where it was a page', broken, `${TIERS}/old.ttl`, {}],
  ])('is still an error where it is mended here, %s', async (_, before, now, moved) => {
    const { exitCode, output } = await run({
      today: mainWith(now, MENDED),
      onMain: mainWith(before, before.endsWith('.md') ? BROKEN : 'a b'),
      moved,
    });

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toContain(`- alpha/${before}${NOBODY_CAN_COMPARE}`);
  });

  it('is not said to be gone where its file is there, and holds no plan now', async () => {
    const file = 'docs/drawn.ttl';
    const { output } = await run({
      today: mainWith(file, '<https://a.example/b> <https://a.example/c> "d" .'),
      onMain: mainWith(file, `@prefix p: <${PLAN}> . a b`),
    });

    expect(output.join('\n')).toContain(`- alpha/${file}${NOBODY_CAN_COMPARE}`);
  });
});

function withOtherIds(): string {
  return deliveryPlanTurtle.replaceAll(DELIVERY_PLAN, OTHER_ID);
}
