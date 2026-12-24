/**
 * The manifest a run writes beside its evidence: what was evaluated, by
 * blob id, and how.
 *
 * @remarks
 * Appendix E of the specification framework note asks for retained evidence
 * of the actual skill versions delivered: versions, runtime configuration
 * and the cases that ran. The manifest names files by the blob id git gives
 * them, computed by git itself through the seams, so a reader can tie a
 * result to a committed version without trusting the run's word for the
 * repository state. Pure.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import type { SuiteStanding } from './standing.js';
import type { RunFailure, RunNote } from './verdicts.js';

/** A git object id: forty hex characters, or sixty-four in a SHA-256 repository. */
const OBJECT_ID = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/u;

/**
 * The blob ids `git hash-object` printed for `paths` in `dir`, one per line in path order; a count that differs or a line that is no object id is refused.
 *
 * @remarks
 * Git defines a blob id, so git computes it. Hashing the content here with a SHA-1 primitive would re-implement git's object header and trip the weak-hash scanner rule, whose stock cure (SHA-256) would change the value.
 */
export function blobIdsFromHashObject(
  stdout: string,
  paths: readonly string[],
  dir: string,
): Result<readonly string[], Error> {
  const ids = stdout.split(/\r?\n/u);
  if (ids.length !== paths.length) {
    return err(
      new Error(
        `git hash-object gave ${String(ids.length)} ids for ${String(paths.length)} files in ${dir}`,
      ),
    );
  }
  const malformed = ids.find((id) => !OBJECT_ID.test(id));
  return malformed === undefined
    ? ok(ids)
    : err(
        new Error(`git hash-object gave ${JSON.stringify(malformed)}, not an object id, in ${dir}`),
      );
}

/** One evaluated file and its blob id. */
export interface ManifestFile {
  readonly path: string;
  readonly blob: string;
}

/** One skill the plugin carried: its host name, its canonical directory, both file sets by blob id, and the sibling references projected under it by their canonical paths. */
export interface ManifestSkill {
  readonly hostSkill: string;
  readonly canonicalRelativeDir: string;
  readonly canonicalFiles: readonly ManifestFile[];
  readonly adapterFiles: readonly ManifestFile[];
  /** Files of other skills' `references/` the skill's files link, carried under `references/<sibling>/`; paths relative to the repository root. */
  readonly sharedReferenceFiles: readonly ManifestFile[];
}

/** One file a case was to write, and where one run's copy of it is kept. */
export interface WrittenFile {
  readonly caseName: string;
  readonly arm: string;
  readonly run: number;
  /** The path the case declares, relative to the agent's working directory. */
  readonly path: string;
  /** The kept copy, relative to the evidence directory, or null when the run left no such file. */
  readonly kept: string | null;
}

/** What the manifest records about one suite invocation. */
export interface SuiteRecord {
  readonly suite: string;
  readonly ablation: string;
  readonly runs: number;
  /** The cases the runner was asked for. */
  readonly cases: readonly string[];
  /** The cases the runner's result names; a run that names one outside `cases` is refused, so a recorded difference is a case asked for that did not run. */
  readonly ran: readonly string[];
  /** The runner's argv, the plugin directory as `<plugin>`. */
  readonly command: readonly string[];
  readonly resultFile: string;
  readonly costUsd: number;
  readonly claudeVersion: string | undefined;
  readonly partial: boolean;
  /** Every run that did not pass, each failed assertion by number, read from the result's graders. */
  readonly failures: readonly RunFailure[];
  /** Every run that passed though the runner recorded an error for it. */
  readonly notes: readonly RunNote[];
  /** Every file a case was to write, for every run of it that left a trace. */
  readonly written: readonly WrittenFile[];
}

/** The inputs a manifest is composed from. */
export interface ManifestInput {
  readonly startedAt: string;
  readonly repoHead: string;
  readonly worktreeClean: boolean;
  readonly agentToolsVersion: string;
  /** Whether the suite was real or a placeholder when it ran. */
  readonly standing: SuiteStanding;
  /** The skill under evaluation. */
  readonly skill: ManifestSkill;
  /** The skills carried beside it for a case that exercises a handoff. */
  readonly carried: readonly ManifestSkill[];
  readonly runner: string;
  readonly model: string | undefined;
  readonly judgeModel: string | undefined;
  readonly suites: readonly SuiteRecord[];
}

/**
 * How the plugin presents each skill to the agent under test; recorded so a
 * reader of the evidence knows what the with-arm had and the without-arm
 * did not.
 */
const PLUGIN_SKILL_FORM =
  "the adapter's frontmatter over the canonical body, references carried beside and a sibling's linked references under references/<sibling>/; the method never placed in the workspace";

function skillRecord(skill: ManifestSkill) {
  return {
    host_skill: skill.hostSkill,
    canonical_dir: skill.canonicalRelativeDir,
    canonical_files: skill.canonicalFiles,
    adapter_files: skill.adapterFiles,
    shared_reference_files: skill.sharedReferenceFiles,
  };
}

/** The manifest text, keys in a fixed order, one trailing newline. */
export function manifestText(input: ManifestInput): string {
  const manifest = {
    schema_version: '1.6.0',
    started_at: input.startedAt,
    repo_head: input.repoHead,
    worktree_clean: input.worktreeClean,
    agent_tools_version: input.agentToolsVersion,
    standing: input.standing,
    ...skillRecord(input.skill),
    carried_skills: input.carried.map(skillRecord),
    plugin_skill_form: PLUGIN_SKILL_FORM,
    runner: {
      command: input.runner,
      model: input.model ?? 'the runner default',
      judge_model: input.judgeModel ?? 'the runner default',
    },
    suites: input.suites,
  };
  return `${JSON.stringify(manifest, null, 2)}\n`;
}
