import { posix } from 'node:path';

import { err, ok, type Result } from '@oaknational/result';

import type { SuiteSelection } from './args.js';
import type { PathReplacement } from './evidence.js';
import type { SuiteRecord } from './manifest.js';
import { captureVersions, writeManifest, type EvaluatedVersions } from './manifest-writer.js';
import { planSuites, type PlannedSuite } from './plan.js';
import { writeAll, type LoadOptions } from './plugin.js';
import { prepare, type Prepared } from './prepare.js';
import type { SkillEvalsSeams } from './seams.js';
import type { SuiteStanding } from './standing.js';
import { executeSuite, type SuiteOptions, type SuiteRun } from './suite.js';

/**
 * The orchestration: project a skill's declared evals into a temporary
 * plugin, run them through `claude plugin eval`, and retain the evidence
 * under the skill's `evals/results/`.
 *
 * @remarks
 * Every effect goes through {@link SkillEvalsSeams}, so the whole sequence
 * is provable from literal inputs. The suites run in order and the first
 * failure stops the spend; the manifest names exactly the cases the runner
 * was asked for beside the cases its result names.
 *
 * @packageDocumentation
 */

/** What a run needs. */
export interface RunOptions extends LoadOptions, SuiteOptions {
  readonly suite: SuiteSelection;
  readonly keepPlugin: boolean;
  readonly agentToolsVersion: string;
}

/** Where a run left its evidence. */
export interface RunSummary {
  readonly outDir: string;
  readonly pluginDir: string;
  /** The standing `evals.json` declares, for every suite of the run. */
  readonly standing: SuiteStanding;
  readonly suites: readonly SuiteRecord[];
}

/** A filesystem-safe form of the clock. */
function stamp(now: Date): string {
  return `${now.toISOString().slice(0, 19).replaceAll(':', '-')}Z`;
}

/** Run the planned suites in order; the first failure stops the spend. */
function executeSuites(
  options: RunOptions,
  seams: SkillEvalsSeams,
  planned: readonly PlannedSuite[],
  pluginDir: string,
  outDir: string,
): Result<readonly SuiteRecord[], Error> {
  const replacements: readonly PathReplacement[] = [
    { from: pluginDir, to: '<plugin>' },
    { from: options.repoRoot, to: '<repo>' },
  ];
  const records: SuiteRecord[] = [];
  for (const plan of planned) {
    const suiteRun: SuiteRun = {
      options,
      seams,
      pluginDir,
      outDir,
      suite: plan.suite,
      cases: plan.cases,
      scaffold: plan.scaffold,
      writes: plan.writes,
      replacements,
    };
    const record = executeSuite(suiteRun);
    if (!record.ok) {
      return record;
    }
    records.push(record.value);
  }
  return ok(records);
}

interface Staged {
  readonly pluginDir: string;
  readonly outDir: string;
  readonly startedAt: Date;
  readonly versions: EvaluatedVersions;
}

/**
 * Make the evidence directory, named by the clock, fresh: a run that starts in
 * the same second as another refuses rather than write into its evidence. Then
 * write the plugin to a fresh temporary directory and capture the versions it
 * carries, before any suite runs.
 */
function stage(
  options: RunOptions,
  seams: SkillEvalsSeams,
  prepared: Prepared,
): Result<Staged, Error> {
  const startedAt = seams.now();
  const canonicalDir = prepared.loaded.projection.skill.canonicalRelativeDir;
  const outDir = posix.join(options.repoRoot, canonicalDir, 'evals', 'results', stamp(startedAt));
  const fresh = seams.makeFreshDir(outDir);
  if (!fresh.ok) {
    return err(
      new Error(`the evidence directory ${outDir} cannot be made fresh: ${fresh.error.message}`),
    );
  }
  const pluginDir = seams.makeTempDir('oce-skill-evals-');
  if (!pluginDir.ok) {
    return pluginDir;
  }
  const written = writeAll(pluginDir.value, prepared.pluginFiles, seams);
  if (!written.ok) {
    return written;
  }
  const versions = captureVersions(options.repoRoot, prepared.evaluated, prepared.carried, seams);
  return versions.ok
    ? ok({ pluginDir: pluginDir.value, outDir, startedAt, versions: versions.value })
    : versions;
}

/** Project, run and retain. The temporary plugin is removed unless `keepPlugin`. */
export function runSkillEvals(
  options: RunOptions,
  seams: SkillEvalsSeams,
): Result<RunSummary, Error> {
  const prepared = prepare(options, seams);
  if (!prepared.ok) {
    return prepared;
  }
  const planned = planSuites(options, prepared.value.loaded);
  if (!planned.ok) {
    return planned;
  }
  const staged = stage(options, seams, prepared.value);
  if (!staged.ok) {
    return staged;
  }
  const { pluginDir, outDir, startedAt, versions } = staged.value;
  const { standing } = prepared.value.loaded.projection.fixture;
  const suites = executeSuites(options, seams, planned.value, pluginDir, outDir);
  if (!suites.ok) {
    return suites;
  }
  const manifest = writeManifest({
    ...options,
    seams,
    versions,
    outDir,
    startedAt,
    standing,
    suites: suites.value,
  });
  if (!manifest.ok) {
    return manifest;
  }
  const removed = options.keepPlugin ? ok(undefined) : seams.removeDir(pluginDir);
  return removed.ok ? ok({ outDir, pluginDir, standing, suites: suites.value }) : removed;
}

/** What a projection-only invocation needs. */
export interface ProjectOptions extends LoadOptions {
  readonly out: string;
}

/** Write the projected plugin to `out` for inspection; nothing runs. */
export function projectSkillEvals(
  options: ProjectOptions,
  seams: SkillEvalsSeams,
): Result<{ readonly files: number }, Error> {
  const prepared = prepare(options, seams);
  if (!prepared.ok) {
    return prepared;
  }
  const written = writeAll(options.out, prepared.value.pluginFiles, seams);
  return written.ok ? ok({ files: prepared.value.pluginFiles.length }) : written;
}
