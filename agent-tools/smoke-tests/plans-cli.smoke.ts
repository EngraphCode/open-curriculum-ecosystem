import { spawnSync, type SpawnSyncReturns } from 'node:child_process';
import {
  accessSync,
  constants,
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  deliveryPlanText,
  NOW,
  ontologyFiles,
  workPlanText,
} from '../src/plans/test-helpers/samples';
import { PLAN } from '../src/plans/vocabulary';

/**
 * CLI truth-set smoke for the two built commands of the planning ontology, over files on disk.
 *
 * In a throwaway folder it puts the repository's own context, terms and themes with the page that
 * the themes copy, two sample rules, a rule that is a query, a delivery plan as the base set, and a case whose work plan has a proof of a
 * kind that is on no list. Then: the case is accepted; the same case with a wrong expectation is
 * refused; a query prints its row; and the `plans` command prints the one line of the fault.
 */

const HERE = fileURLToPath(new URL('.', import.meta.url));
const DIST = join(HERE, '..', 'dist', 'src');
const PLANS = join(DIST, 'bin', 'plans.js');
const CASES = join(DIST, 'validators', 'planning-ontology', 'validate-planning-ontology.js');
const ONTOLOGY = join('.agent', 'ontologies', 'planning');
const THEMES_PAGE = join('.agent', 'plans', 'impact-areas.md');
const WORK_PLAN = 'alpha/work-plan.md';
const FAULT = `- ${WORK_PLAN}#c1 (Write the terms) [proofs]: proof-kind: the kind of a proof is test or reading [kind]`;

const root = mkdtempSync(join(tmpdir(), 'plans-cli-smoke-'));

function put(file: string, text: string): void {
  const target = join(root, file);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, text);
}

function putCase(rule: string): void {
  const breaks = { [rule]: { severity: 'error', places: [`${WORK_PLAN} [proofs]`] } };
  put('a-case/case.json', JSON.stringify({ rows: [], now: NOW, breaks }));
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
  const own = ['context.jsonld', 'planning.ttl', 'themes.ttl'].map((file) => join(ONTOLOGY, file));
  for (const file of [...own, THEMES_PAGE]) {
    cpSync(join(HERE, '..', '..', file), join(root, file), { recursive: true });
  }
  const answers = join(ONTOLOGY, 'queries', 'answers');
  cpSync(join(HERE, '..', '..', answers), join(root, answers), { recursive: true });
  for (const { path, text } of ontologyFiles.shapes) {
    put(join(ONTOLOGY, 'shapes', path), text);
  }
  for (const { path, text } of ontologyFiles.ruleQueries) {
    put(join(ONTOLOGY, 'queries', 'rules', path), text);
  }
  put(join(ONTOLOGY, 'cases', 'base', 'themes.ttl'), '');
  put(join(ONTOLOGY, 'cases', 'base', 'alpha', 'delivery-plan.md'), deliveryPlanText);
  put('titles.rq', `SELECT ?title { ?plan <${PLAN}title> ?title }`);
  put('a-case/alpha/work-plan.md', workPlanText({ proofKind: 'hope' }));
  put('plans/delivery-plan.md', deliveryPlanText);
  put('plans/work-plan.md', workPlanText({ proofKind: 'hope' }));
  symlinkSync(join(root, 'plans'), join(root, 'linked-root'));
  put('with-link/delivery-plan.md', deliveryPlanText);
  symlinkSync(join(root, 'plans', 'work-plan.md'), join(root, 'with-link', 'work-plan.md'));
}

function findFaults(): readonly string[] {
  const shebang = readFileSync(PLANS, 'utf8').startsWith('#!/usr/bin/env node')
    ? []
    : ['the built plans command does not start with its shebang'];
  accessSync(PLANS, constants.X_OK);
  lay();
  putCase('proof-kind');
  const accepted = run(CASES, '--cases', './a-case');
  putCase('edge-kind');
  const refused = run(CASES, '--cases', './a-case');
  return [
    ...shebang,
    ...judge('a right case', accepted, 0, 'OK (1 case(s) as expected)'),
    ...judge(
      'a wrong case',
      refused,
      1,
      `found and not expected: proof-kind (error) at ${WORK_PLAN} [proofs]`,
    ),
    ...judge('a query', run(CASES, '--query', 'titles.rq'), 0, 'Rows (1)\n- ?title "The terms"'),
    ...judge('every case, of which there is none', run(CASES), 2, 'missing-file: '),
    ...judge('the plans command', run(PLANS, '--root', 'alpha=plans'), 1, `Errors (1)\n${FAULT}\n`),
    ...judge('a root that is a link', run(PLANS, '--root', 'alpha=linked-root'), 1, FAULT),
    ...judge('a link in a root', run(PLANS, '--root', 'alpha=with-link'), 2, 'link: '),
    ...judge('the plans command with no plans', run(PLANS), 0, 'This repository has no plans in '),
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
  rmSync(root, { recursive: true });
}
