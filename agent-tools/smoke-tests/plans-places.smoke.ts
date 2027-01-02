import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { ONTOLOGY, PAGE } from '../src/plans/test-helpers/ontology-tree';
import { WORK_PLAN } from '../src/plans/test-helpers/samples';
import { PLAN_PREFIXES } from '../src/plans/test-helpers/turtle-samples';
import { hermeticGitEnv } from './hermetic-git-env';

/**
 * CLI truth-set smoke for the places that a plan names, under the ontology of this repository itself.
 *
 * In a throwaway repository a work plan names four places in another checkout, which is given by `--files`.
 * The rule `plan-not-in-folder` refuses three, at each of which a plan lies that the run did not read: a folder
 * with one deep in it, that folder with a wrong capital and no slash, and a link to a folder that holds one. It
 * says nothing of the fourth, a folder that holds no plan.
 */

const HERE = fileURLToPath(new URL('.', import.meta.url));
const OWN = join(HERE, '..', '..');
const PLANS = join(HERE, '..', 'dist', 'src', 'bin', 'plans.js');
const WITH_A_PLAN = ['beta/docs/', 'beta/Docs', 'beta/linked/'];
const WITH_NONE = 'beta/src/';
const OLD_PLAN = '---\ntype: WorkPlan\n---\n';

const base = mkdtempSync(join(tmpdir(), 'plans-places-smoke-'));
const alpha = join(base, 'alpha');
const beta = join(base, 'beta');

function put(file: string, text: string): void {
  const target = join(base, file);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, text);
}

function git(cwd: string, ...args: readonly string[]): void {
  const ran = spawnSync('git', [...args], { cwd, env: hermeticGitEnv(base), encoding: 'utf8' });
  if (ran.status !== 0) {
    throw new Error(`git ${args.join(' ')}: ${ran.stderr}`);
  }
}

function lay(): void {
  for (const own of [ONTOLOGY, PAGE]) {
    mkdirSync(join(alpha, dirname(own)), { recursive: true });
    cpSync(join(OWN, own), join(alpha, own), { recursive: true });
  }
  put('alpha/.agent/plans/repositories.json', JSON.stringify({ read_with: ['alpha'] }));
  const places = [...WITH_A_PLAN, WITH_NONE].map((place) => `"${place}"`).join(', ');
  put(
    'alpha/plans/work-plan.ttl',
    `${PLAN_PREFIXES}:${WORK_PLAN} a p:WorkPlan ; p:title "Places" ; p:writes ${places} .\n`,
  );
  put('beta/docs/deep/deeper/plan.md', OLD_PLAN);
  put('beta/src/deep/page.md', '# A page\n');
  put('behind/plan.md', OLD_PLAN);
  symlinkSync(join(base, 'behind'), join(beta, 'linked'));
  git(beta, 'init', '--quiet');
  git(alpha, 'init', '--quiet', '--initial-branch', 'main');
  git(alpha, 'config', 'user.name', 'smoke');
  git(alpha, 'config', 'user.email', 'smoke@example.org');
  git(alpha, 'commit', '--quiet', '--allow-empty', '--message', 'none');
}

/** Say of which place the rule does not say what it should. */
function findFaults(): readonly string[] {
  lay();
  const ran = spawnSync(
    process.execPath,
    [PLANS, '--root', 'alpha=plans', '--files', `beta=${beta}`, '--against', 'main'],
    { cwd: alpha, env: hermeticGitEnv(base), encoding: 'utf8' },
  );
  const all = `${ran.stdout}${ran.stderr}`;
  const isRefused = (place: string): boolean =>
    all.includes(`: plan-not-in-folder: The field \`writes\` leads to \`${place}\`, `);
  const wrong = [
    ...WITH_A_PLAN.filter((place) => !isRefused(place)).map((place) => `${place} passed`),
    ...(isRefused(WITH_NONE) ? [`${WITH_NONE} is refused`] : []),
  ];
  return ran.status === 1 && wrong.length === 0
    ? []
    : [`expected exit 1, got ${String(ran.status)}: ${wrong.join('; ')}\n${all}`];
}

try {
  const faults = findFaults();
  faults.forEach((fault) => process.stderr.write(`plans places smoke: ${fault}\n`));
  if (faults.length === 0) {
    process.stdout.write(
      'plans places smoke OK: each place with a plan that was not read is refused\n',
    );
  }
  process.exitCode = faults.length === 0 ? 0 : 1;
} finally {
  rmSync(base, { recursive: true });
}
