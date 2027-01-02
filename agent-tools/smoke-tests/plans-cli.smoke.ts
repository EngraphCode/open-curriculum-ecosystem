import { spawnSync, type SpawnSyncReturns } from 'node:child_process';
import {
  accessSync,
  chmodSync,
  constants,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

import { typeSafeEntries } from '@oaknational/type-helpers';

import { BAD_PROOF, caseFiles, ontologyTree, TWIN } from '../src/plans/test-helpers/ontology-tree';
import { DELIVERY_PLAN, WORK_PLAN } from '../src/plans/test-helpers/samples';
import {
  deliveryPlanTurtle,
  PLAN_PREFIXES,
  workPlanTurtle,
} from '../src/plans/test-helpers/turtle-samples';

/**
 * CLI truth-set smoke for the two built commands of the planning ontology, over files on disk.
 *
 * In a throwaway repository of git it puts the sample ontology with its base set and one case, and
 * a folder of plans of which one has a proof of a kind that the rule refuses. Then: the case is
 * accepted; a case that is no fault is refused; and the `plans` command prints the one line of the
 * fault, and stamps a plan, which keeps its permissions, beside one that is closed to it and is
 * left as it was, with nothing beside it. No link is allowed in a repository, so one stands beside it,
 * and the other is laid in it after every other run over it.
 */

const HERE = fileURLToPath(new URL('.', import.meta.url));
const DIST = join(HERE, '..', 'dist', 'src');
const PLANS = join(DIST, 'bin', 'plans.js');
const CASES = join(DIST, 'validators', 'planning-ontology', 'validate-planning-ontology.js');
const FAULT =
  '- Write the terms (alpha/plans/work-plan.ttl) at 01900000-0000-7000-8000-000000000004: proof-kind: the kind of a proof is test [kind]';
const CASE_FILE = '.agent/ontologies/planning/cases/rules/proofs.json';

const LISTS = {
  read_with: ['alpha', 'open-curriculum-ecosystem'],
};

/** A plan that has no version yet, so that the stamp has one to give. */
const unstamped = (id: string): string => `${PLAN_PREFIXES}:${id} a p:WorkPlan .\n`;
const NEW_PLAN = unstamped(WORK_PLAN);
const CLOSED_PLAN = unstamped(DELIVERY_PLAN);
/** Permissions that no new file is given by itself, so that a stamp has to have kept them. */
const OWN_MODE = 0o666;

const base = mkdtempSync(join(tmpdir(), 'plans-cli-smoke-'));
/** The repository, with room beside it for what is in none. */
const root = join(base, 'repository');

function put(file: string, text: string): void {
  const target = join(root, file);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, text);
}

function putCase(changes: typeof TWIN): void {
  const cases = [{ rule: 'proof-kind', refused: [{ ...BAD_PROOF, changes }], twins: [TWIN] }];
  put(CASE_FILE, JSON.stringify({ cases }));
}

/** Run git in the throwaway repository, and in no other that a hook has named. */
function git(...args: readonly string[]): void {
  const env = Object.fromEntries(
    typeSafeEntries(process.env).filter(([name]) => !name.startsWith('GIT_')),
  );
  const ran = spawnSync('git', [...args], { cwd: root, env, encoding: 'utf8' });
  if (ran.status !== 0) {
    throw new Error(`git ${args.join(' ')}: ${ran.stderr}`);
  }
}

function run(artefact: string, ...argv: readonly string[]): SpawnSyncReturns<string> {
  return spawnSync(process.execPath, [artefact, ...argv], { cwd: root, encoding: 'utf8' });
}

/** Say what is wrong with a run, or nothing. */
function judge(
  what: string,
  ran: SpawnSyncReturns<string>,
  exitCode: number,
  said: string,
): readonly string[] {
  const all = `${ran.stdout}${ran.stderr}`;
  const isRight = ran.status === exitCode && all.includes(said) && !all.includes('    at ');
  return isRight
    ? []
    : [
        `${what}: expected exit ${String(exitCode)} and "${said}", with no stack, got ${String(ran.status)}\n${all}`,
      ];
}

