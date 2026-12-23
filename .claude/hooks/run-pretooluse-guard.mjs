#!/usr/bin/env node
// Verdict wrapper for the dist-built PreToolUse guards.
//
// The PreToolUse guards live in agent-tools/dist (gitignored, materialised by
// the build). Invoking `node <missing>.js` directly exits 1, a hook FAILURE that
// says nothing of the repair and gives no say over an unbuilt guard. This wrapper
// takes control of the verdict and splits the two failure shapes:
//
//   - guard PRESENT but broken (crashes, killed, failed module load, bad args):
//     fail CLOSED (exit 2) — a built guard that misbehaves is a suspicious signal.
//     The message names the cause and the repair.
//   - guard NOT BUILT (artefact missing): fail OPEN (exit 0) with a logged warning
//     that the person and the agent both see — blocking here would brick a fresh /
//     branch-switched worktree by also blocking the install and the build that
//     recover it.
//
// A failure this wrapper cannot answer for (it cannot start, or it runs past the
// hook's timeout) blocks through `onFailure: "block"` in .claude/settings.json.
//
// The security-critical decisions live in (and are unit-tested as)
// agent-tools/src/hook-policy/guard-runner-decisions.ts — committed source that
// Node imports directly (type-stripping). This file stays thin IO wiring.
//
// Build-free by necessity: it is the failsafe FOR a missing build artefact, so
// it cannot itself live in that artefact. Must remain at .claude/hooks/ — the
// repo-root depth ('..','..') is hardcoded.
import { spawn } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const BLOCK = 2; // Claude Code hook contract: exit 2 blocks and shows this hook's stderr.

const repoRoot =
  process.env.CLAUDE_PROJECT_DIR ?? resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const guardRelative = process.argv[2];
const log = (message) => process.stderr.write(`[hook-policy] ${message}\n`);

// Durable, best-effort observability for a fail-open allow: the warning on stdout is
// seen in the session, and this keeps it after the session, in the shared
// hook-error log at .claude/logs/hook-errors.log. That file's ADR-167 wrapper
// (.claude/hooks/_lib/log-hook-errors.sh) records only NON-zero exits, so it never
// captures an exit-0 fail-open; this is the complementary record for that case, in a
// deliberately simpler line format. Fully swallowed: a log-write failure must NEVER
// change the verdict or exit code — that would resurrect the catch-22 the fail-open
// exists to cure.
const appendHookErrorLog = (message) => {
  try {
    const logDir = resolve(repoRoot, '.claude', 'logs');
    mkdirSync(logDir, { recursive: true });
    appendFileSync(
      resolve(logDir, 'hook-errors.log'),
      `[${new Date().toISOString()}] hook-policy fail-open\n  ${message}\n\n`,
    );
  } catch {
    // best-effort observability only — never block on a log-write failure.
  }
};

// Load the fail-closed exit-code decision from committed source, co-located with
// this shim (the relative specifier resolves against this file, NOT
// CLAUDE_PROJECT_DIR). Node strips the types at runtime. A dynamic import is used
// so a load failure can be caught and answered with its cause and repair, worded
// here because the module that words the others is the one that did not load.
let resolveGuardExitCode;
let decideMissingGuardArtifact;
let describeGuardExit;
let describeGuardFailure;
let describeGuardStartFailure;
try {
  ({
    resolveGuardExitCode,
    decideMissingGuardArtifact,
    describeGuardExit,
    describeGuardFailure,
    describeGuardStartFailure,
  } = await import('../../agent-tools/src/hook-policy/guard-runner-decisions.ts'));
} catch (error) {
  log(
    `PreToolUse guard failed: its decision logic did not load (${error.message}). ` +
      `This tool call was blocked. To repair it, a person restores ` +
      `agent-tools/src/hook-policy/guard-runner-decisions.ts in ${repoRoot}, resolving any ` +
      `conflict in it, and checks that Node is a version this repository supports ` +
      `(engines in package.json).`,
  );
  process.exit(BLOCK);
}

if (!guardRelative) {
  log(
    'PreToolUse guard failed: its hook command names no guard. This tool call was blocked. ' +
      `To repair it, a person restores that command in .claude/settings.json, in ${repoRoot}.`,
  );
  process.exit(BLOCK);
}

const guardPath = resolve(repoRoot, guardRelative);

if (!existsSync(guardPath)) {
  // A not-built guard fails OPEN so a fresh / branch-switched worktree can run the
  // build instead of being bricked (blocking here would block the very install and
  // build that recover it). existsSync is a liveness hint only,
  // never a security boundary: a guard that is present but crashes, is killed, or
  // races a deletion after this check still fails closed below (child exit code /
  // child.on('error')). The allow is loud: a durable log line, and one JSON object
  // on stdout that Claude Code shows to the person and gives to the agent. The object
  // must be alone on stdout to be read. Claude Code shows stderr to neither on exit 0;
  // it is kept for a host that does.
  const { exitCode, warning, hookOutput } = decideMissingGuardArtifact({
    guardRelative,
    checkout: repoRoot,
  });
  // A host that has closed its end of either stream makes the write fail with EPIPE,
  // which unhandled ends this process with exit 1, and `onFailure: "block"` would then
  // refuse the install and the build. The allow does not depend on who is reading.
  for (const stream of [process.stdout, process.stderr]) {
    stream.on('error', () => {});
  }
  log(warning);
  appendHookErrorLog(warning);
  // Wait for the write, so that the exit cannot cut the object short.
  await new Promise((written) => process.stdout.write(JSON.stringify(hookOutput), written));
  process.exit(exitCode);
}

// stdio:'inherit' forwards the hook payload (stdin) to the guard and passes the
// guard's stdout deny-JSON and stderr straight through to Claude Code.
const child = spawn(process.execPath, [guardPath], { stdio: 'inherit' });

child.on('error', (error) => {
  log(describeGuardStartFailure({ guardRelative, checkout: repoRoot, detail: error.message }));
  process.exit(BLOCK);
});

child.on('exit', (code, signal) => {
  const cause = describeGuardExit(code, signal);
  if (cause !== undefined) {
    log(describeGuardFailure({ guardRelative, checkout: repoRoot, cause }));
  }
  process.exit(resolveGuardExitCode(code, signal));
});
