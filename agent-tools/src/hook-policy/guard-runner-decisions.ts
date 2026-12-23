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
 * `pnpm agent-tools:build` does not, and TURBO_FORCE builds the guard anew, where the
 * cache could restore the failed one. `.agent/hooks/README.md` gives the same
 * steps in prose (Markdown cannot import this constant).
 */
export const GUARD_REPAIR_STEPS =
  'pnpm install, then TURBO_FORCE=true pnpm exec turbo run build --filter=@oaknational/agent-tools';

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
  /** Loud warning naming the missing artefact, and the repair with the checkout it runs in. */
  readonly warning: string;
  /** What the shim prints on stdout: the warning, for the person and for the agent. */
  readonly hookOutput: UnbuiltGuardHookOutput;
}

/**
 * The hook output that carries the unbuilt-guard warning on an exit-`0` allow.
 *
 * Claude Code shows `systemMessage` to the person and gives `additionalContext` to
 * the model (https://code.claude.com/docs/en/hooks). There is no
 * `permissionDecision`: `allow` would skip the person's own permission prompt.
 */
interface UnbuiltGuardHookOutput {
  readonly systemMessage: string;
  readonly hookSpecificOutput: {
    readonly hookEventName: 'PreToolUse';
    readonly additionalContext: string;
  };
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
 * The warning reaches the person and the agent through `hookOutput`, which the caller
 * prints as the only thing on stdout: on an exit-`0` allow Claude Code shows neither of
 * them the hook's stderr. The caller also persists the warning to a durable log.
 *
 * Takes only the artefact path and the checkout — never the guarded command or edited
 * content — so no caller payload can leak into the warning, the hook output or the log.
 *
 * @param missing - The guard artefact's repo-relative path, and the checkout it is
 *   missing from, which may not be the one the agent is working in.
 * @returns An allow verdict (`exitCode: 0`), the warning, and the hook output carrying it.
 *
 * @example
 *
 * ```ts
 * decideMissingGuardArtifact({
 *   guardRelative: 'agent-tools/dist/src/hook-policy/pre-tool-use-dispatch.js',
 *   checkout: '/work/some-checkout',
 * });
 * // { exitCode: 0,
 * //   warning: 'PreToolUse guard not built: … is UNGUARDED. The repair, in …, is: …',
 * //   hookOutput: { systemMessage: <warning>, hookSpecificOutput: { … } } }
 * ```
 */
export function decideMissingGuardArtifact(missing: {
  readonly guardRelative: string;
  readonly checkout: string;
}): MissingGuardArtifactDecision {
  const warning =
    `PreToolUse guard not built: ${missing.guardRelative} — this tool call is UNGUARDED. ` +
    `The repair, in ${missing.checkout}, is: ${GUARD_REPAIR_STEPS}.`;
  return {
    exitCode: 0,
    warning,
    hookOutput: {
      systemMessage: warning,
      hookSpecificOutput: { hookEventName: 'PreToolUse', additionalContext: warning },
    },
  };
}
