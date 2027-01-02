import { spawnSync, type SpawnSyncReturns } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { typeSafeEntries } from '@oaknational/type-helpers';

import { ONTOLOGY, ontologyTree } from '../src/plans/test-helpers/ontology-tree';
import { deliveryPlanTurtle, workPlanTurtle } from '../src/plans/test-helpers/turtle-samples';
import { hermeticGitEnv } from './hermetic-git-env';

/**
 * CLI truth-set smoke for how the built `plans` command reads main, over a true repository of git.
 *
 * Main holds two plans and a page that is none, with letters that are no ASCII and a null in it. A
 * rule refuses a plan whose title is another than on main. Then: a branch with nothing changed
 * passes; one plan that is changed is refused, and the other is not, also where git has been told to
 * say nothing of the change; on main, by any name of it, the change that was merged is seen, also by
 * another branch that stands there, and where a tag or another branch shares a name; no
 * commit is taken for main by its id, a tag or `HEAD`, and no branch that is not where origin/main is.
 * With no remote, only the branch `main` is taken. With one, nothing is until origin/main is fetched, by the
 * words of the refusal, also in a clone of another branch alone. While a merge of main waits to be committed,
 * it is the main that it brings, also where main is the second of two branches that are merged at once, and a tag
 * called `MERGE_HEAD` is no merge. On main, or with a commit of it checked out by its id, a change in no commit
 * is held against that commit. Where git was told to say nothing of a file there, changed or not, the run is
 * refused. A commit that main has only by a branch that it merged is refused.
 */

const HERE = fileURLToPath(new URL('.', import.meta.url));
const PLANS = join(HERE, '..', 'dist', 'src', 'bin', 'plans.js');
const WORK_PLAN = 'plans/work-plan.ttl';
const FAULT = `Errors (1)
- Lire (alpha/plans/work-plan.ttl): retitled: on main it was Écrire at work-plan.ttl
`;

const RETITLED = `PREFIX plan: <https://example.org/oce/planning#>
PREFIX sh: <http://www.w3.org/ns/shacl#>
SELECT ?subject (sh:Violation AS ?severity) (CONCAT("on main it was ", ?was, " at ", ?place) AS ?message)
WHERE {
  ?subject plan:title ?is .
  GRAPH plan:onMain { ?subject plan:title ?was ; plan:filePath ?place }
  FILTER(?is != ?was)
}
`;
const LISTS = { read_with: ['alpha'] };

const root = mkdtempSync(join(tmpdir(), 'plans-against-main-smoke-'));

function put(file: string, text: string): void {
  const target = join(root, file);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, text);
}

const titled = (title: string): string =>
  workPlanTurtle().replace('p:title "Write the terms"', `p:title "${title}"`);

/** Run git in the throwaway repository, and give what it prints. */
function git(...args: readonly string[]): string {
  const ran = spawnSync('git', [...args], {
    cwd: root,
    env: hermeticGitEnv(root),
    encoding: 'utf8',
  });
  if (ran.status !== 0) {
    throw new Error(`git ${args.join(' ')}: ${ran.stderr}`);
  }
  return ran.stdout.trim();
}

function commit(message: string): void {
  git('add', '--', '.');
  git('commit', '--quiet', '--message', message);
}

/** Say what is wrong with a run against this name of main, or nothing. */
function judge(what: string, against: string, exitCode: number, said: string): readonly string[] {
  const ran: SpawnSyncReturns<string> = spawnSync(
    process.execPath,
    [PLANS, '--root', 'alpha=plans', '--against', against],
    { cwd: root, env: hermeticGitEnv(root), encoding: 'utf8' },
  );
  const all = `${ran.stdout}${ran.stderr}`;
  return ran.status === exitCode && all.includes(said)
    ? []
    : [
        `${what}: expected exit ${String(exitCode)} and "${said}", got ${String(ran.status)}\n${all}`,
      ];
}

