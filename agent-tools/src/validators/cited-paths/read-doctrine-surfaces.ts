/**
 * Read the doctrine surfaces whose path citations must resolve.
 *
 * Scope is the doctrine a seat internalises (skills, rules, directives,
 * sub-agent definitions and the entry points), not every authored surface: the
 * plans, reports and memory quote paths as history, and `.agent/practice-core/`
 * cites the lineage's layout by design (PDR-105). Widening the roots is a
 * deliberate step: the new root's findings are cured in the same change.
 *
 * @packageDocumentation
 */

import {
  type AuthoredFile,
  type AuthoredSurfaceFs,
  discoverAuthoredFiles,
} from '../../core/authored-surfaces.js';

/** Doctrine surfaces walked recursively. */
const SCANNED_ROOTS: readonly string[] = [
  '.agent/directives',
  '.agent/rules',
  '.agent/skills',
  '.agent/sub-agents',
];

/** Entry points: the files a seat reads before anything else. */
const SCANNED_ROOT_FILES: readonly string[] = [
  'AGENTS.md',
  'CLAUDE.md',
  '.github/copilot-instructions.md',
  'CONTRIBUTING.md',
  'README.md',
  'RULES_INDEX.md',
  '.agent/README.md',
  '.agent/HUMANS.md',
  '.agent/practice-index.md',
];

const SCANNED_EXTENSIONS: ReadonlySet<string> = new Set(['.md']);

/**
 * Scope exclusions: archives and the pre-transplant snapshot are history, not
 * live doctrine, and an eval run's captures are history, not doctrine.
 */
const EXCLUDED_PATH_FRAGMENTS: readonly string[] = ['/archive/', '/evals/results/'];

/**
 * The host's history roots, excluded by prefix: frozen backlogs, archived
 * records, the host's architectural decision records. Host data, so each
 * estate declares its own; the general fragments above are shared text.
 */
const HOST_EXCLUDED_ROOTS: readonly string[] = [
  '.agent/analysis/',
  '.agent/plans-backlog-2026-07/',
  '.agent/plans-v0-sketch-2026-07-21/',
  'docs/architecture/architectural-decisions/',
];

/**
 * Read every live doctrine file the repository tracks.
 *
 * @param repoRoot - Absolute path of the repository root.
 * @param tracked - The tracked files and the directories they imply; nothing
 * outside it is entered or read.
 * @param surfaceFs - File-system port; the process's own by default.
 * @returns The files, with repo-relative paths, in walk order.
 *
 * @example
 * ```ts
 * const files = await readDoctrineSurfaces(repoRoot, tracked);
 * const findings = findMissingPathCitations(files, (target) => tracked.has(target));
 * ```
 */
export async function readDoctrineSurfaces(
  repoRoot: string,
  tracked: ReadonlySet<string>,
  surfaceFs?: AuthoredSurfaceFs,
): Promise<readonly AuthoredFile[]> {
  return discoverAuthoredFiles(
    repoRoot,
    {
      roots: SCANNED_ROOTS,
      rootFiles: SCANNED_ROOT_FILES,
      extensions: SCANNED_EXTENSIONS,
      excludedPathFragments: EXCLUDED_PATH_FRAGMENTS,
      excludedRoots: HOST_EXCLUDED_ROOTS,
      universe: tracked,
    },
    surfaceFs,
  );
}
