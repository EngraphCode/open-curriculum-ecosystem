/**
 * Run the cases of one `evals.json` in sessions that have no skill at all, and keep the evidence.
 *
 *   node run-without-skill.ts <evals.json> <results folder> <runs> <ceiling in US dollars> [case glob] [model]
 *
 * The first two are paths from the root of this checkout. `skill-evals run` runs a suite with the skill, or
 * on both sides at once. This runs the third: the plugin it makes holds the cases and no skill. All else is
 * the built agent-tools' own (`pnpm agent-tools:build` first): the projection of the cases, the judges, the
 * call of the runner, the scrubbing of machine-local paths and what is kept. Two graders are left out, since
 * they ask about a skill that is not there.
 */
import { basename, posix, resolve } from 'node:path';

import { SKILL_EVALS_DEFAULTS } from '../../../agent-tools/dist/src/skill-evals/args.js';
import { parseSkillEvalsFixture } from '../../../agent-tools/dist/src/skill-evals/fixture.js';
import {
  declaredWrites,
  projectedCaseNames,
  projectSuite,
} from '../../../agent-tools/dist/src/skill-evals/project.js';
import {
  realSkillEvalsSeams,
  type SkillEvalsSeams,
} from '../../../agent-tools/dist/src/skill-evals/seams.js';
import { executeSuite } from '../../../agent-tools/dist/src/skill-evals/suite.js';

const [casesFile, resultsFolder, runs, maxCostUsd, caseGlob, model = 'opus'] = process.argv.slice(2);
if (casesFile === undefined || resultsFolder === undefined || maxCostUsd === undefined) {
  console.error('needs: <evals.json> <results folder> <runs> <ceiling in US dollars> [case glob] [model]');
  process.exit(2);
}
const runCount = Number(runs);
if (!Number.isInteger(runCount) || runCount < 1) {
  console.error(`the run count must be a whole number from 1 up, and it is "${runs}"`);
  process.exit(2);
}
const ceilingUsd = Number(maxCostUsd);
if (!Number.isFinite(ceilingUsd) || ceilingUsd <= 0) {
  console.error(`the ceiling in US dollars must be a number above 0, and it is "${maxCostUsd}"`);
  process.exit(2);
}
const repoRoot = resolve(import.meta.dirname, '../../..');

type Outcome<T> = { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: Error };

/** The value, or the end of the run with its cause. */
function must<T>(result: Outcome<T>): T {
  if (!result.ok) {
    throw result.error;
  }
  return result.value;
}

const real = realSkillEvalsSeams();

/**
 * The runner calls its only arm `with`, whatever the plugin holds. Here no session had the skill, so the arm
 * is renamed as the result is read: the kept result, the answers and the manifest all say `without`.
 */
const seams: SkillEvalsSeams = {
  ...real,
  readText: (path) => {
    const text = real.readText(path);
    if (!text.ok || text.value === undefined || basename(path) !== 'result-cases.json') {
      return text;
    }
    const result = JSON.parse(text.value);
    for (const each of result.cases) {
      each.arms = { without: each.arms.with };
    }
    return { ...text, value: `${JSON.stringify(result, null, 2)}\n` };
  },
};

const fixture = must(
  parseSkillEvalsFixture(must(seams.readText(posix.join(repoRoot, casesFile))) ?? ''),
);
const input = {
  fixture,
  triggers: [],
  skill: {
    name: fixture.skill_name,
    hostSkill: `oak-${fixture.skill_name}`,
    canonicalRelativeDir: `.agent/skills/${fixture.skill_name}`,
  },
  carried: [],
  maxTurns: 30,
  timeoutSeconds: 600,
  triggerMaxTurns: 4,
};
const files = must(projectSuite(input)).filter(
  ({ path }) => !/\/graders\/skill-(?:fired|files-readable)\.md$/u.test(path),
);

const startedAt = seams.now();
const stamp = `${startedAt.toISOString().slice(0, 19).replaceAll(':', '-')}Z`;
const outDir = posix.join(repoRoot, resultsFolder, stamp);
const git = must(seams.gitState(repoRoot));
const [casesBlob] = must(seams.blobIds(repoRoot, [casesFile]));
must(seams.makeFreshDir(outDir));
const pluginDir = must(seams.makeTempDir('oce-skill-evals-'));
console.log(`plugin: ${pluginDir}\nevidence: ${outDir}`);

const pluginManifest = {
  name: 'cases-without-a-skill',
  version: '0.0.0',
  description: 'Eval cases, and no skill',
};
must(
  seams.writeText(
    posix.join(pluginDir, '.claude-plugin/plugin.json'),
    `${JSON.stringify(pluginManifest, null, 2)}\n`,
    false,
  ),
);
for (const file of files) {
  must(seams.writeText(posix.join(pluginDir, file.path), file.content, file.executable));
}

const suite = must(
  executeSuite({
    options: {
      ablation: 'none',
      runs: runCount,
      maxCostUsd: ceilingUsd,
      judgeModel: SKILL_EVALS_DEFAULTS.judgeModel,
      model,
      caseGlob,
    },
    seams,
    pluginDir,
    outDir,
    suite: 'cases',
    cases: projectedCaseNames(input),
    scaffold: true,
    writes: declaredWrites(input),
    replacements: [
      { from: pluginDir, to: '<plugin>' },
      { from: repoRoot, to: '<repo>' },
    ],
  }),
);

const manifest = {
  schema_version: '1.6.0',
  started_at: startedAt.toISOString(),
  repo_head: git.head,
  worktree_clean: git.clean,
  standing: fixture.standing,
  host_skill: null,
  plugin_skill_form:
    'no skill: the plugin held the cases alone; the graders skill-fired and skill-files-readable were left out; the arm that the runner calls `with` is renamed `without`',
  cases_file: { path: casesFile, blob: casesBlob },
  runner: { command: 'claude', model, judge_model: SKILL_EVALS_DEFAULTS.judgeModel },
  suites: [suite],
};
must(
  seams.writeText(
    posix.join(outDir, 'manifest.json'),
    `${JSON.stringify(manifest, null, 2)}\n`,
    false,
  ),
);
must(seams.removeDir(pluginDir));
console.log(`cost: ${suite.costUsd}; ran: ${suite.ran.join(' ')}; partial: ${suite.partial}`);