function layMain(): void {
  for (const [file, text] of typeSafeEntries(ontologyTree)) {
    put(file.replace(/^\/repo\//u, ''), text);
  }
  put(`${ONTOLOGY}/queries/rules/retitled.rq`, RETITLED);
  put('.agent/plans/repositories.json', JSON.stringify(LISTS));
  put('a page.md', 'é\0ü\n');
  put('plans/delivery-plan.ttl', deliveryPlanTurtle);
  put(WORK_PLAN, titled('Écrire'));
  git('init', '--quiet', '--initial-branch', 'main');
  git('config', 'user.name', 'smoke');
  git('config', 'user.email', 'smoke@example.org');
  commit('the plans');
}

/** Say what is wrong where origin/main is not known: first with no remote, then with one, and then once it is fetched. */
function beforeFetch(): readonly string[] {
  git('branch', 'early', 'main');
  git('branch', 'origin/main', 'main');
  const names = ['early', 'origin/main'];
  const noRemote = names.flatMap((name) =>
    judge(`${name} with no remote`, name, 2, 'no-main-branch: '),
  );
  git('remote', 'add', 'origin', '.');
  git('remote', 'set-branches', 'origin', 'work');
  const askForMain = 'remote set-branches --add origin main';
  const notFetched = ['main', 'early', 'origin/main'].flatMap((name) =>
    judge(
      `${name} before it is fetched`,
      name,
      2,
      `\`git ${askForMain}\`, and then \`git fetch origin\``,
    ),
  );
  git(...askForMain.split(' '));
  git('fetch', 'origin');
  return [...noRemote, ...notFetched, ...judge('main once fetched', 'origin/main', 1, FAULT)];
}

/** Say what is wrong on main where another branch stands at its commit, and where a tag has the name of a branch or of `HEAD`. */
function onMainByOtherNames(): readonly string[] {
  git('branch', 'same');
  const same = judge('main itself, as another branch at its commit', 'same', 1, FAULT);
  git('update-ref', 'refs/tags/main', 'refs/heads/main~1');
  const tagged = judge('main itself, where a tag has its name', 'main', 1, FAULT);
  git('update-ref', 'refs/tags/HEAD', 'refs/heads/main~1');
  const head = judge('main itself, where a tag is called HEAD', 'refs/heads/main', 1, FAULT);
  return [...same, ...tagged, ...head];
}

/** Say what is wrong on main while git is told to say nothing of this file, in each of the two ways. */
function hiddenOnMain(what: string, file: string): readonly string[] {
  return ['assume-unchanged', 'skip-worktree'].flatMap((mark) => {
    git('update-index', `--${mark}`, file);
    const faults = judge(
      `${what} on main that git hides by ${mark}`,
      'main',
      2,
      `hidden-from-git: Git was told to say nothing of ${file} in `,
    );
    git('update-index', `--no-${mark}`, file);
    return faults;
  });
}

/** Say what is wrong where main has a change in no commit: on its branch, and by the id of its commit. */
function onMainWithAChange(): readonly string[] {
  const held = 'retitled: on main it was Lire at work-plan.ttl';
  put(WORK_PLAN, titled('Relire'));
  const onMain = judge('a change on main in no commit', 'main', 1, held);
  const hidden = hiddenOnMain('a change', WORK_PLAN);
  git('switch', '--quiet', '--detach');
  const detached = judge('a change in no commit, with no branch', 'main', 1, held);
  put(WORK_PLAN, titled('Lire'));
  const unchanged = judge('a commit of main with no branch', 'main', 1, FAULT);
  git('switch', '--quiet', 'main');
  const asCommitted = hiddenOnMain('a file as it was committed', 'a page.md');
  return [...onMain, ...hidden, ...detached, ...unchanged, ...asCommitted];
}

/** Say what is wrong at a commit that main has by a merged branch alone, and on a branch while it merges main. */
function besideMain(): readonly string[] {
  git('switch', '--quiet', '--detach', 'work');
  const merged = judge('a commit of a merged branch', 'main', 2, 'never-main: ');
  git('switch', '--quiet', '--create', 'late', 'main~1');
  put('a page.md', 'late\n');
  commit('another page');
  git('merge', '--quiet', '--no-commit', 'main');
  const brought = `compared with main as it stood at ${git('rev-parse', 'main')}`;
  const waiting = judge('a merge of main that waits', 'main', 0, brought);
  git('commit', '--quiet', '--message', 'main merged in');
  return [...merged, ...waiting, ...mergingTwo(brought)];
}

/** Say what is wrong on a branch where a tag is called `MERGE_HEAD`, and then while it merges main as the second of two. */
function mergingTwo(brought: string): readonly string[] {
  git('switch', '--quiet', '--create', 'beside', 'main~1');
  put('another page.md', 'beside\n');
  commit('a page beside');
  git('switch', '--quiet', '--create', 'later', 'late~1');
  git('update-ref', 'refs/tags/MERGE_HEAD', 'refs/heads/main');
  const left = `compared with main as it stood at ${git('rev-parse', 'main~1')}`;
  const tagged = judge('a tag called MERGE_HEAD, and no merge', 'main', 0, left);
  git('merge', '--quiet', '--no-commit', 'beside', 'main');
  const second = judge('a merge of two that waits, main the second', 'main', 0, brought);
  git('commit', '--quiet', '--message', 'two merged in');
  git('switch', '--quiet', 'main');
  return [...tagged, ...second];
}

/** Say what is wrong on a branch, before and after it changes a plan. */
function onBranchOfWork(): readonly string[] {
  git('switch', '--quiet', '--create', 'work');
  const unchanged = judge(
    'a branch with nothing changed',
    'main',
    0,
    'compared with main as it stood',
  );
  put(WORK_PLAN, titled('Lire'));
  git('update-index', '--assume-unchanged', WORK_PLAN);
  const unsaid = judge('a change of which git says nothing', 'main', 1, FAULT);
  git('update-index', '--no-assume-unchanged', WORK_PLAN);
  commit('another title');
  const changed = judge('a plan that a branch changed', 'main', 1, FAULT);
  return [...unchanged, ...unsaid, ...changed, ...beforeFetch()];
}

function findFaults(): readonly string[] {
  layMain();
  const onBranch = onBranchOfWork();
  git('switch', '--quiet', 'main');
  git('merge', '--quiet', '--no-ff', '--message', 'the merge', 'work');
  git('fetch', 'origin');
  const names = ['main', 'origin/main', 'refs/remotes/origin/main'];
  const merged = names.flatMap((name) => judge(`main itself, as ${name}`, name, 1, FAULT));
  git('tag', 'v1');
  const others = ['main~1', git('rev-parse', 'HEAD'), git('rev-parse', 'main~1'), 'v1', 'HEAD'];
  const noBranch = others.flatMap((name) => judge(`main as ${name}`, name, 2, 'not-a-branch: '));
  const behind = judge('a branch that is older than main', 'work', 2, 'not-at-origin-main: ');
  const onMain = [...merged, ...noBranch, ...behind, ...onMainWithAChange()];
  return [...onBranch, ...onMain, ...besideMain(), ...onMainByOtherNames()];
}

try {
  const faults = findFaults();
  faults.forEach((fault) => process.stderr.write(`plans against main smoke: ${fault}\n`));
  if (faults.length === 0) {
    process.stdout.write(
      'plans against main smoke OK: a changed plan is refused, wherever it is checked\n',
    );
  }
  process.exitCode = faults.length === 0 ? 0 : 1;
} finally {
  rmSync(root, { recursive: true });
}
