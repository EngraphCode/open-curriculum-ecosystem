import { describe, expect, it } from 'vitest';

import {
  decideMissingGuardArtifact,
  describeGuardExit,
  describeGuardFailure,
  describeGuardStartFailure,
  GUARD_REPAIR_STEPS,
  resolveGuardExitCode,
} from './guard-runner-decisions.js';

describe('resolveGuardExitCode', () => {
  it('passes a clean allow (exit 0, no signal) through unchanged', () => {
    expect(resolveGuardExitCode(0, null)).toBe(0);
  });

  it('passes the guard fail-closed verdict (exit 2) through unchanged', () => {
    expect(resolveGuardExitCode(2, null)).toBe(2);
  });

  it('blocks (2) when the guard is killed by a signal — never coerces a null status to 0', () => {
    expect(resolveGuardExitCode(null, 'SIGKILL')).toBe(2);
  });

  it('blocks (2) on exit 1 — a broken/partial build (failed module load) must not fail open', () => {
    expect(resolveGuardExitCode(1, null)).toBe(2);
  });

  it.each([137, 3, -1])('blocks (2) on any other non-{0,2} exit code: %i', (code) => {
    expect(resolveGuardExitCode(code, null)).toBe(2);
  });

  it('blocks (2) when neither a code nor a signal is available', () => {
    expect(resolveGuardExitCode(null, null)).toBe(2);
  });
});

describe('describeGuardExit', () => {
  it.each([0, 2])('names no failure for a verdict exit: %i', (code) => {
    expect(describeGuardExit(code, null)).toBeUndefined();
  });

  it('names the exit code of a guard that crashed', () => {
    expect(describeGuardExit(1, null)).toBe('exited with code 1');
  });

  it('names the signal of a guard that was killed', () => {
    expect(describeGuardExit(null, 'SIGKILL')).toBe('was killed by SIGKILL');
  });

  it('names a failure when neither a code nor a signal is available', () => {
    expect(describeGuardExit(null, null)).toBe('ended without an exit code');
  });
});

describe('describeGuardFailure', () => {
  const message = describeGuardFailure({
    guardRelative: 'dist/some-guard.js',
    checkout: '/work/some-checkout',
    cause: 'exited with code 1',
  });

  it('says which guard failed, how, and that the call was blocked', () => {
    expect(message).toContain('dist/some-guard.js exited with code 1');
    expect(message).toContain('blocked');
  });

  it('gives a person the repair and the checkout to run it in', () => {
    expect(message).toContain('a person');
    expect(message).toContain('/work/some-checkout');
    expect(message).toContain(GUARD_REPAIR_STEPS);
  });
});

describe('describeGuardStartFailure', () => {
  const message = describeGuardStartFailure({
    guardRelative: 'dist/some-guard.js',
    checkout: '/work/some-checkout',
    detail: 'spawn node ENOENT',
  });

  it('says which guard could not start, why, and that the call was blocked', () => {
    expect(message).toContain('dist/some-guard.js could not start (spawn node ENOENT)');
    expect(message).toContain('blocked');
  });

  it('has the person check Node before the install and the build', () => {
    expect(message).toContain('/work/some-checkout');
    expect(message).toMatch(/Node is on the PATH.*pnpm install.*build/u);
  });
});

describe('decideMissingGuardArtifact', () => {
  const guardRelative = 'agent-tools/dist/src/hook-policy/pre-tool-use-dispatch.js';
  const checkout = '/work/some-checkout';

  it('fails OPEN (exit 0) so an unbuilt worktree can run the build instead of being bricked', () => {
    expect(decideMissingGuardArtifact({ guardRelative, checkout }).exitCode).toBe(0);
  });

  it('warns loudly: the call is marked UNGUARDED', () => {
    expect(decideMissingGuardArtifact({ guardRelative, checkout }).warning).toContain('UNGUARDED');
  });

  // Two distinct paths prove the artefact name is interpolated, not hardcoded.
  it.each([
    'agent-tools/dist/src/hook-policy/pre-tool-use-dispatch.js',
    'agent-tools/dist/src/hook-policy/some-renamed-dispatcher.js',
  ])('warns loudly: names which guard artefact is missing (%s)', (path) => {
    expect(decideMissingGuardArtifact({ guardRelative: path, checkout }).warning).toContain(path);
  });

  // An agent may be working in another checkout than the one whose guard is missing.
  it('states where the repair runs', () => {
    expect(decideMissingGuardArtifact({ guardRelative, checkout }).warning).toContain(
      `The repair, in ${checkout}, is:`,
    );
  });

  it('warns loudly: gives the repair so recovery is actionable', () => {
    expect(decideMissingGuardArtifact({ guardRelative, checkout }).warning).toContain(
      GUARD_REPAIR_STEPS,
    );
  });

  // The strict match is the proof that no `permissionDecision` is sent: one would
  // skip the person's own permission prompt.
  it('gives the warning to the person and to the agent, and makes no permission decision', () => {
    const { hookOutput, warning } = decideMissingGuardArtifact({ guardRelative, checkout });

    expect(hookOutput).toStrictEqual({
      systemMessage: warning,
      hookSpecificOutput: { hookEventName: 'PreToolUse', additionalContext: warning },
    });
  });

  // The turbo form builds the packages the guard imports first, and `--force=true`
  // makes it build anew, where `pnpm agent-tools:build` may restore a cached build.
  it('repairs with a build that also builds what the guard imports', () => {
    expect(GUARD_REPAIR_STEPS).toContain(
      'pnpm exec turbo run build --force=true --filter=@oaknational/agent-tools',
    );
  });
});
