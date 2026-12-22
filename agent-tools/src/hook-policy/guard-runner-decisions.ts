/**
 * Pure verdict logic for the PreToolUse guard shim
 * (`.claude/hooks/run-pretooluse-guard.mjs`).
 *
 * Extracted so the security-critical decisions are unit-tested in isolation; the
 * shim imports this committed source directly (Node strips the types at runtime)
 * and stays a thin IO orchestrator. Two verdicts live here:
 * {@link resolveGuardExitCode} (a present guard's outcome — fails closed) and
 * {@link decideMissingGuardArtifact} (an unbuilt guard — fails open, loudly).
 * {@link describeGuardFailure} and {@link describeGuardStartFailure} word the refusal
 * a person reads.
 *
 * @packageDocumentation
 */

/**
 * Map a spawned guard's outcome to the hook exit code, failing closed.
 *
 * Claude Code blocks a tool call on exit 2. Any other non-zero exit is a hook
 * failure, which blocks only where the registration sets
 * `onFailure: "block"`. The guards only ever exit `0`
 * (allow, or a stdout deny-payload) or `2` (fail closed). Treat those as a
 * closed set: a signal kill (`status === null`), a broken module load
 * (`status === 1`), or any other value is an unavailable guard and must block.
 *
 * The signature takes only the child's `code` and `signal` — never the
 * break-glass env — so a present-but-broken guard cannot be bypassed.
 *
 * @param code - The child process exit code, or `null` when killed by a signal.
 * @param signal - The terminating signal, or `null` on a normal exit.
 * @returns `0` only for a clean allow; `2` (block) for every other outcome.
 *
 * @example
 *
 * ```ts
 * resolveGuardExitCode(null, 'SIGKILL'); // 2 — killed, fail closed
 * resolveGuardExitCode(1, null);         // 2 — broken build, fail closed
 * resolveGuardExitCode(0, null);         // 0 — allow
 * ```
 */
export function resolveGuardExitCode(code: number | null, signal: NodeJS.Signals | null): number {
  if (signal !== null) {
    return 2;
  }
  if (code === 0 || code === 2) {
    return code;
  }
  return 2;
}

/**
 * What a person runs to build or repair a guard, in order, in the checkout that
 * needs it. The turbo form also builds the workspaces the guard imports, which
 * `pnpm agent-tools:build` does not. `.agent/hooks/README.md` gives the same
 * steps in prose (Markdown cannot import this constant).
 */
export const GUARD_REPAIR_STEPS =
  'pnpm install, then pnpm exec turbo run build --filter=@oaknational/agent-tools';

/**
 * Say how a guard failed, for {@link describeGuardFailure}.
 *
 * @param code - The child process exit code, or `null` when killed by a signal.
 * @param signal - The terminating signal, or `null` on a normal exit.
 * @returns The failure in words, or `undefined` when the guard gave a verdict
 *   (exit `0` or `2`): on exit `2` the guard has already said why.
 */
export function describeGuardExit(
  code: number | null,
  signal: NodeJS.Signals | null,
): string | undefined {
  if (signal !== null) {
    return `was killed by ${signal}`;
  }
  if (code === null) {
    return 'ended without an exit code';
  }
  return code === 0 || code === 2 ? undefined : `exited with code ${code}`;
}

/**
 * Word the refusal for a guard that is built and failed: what failed, that the
 * call was blocked, and the repair. The repair is addressed to a person in an
 * ordinary terminal, because the failed guard also refuses the agent's commands.
 *
 * @param failure - The guard's repo-relative path, the checkout it belongs to,
 *   and how it failed.
 */
export function describeGuardFailure(failure: {
  readonly guardRelative: string;
  readonly checkout: string;
  readonly cause: string;
}): string {
  return (
    `PreToolUse guard failed: ${failure.guardRelative} ${failure.cause}. ` +
    `This tool call was blocked. To repair it, a person runs these in an ordinary terminal, ` +
    `in ${failure.checkout}: ${GUARD_REPAIR_STEPS}.`
  );
}

/**
 * Word the refusal for a guard whose process could not start. The repair begins
 * with Node, because a build does not mend a missing or moved Node.
 *
 * @param failure - The guard's repo-relative path, the checkout it belongs to,
 *   and the start error.
 */
export function describeGuardStartFailure(failure: {
  readonly guardRelative: string;
  readonly checkout: string;
  readonly detail: string;
}): string {
  return (
    `PreToolUse guard failed: ${failure.guardRelative} could not start (${failure.detail}). ` +
    `This tool call was blocked. To repair it, a person checks that Node is on the PATH, ` +
    `then runs these in an ordinary terminal, in ${failure.checkout}: ${GUARD_REPAIR_STEPS}.`
  );
}

/** The shim's verdict when a guard artefact is not built. */
export interface MissingGuardArtifactDecision {
  /** Always `0` (allow): a not-built guard fails OPEN, not closed. */
  readonly exitCode: 0;
  /** Loud warning naming the missing artefact and the rebuild command. */
  readonly warning: string;
}

/**
 * Decide what the shim does when a PreToolUse guard artefact is **not built**.
 *
 * Fail OPEN (exit `0`) with a loud warning, so a fresh checkout or branch-switched
 * worktree can run the build instead of being bricked — blocking here would also
 * block the install and the build needed to recover, an
 * unrecoverable catch-22. This is deliberately distinct from a *present-but-broken*
 * guard (crashed, killed, or a failed module load), which still fails closed via
 * {@link resolveGuardExitCode}: a built guard that misbehaves is a more suspicious
 * signal than one that simply is not built yet.
 *
 * The "loud" warning is the observability guarantee: on an exit-`0` allow the harness
 * does not surface the hook's stderr, so the caller persists this to a durable log.
 *
 * Takes only the artefact path — never the guarded command or edited content — so no
 * caller payload (and thus no PII) can leak into the warning or the log.
 *
 * @param guardRelative - The repo-relative path of the guard artefact that is missing.
 * @returns An allow verdict (`exitCode: 0`) plus the loud warning to emit.
 *
 * @example
 *
 * ```ts
 * decideMissingGuardArtifact('agent-tools/dist/src/hook-policy/pre-tool-use-dispatch.js');
 * // { exitCode: 0, warning: 'PreToolUse guard not built: … ran UNGUARDED. Rebuild: …' }
 * ```
 */
export function decideMissingGuardArtifact(guardRelative: string): MissingGuardArtifactDecision {
  return {
    exitCode: 0,
    warning:
      `PreToolUse guard not built: ${guardRelative} — this tool call ran UNGUARDED. ` +
      `Rebuild: ${GUARD_REPAIR_STEPS}.`,
  };
}
