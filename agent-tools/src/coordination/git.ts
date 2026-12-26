import { execFileSync } from 'node:child_process';

import { err, isErr, ok, type Result } from '@oaknational/result';

/** Runs git with the given arguments from `cwd`, gives it `input` to read where there is any, and returns its stdout. */
export type GitRunner = (
  args: readonly string[],
  cwd: string,
  input?: string,
) => Result<string, Error>;

/** The most that git may print, in bytes: the paths of a large repository pass the one mebibyte that Node allows by itself. */
const MOST_PRINTED = 64 * 1024 * 1024;

/**
 * The real git runner: runs `git` by name, with `PATH` as the trust root, and
 * translates a non-zero exit into an `err` Result at this single library
 * boundary. Unit tests inject a fake runner; this default is exercised only
 * at the composition edge.
 */
export const realGitRunner: GitRunner = (args, cwd, input) => {
  try {
    return ok(
      execFileSync('git', [...args], {
        cwd,
        encoding: 'utf8',
        maxBuffer: MOST_PRINTED,
        ...(input !== undefined && { input }),
        stdio: [input === undefined ? 'ignore' : 'pipe', 'pipe', 'pipe'],
      }),
    );
  } catch (error) {
    return err(error instanceof Error ? error : new Error(String(error), { cause: error }));
  }
};

const FULL_SHA_PATTERN = /^[0-9a-f]{40}$/u;

export interface ResolveRefToCommitShaInput {
  /** The ref to resolve (e.g. `origin/main`, a tag, or a sha prefix). */
  readonly ref: string;
  /** Directory inside the repository to resolve against. */
  readonly cwd: string;
  /** Git seam (defaults to {@link realGitRunner}). */
  readonly runGit?: GitRunner;
}

/**
 * Resolve a ref to the FULL sha of the commit it points at.
 *
 * @remarks
 * Uses `rev-parse --verify` with a `^{commit}` peel so annotated tags resolve
 * to their commit, and never `--short` — the abbreviation length grows with
 * ambiguity, while the coordination branch suffix is defined as the first six
 * characters of the full sha. `--end-of-options` keeps a ref that begins with
 * a dash from being read as a flag.
 */
export function resolveRefToCommitSha(input: ResolveRefToCommitShaInput): Result<string, Error> {
  const runGit = input.runGit ?? realGitRunner;
  const resolved = runGit(
    ['rev-parse', '--verify', '--end-of-options', `${input.ref}^{commit}`],
    input.cwd,
  );
  if (isErr(resolved)) {
    return err(
      new Error(
        `coordination: cannot resolve ref '${input.ref}' to a commit — ` +
          'fetch it first (git fetch origin) or pass a --base <ref> that exists in this repository',
        { cause: resolved.error },
      ),
    );
  }

  const sha = resolved.value.trim();
  if (!FULL_SHA_PATTERN.test(sha)) {
    return err(
      new Error(
        `coordination: git rev-parse returned '${sha}' for ref '${input.ref}' — ` +
          'expected a full 40-hex commit sha',
      ),
    );
  }
  return ok(sha);
}
