#!/usr/bin/env node

/**
 * Skill-form validator.
 *
 * Each skill the shared skill walk finds under `.agent/skills/` meets the form
 * standards: the Agent Skills specification's limits on the frontmatter
 * `name` (`validate-skill-form-name.ts`) and the `compatibility`, the estate's
 * own two bounds on the `description` (`validate-skill-form-text-fields.ts`),
 * the modes a skill declares to claim the longer of those bounds
 * (`validate-skill-form-modes.ts`), the two size limits on the canonical file
 * (`validate-skill-form-size.ts`), and an
 * `evals/evals.json` that the eval runner's reader accepts, with a retained
 * result of its cases and with the `trigger-validation.json` beside it where
 * there is one (`validate-skill-form-evals.ts`). A skill that breaks one fails
 * the run, and each finding names the file, the standard, what was measured and
 * the limit.
 *
 * Where the walk finds more skills than a number to look at, the run asks for a
 * review of the newest ones, and refuses nothing for it
 * (`validate-skill-form-count.ts`).
 *
 * The skills read are the walk's: a real directory, at one of the three tiers
 * of `.agent/skills/`, that holds a `SKILL-CANONICAL.md`. A canonical file
 * beneath another skill's directory, and a skill directory that is a link, are
 * outside the walk and are not read (`validate-skill-form-estate.ts` says
 * why).
 *
 * The validator reads the estate and judges it. It keeps no list of
 * exemptions, reads no argument and writes nothing. The one number it holds
 * about the estate is the count of skills at which to look. It is a validator and not a test because its subject is the estate's
 * authored content, which a test never reads. Everything it decides is decided
 * in functions the tests prove: the judgement, the inspection over an injected
 * file view, and the verdict. This file only wires them to the disk, to that
 * number and to the process.
 *
 * It runs in the root `repo-validators:check`, which `pnpm check` runs at the
 * push hook and CI runs in its static checks.
 *
 * Exit 0: every skill read meets every standard. Exit 1: at least one finding.
 * Exit 2: the scan could not be made (a listing, probe or read failed, a
 * canonical file or a trigger file is not a regular file, the estate's skill
 * prefix could not be read, or no skill was found).
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { resolveRepoRoot } from '../../core/repo-root.js';
import { writeErrorLine, writeLine } from '../../core/terminal-output.js';
import { realCarriageReadFs } from '../../skills-adapter-generate/carriage-fs.js';
import { readRegularFileTextNoFollow } from '../../skills-adapter-generate/read-regular-file.js';

import { SKILL_COUNT_TO_LOOK_AT } from './validate-skill-form-count.js';
import { inspectSkillEstate } from './validate-skill-form-estate.js';
import type { SkillFormFs } from './validate-skill-form-readings.js';
import { describeVerdict } from './validate-skill-form-verdict.js';

/**
 * The repository this run reads.
 *
 * @remarks
 * The harness's project directory is deliberately not consulted: it names the
 * primary checkout, so a run inside a worktree would judge the wrong tree.
 * The root is the checkout this file is in.
 */
const repoRoot = resolveRepoRoot(import.meta.url, { projectDir: undefined });

/** The estate on disk, read through the adapter generator's own typed readers. */
const estateOnDisk: SkillFormFs = {
  listSubdirectoryNames: (relativeDirectory) =>
    realCarriageReadFs.listSubdirectoryNames(path.join(repoRoot, relativeDirectory)),
  entryKind: (relativePath) => realCarriageReadFs.entryKind(path.join(repoRoot, relativePath)),
  readRegularFileText: (relativePath) =>
    readRegularFileTextNoFollow(path.join(repoRoot, relativePath)),
};

const verdict = describeVerdict(await inspectSkillEstate(estateOnDisk), SKILL_COUNT_TO_LOOK_AT);
for (const line of verdict.outputLines) {
  writeLine(line);
}
for (const line of verdict.errorLines) {
  writeErrorLine(line);
}
process.exit(verdict.exitCode);