function lay(): void {
  for (const [file, text] of typeSafeEntries({ ...ontologyTree, ...caseFiles })) {
    put(file.replace(/^\/repo\//u, ''), text);
  }
  put('.agent/plans/repositories.json', JSON.stringify(LISTS));
  git('init', '--quiet', '--initial-branch', 'main');
  const author = ['-c', 'user.name=smoke', '-c', 'user.email=smoke@example.org'];
  git(...author, 'commit', '--quiet', '--allow-empty', '--no-gpg-sign', '--message', 'none');
}

function layPlans(): void {
  put('plans/delivery-plan.ttl', deliveryPlanTurtle);
  put('plans/work-plan.ttl', workPlanTurtle({ proofKind: 'reading' }));
  put('../new/plans/plan.ttl', NEW_PLAN);
  put('../new/.agent/plans/repositories.json', JSON.stringify(LISTS));
  git('init', '--quiet', '../new');
  symlinkSync(join(root, 'plans'), join(base, 'linked-root'));
}

/** The plans command over one root, whose plans had no ids in the one commit that there is. */
const check = (folder: string): SpawnSyncReturns<string> =>
  run(PLANS, '--root', `alpha=${folder}`, '--against', 'main');

/** Check a folder in which a plan is a link: it is an error beside that of a plan elsewhere in the checkout. */
function checkWithLink(): readonly string[] {
  put('with-link/README.md', 'Words.');
  symlinkSync(join(root, 'plans', 'work-plan.ttl'), join(root, 'with-link', 'work-plan.ttl'));
  const ran = check('with-link');
  return [
    ...judge(
      'a link in a root',
      ran,
      1,
      'Errors (at least 2)\n- alpha/with-link/work-plan.ttl: link: ',
    ),
    ...judge('a plan elsewhere in the checkout', ran, 1, FAULT),
  ];
}

/** Stamp two plans of which one is closed to writing, and say what is wrong with what is left. */
function stampBeside(): readonly string[] {
  const folder = join(base, 'new', 'plans');
  const closed = join(folder, 'closed.ttl');
  put('../new/plans/closed.ttl', CLOSED_PLAN);
  chmodSync(closed, 0o444);
  chmodSync(join(folder, 'plan.ttl'), OWN_MODE);
  const ran = run(PLANS, '--stamp', '--root', 'alpha=../new/plans');
  const left = {
    files: readdirSync(folder),
    mode: statSync(join(folder, 'plan.ttl')).mode & 0o777,
    closed: readFileSync(closed, 'utf8'),
  };
  const right = { files: ['closed.ttl', 'plan.ttl'], mode: OWN_MODE, closed: CLOSED_PLAN };
  return [
    ...judge(
      'the stamp of what it may write',
      ran,
      2,
      'Stamped 1 of 2 plans\n- alpha/plans/plan.ttl\n',
    ),
    ...judge('the stamp of what it may not', ran, 2, '- alpha/plans/closed.ttl: unwritable: '),
    ...(isDeepStrictEqual(left, right)
      ? []
      : [`the stamp left ${JSON.stringify(left)}, and not ${JSON.stringify(right)}`]),
  ];
}

function findFaults(): readonly string[] {
  const shebang = readFileSync(PLANS, 'utf8').startsWith('#!/usr/bin/env node')
    ? []
    : ['the built plans command does not start with its shebang'];
  accessSync(PLANS, constants.X_OK);
  lay();
  layPlans();
  const accepted = run(CASES, '--rule', 'proof-kind');
  putCase(TWIN);
  const refused = run(CASES, '--rule', 'proof-kind');
  return [
    ...shebang,
    ...judge('a right case', accepted, 0, 'cases: OK (1 rules, 3 sets of plans)'),
    ...judge('a wrong case', refused, 1, 'is not refused by proof-kind at alpha/work-plan.md'),
    ...judge('the plans command', check('plans'), 1, `Errors (1)\n${FAULT}\n`),
    ...judge('a root that is a link', check('../linked-root'), 1, FAULT),
    ...checkWithLink(),
    ...stampBeside(),
    ...[PLANS, CASES].flatMap((artefact) => [
      ...judge(`${artefact} --help`, run(artefact, '--help'), 0, 'Usage: '),
      ...judge(`${artefact} --bogus`, run(artefact, '--bogus'), 2, 'Usage: '),
    ]),
  ];
}

try {
  const faults = findFaults();
  faults.forEach((fault) => process.stderr.write(`plans CLI smoke: ${fault}\n`));
  if (faults.length === 0) {
    process.stdout.write(
      'plans CLI smoke OK: a case accepted, a wrong one refused, one fault printed\n',
    );
  }
  process.exitCode = faults.length === 0 ? 0 : 1;
} finally {
  rmSync(base, { recursive: true });
}
