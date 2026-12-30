import { type Result } from '@oaknational/result';

/**
 * A subprocess runner seam: runs its binary with `args` from `cwd`,
 * returning its result on a zero exit or the underlying error on a non-zero exit —
 * the Result pattern (ADR-088), never a throw, so a subprocess failure is visible
 * to the type system at every call site.
 *
 * @remarks
 * `T` is the captured-output shape: `string` for runners whose stdout the caller
 * consumes (git), `void` for runners that only signal success/failure (pnpm,
 * which inherits stdio so there is nothing to capture).
 *
 * The one seam shape for spawn's git and pnpm runners, named `SpawnGitRunner` and
 * `PnpmRunner`.
 */
export type CommandRunner<T = string> = (args: readonly string[], cwd: string) => Result<T, Error>;
