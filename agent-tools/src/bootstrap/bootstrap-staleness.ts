/**
 * Whether a workspace dependency's built `dist` is older than what it is built
 * from, so that the install bootstrap must build it again.
 *
 * Pure: the filesystem is reached through a seam, which
 * `bootstrap-helpers-io.ts` binds to `node:fs` (ADR-078).
 *
 * @packageDocumentation
 */
import path from 'node:path';

/** One directory entry: its name and whether it is itself a directory. */
export interface WorkspaceDepDirEntry {
  readonly name: string;
  readonly isDirectory: boolean;
}

/**
 * Minimal filesystem seam for the staleness decision, injected so both the
 * decision AND its recursive `src` walk stay pure functions testable with a
 * fake (ADR-078). The primitives are deliberately thin — a single mtime, a
 * directory existence check, and one non-recursive directory listing — so the
 * production binding in `bootstrap-helpers-io.ts` is only `node:fs` wiring with
 * no branching logic worth a real-IO test. Mirrors the `WatcherStalenessIo`
 * split.
 */
export interface WorkspaceDepFsIo {
  /** mtime (ms since the epoch) of a file or directory, or the literal `'missing'` when it is absent. */
  readonly statMtimeMs: (filePath: string) => number | 'missing';
  /** Whether `dir` exists as a directory. */
  readonly dirExists: (dir: string) => boolean;
  /** The immediate entries of `dir` (not recursive); the caller recurses on directories. */
  readonly readDirEntries: (dir: string) => readonly WorkspaceDepDirEntry[];
}

/**
 * Newest mtime (ms since the epoch) of `dir` and of everything under it, walked
 * recursively through the seam, or `-Infinity` when `dir` is absent. A
 * directory's own mtime counts, so a file deleted from it reads as a change. A
 * listed entry that has since vanished (`statMtimeMs` reads `'missing'`) is
 * skipped rather than treated as newest.
 */
function newestMtimeMs(dir: string, io: WorkspaceDepFsIo): number {
  if (!io.dirExists(dir)) {
    return -Infinity;
  }
  const entryMtimesMs = io.readDirEntries(dir).map(({ name, isDirectory }) => {
    const entryPath = path.join(dir, name);
    return isDirectory ? newestMtimeMs(entryPath, io) : presentMtimeMs(entryPath, io);
  });
  return Math.max(presentMtimeMs(dir, io), ...entryMtimesMs);
}

/** A path's mtime, or `-Infinity`, which is newer than nothing, when it is absent. */
function presentMtimeMs(filePath: string, io: WorkspaceDepFsIo): number {
  const mtimeMs = io.statMtimeMs(filePath);
  return mtimeMs === 'missing' ? -Infinity : mtimeMs;
}

/**
 * Build-config inputs, at the dep's root, whose change must rebuild it exactly
 * as a src change does. `package.json` is one: tsup marks a package's
 * dependencies and peer dependencies external. `tsconfig.json` is one because
 * `tsconfig.build.json` extends it.
 */
const BUILD_CONFIG_INPUTS = [
  'package.json',
  'tsconfig.json',
  'tsconfig.build.json',
  'tsup.config.ts',
] as const;

/** A workspace dep, as the staleness decision reads it. */
export interface WorkspaceDepBuild {
  /** Absolute path to the workspace dep directory (holds `src/` and `dist/`). */
  readonly depDir: string;
  /** The dep's witness artifact names, relative to its `dist/`. */
  readonly distArtifacts: readonly string[];
  /**
   * Absolute paths of files outside the dep that its build reads: the shared
   * compiler options its `tsconfig.json` extends, and the built output of each
   * closure member it depends on, whose `dist` its build imports.
   */
  readonly upstreamInputs: readonly string[];
}

/**
 * Decide whether a workspace dep's built `dist` is stale relative to its
 * inputs — i.e. whether the install bootstrap must rebuild it.
 *
 * `buildWorkspaceDep` must rebuild whenever the source has changed since the
 * last build, not merely when `dist` is absent. A warm checkout that pulls new
 * leaf-package source (new exports) over an existing `dist` would otherwise keep
 * the stale `dist`; agent-tools' own `tsc` then fails to compile against the
 * out-of-date `.d.ts`, bricking the fail-open PreToolUse Bash guard that imports
 * `agent-tools/dist` (MCP-472; the "freshness != liveness" class). Fresh
 * checkouts escape the original bug because `dist` is absent and so build.
 *
 * Stale when any witness dist artifact is missing, or the newest input is
 * strictly newer than the oldest present witness artifact. The inputs are
 * `src/` and every directory and file under it, each present build-config input
 * at the dep's root (`package.json`, `tsconfig.json`, `tsconfig.build.json`,
 * `tsup.config.ts`), and each present upstream input. An upstream dep rebuilt
 * earlier in the same install is newer than this dep's `dist`, so a change to a
 * shared build factory reaches every dep built with it. The
 * witnesses are per-dep: each dep names one bundler output and one declaration
 * output from its own `dist` (a leaf package's `index.js` + `index.d.ts`; a
 * no-barrel config package's named entries), so the decision proves both build
 * steps ran without assuming a barrel the package does not ship. The oldest
 * witness is the reference so that a single out-of-date artifact (e.g. a stale
 * `.d.ts`) still forces a rebuild; the strict comparison means a freshly built
 * `dist` (written after its sources) is never treated as stale, so a warm
 * checkout with unchanged source still skips.
 *
 * The lockfile and the toolchain's versions (tsup, esbuild, typescript) are not
 * inputs. A bump there rarely changes a dep's exports, which is what breaks
 * agent-tools' own compile, and as an input it would rebuild every dep on any
 * dependency change in the workspace.
 *
 * @param dep - The dep's directory, witness artifacts and upstream inputs.
 * @param io - The filesystem seam supplying mtimes and the `src` directory walk.
 * @returns `true` when a rebuild is required, `false` when the built `dist` is current.
 */
export function workspaceDepDistIsStale(dep: WorkspaceDepBuild, io: WorkspaceDepFsIo): boolean {
  const distArtifactMtimesMs: number[] = [];
  for (const artifact of dep.distArtifacts) {
    const mtimeMs = io.statMtimeMs(path.join(dep.depDir, 'dist', artifact));
    if (mtimeMs === 'missing') {
      return true;
    }
    distArtifactMtimesMs.push(mtimeMs);
  }
  const oldestDistMtimeMs = Math.min(...distArtifactMtimesMs);
  const inputMtimesMs = [
    newestMtimeMs(path.join(dep.depDir, 'src'), io),
    ...BUILD_CONFIG_INPUTS.map((name) => presentMtimeMs(path.join(dep.depDir, name), io)),
    ...dep.upstreamInputs.map((input) => presentMtimeMs(input, io)),
  ];
  return Math.max(...inputMtimesMs) > oldestDistMtimeMs;
}
