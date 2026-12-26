#!/usr/bin/env node
/**
 * Claude Code statusline adapter.
 *
 * @remarks
 * Reads the JSON object Claude Code passes on stdin and prints the statusline.
 * It renders the agent identity (with the ArcAngel wing, and whether the
 * person is taken to be here or away), the model, context % and working branch,
 * the working location, and — in a team checkout with linked worktrees — the
 * shared coordination branch on its own row.
 *
 * A logo column stands to the left of these when a setting asks for one:
 * `PRACTICE_STATUSLINE_ORG` names an organisation's logo, and
 * `PRACTICE_STATUSLINE_ENABLE_HOLIDAYS` turns holiday logos on. `logo-choice.ts`
 * decides, and the logos are data in `logos/`.
 * Setting `PRACTICE_STATUSLINE_LOG_FILE` to a `*.log` path appends each invocation's
 * raw stdin payload there for diagnosis (see `statusline-debug-log.ts`).
 * Each run that renders also saves the account's allowance figures to the
 * session's own file (see `statusline-allowance.ts`). The
 * agent-identity name (PDR-027) comes from the function behind the
 * `agent-identity` CLI, called in this process: a start of that program costs
 * more than all the rest of a redraw. Git facts come from {@link gatherGitFacts}
 * against the working directory in the payload; the ArcAngel wing from one cheap
 * listing of the primary checkout's rapid channels. The marks `Lead` and `finished:`
 * come from `lead.txt`, in the primary checkout of the folder the session was
 * started in (see `statusline-session-marks-io.ts`).
 *
 * Failure handling is split by segment. The **location facts** (working branch,
 * coordination branch) fail LOUD — an unexpected git error renders a visible
 * token, never a silent fallback (see `statusline-git-io.ts`). **Cosmetic**
 * details (dirty mark, worktree name, ArcAngel wing) degrade to absent. A
 * top-level guard renders a loud token rather than crashing the adapter to a
 * blank line. (Loud surfacing of git *failures* is distinct from making a
 * session's working location correct when its cwd is not the agent's worktree —
 * that binding is a separate, unsolved concern, captured as friction F-98.)
 *
 * @packageDocumentation
 */

import { readdirSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, join, relative } from 'node:path';

import { agentIdentityCliEnvironmentFromProcessEnv } from '../bin/agent-identity-cli-environment.js';
import { runAgentIdentityCli } from '../bin/agent-identity-cli.js';
import { sessionIdPrefix } from '../collaboration-state/identity.js';
import { readIdleTime, readScreenLocked } from '../presence/registry-io.js';
import { readSaidAway, resolveSaidAwayFile } from '../presence/said-away.js';
import {
  createProcessTable,
  createSessionFolder,
  resolveSessionsDir,
} from './claude-sessions-io.js';
import { readClaudeSessions } from './claude-sessions.js';
import { localCalendarDay } from './logo-choice.js';
import { type Logo } from './logo.js';
import { BUILT_IN_LOGOS } from './logos/index.js';
import { ALLOWANCE_STATE_DIR, saveAllowance } from './statusline-allowance.js';
import { appendDebugLogEntry } from './statusline-debug-log.js';
import { emitStatusline, type RenderInputs } from './statusline-emit.js';
import { createFsFrameStore, LOGO_FRAME_STATE_DIR } from './statusline-frame-store.js';
import { gatherGitFacts } from './statusline-git-io.js';
import { redrawCount } from './statusline-logo-cycle.js';
import { needsYouLine } from './statusline-needs-you.js';
import { presenceShown, type PresenceShown } from './statusline-presence.js';
import { renderStatusline } from './statusline-render.js';
import { gatherOwnerJobs } from './statusline-owner-jobs-io.js';
import { gatherSessionMarks } from './statusline-session-marks-io.js';
import {
  resolveSessionShape,
  type ExperimentsEntry,
  type SessionShape,
} from './statusline-session-shape.js';

/** The time limit of each reading of the Mac, about ten times what one takes: a redraw waits for it. */
const PRESENCE_READING_LIMIT_MS = 200;

let stdinBuffer = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  stdinBuffer += chunk;
});
process.stdin.on('end', () => {
  // The composition contracts (log-before-planning; warning before every
  // outcome) live and are tested in statusline-emit.ts; this bin only
  // composes the real deps.
  process.stdout.write(
    emitStatusline(stdinBuffer, {
      env: process.env,
      nowIso: () => new Date().toISOString(),
      today: () => localCalendarDay(new Date()),
      catalogue: BUILT_IN_LOGOS,
      appendEntry: appendDebugLogEntry,
      saveAllowance: (inputs, nowIso) => saveAllowance(inputs, nowIso, ALLOWANCE_STATE_DIR),
      render: renderFromInputs,
    }),
  );
});

function renderFromInputs(inputs: RenderInputs, logo: Logo | undefined): string {
  const cwd = inputs.cwd ?? process.cwd();
  const identity = deriveIdentity(inputs.seed);
  const git = gatherGitFacts(cwd);
  const identityPrefix = inputs.seed === undefined ? undefined : sessionIdPrefix(inputs.seed);
  return renderStatusline(
    {
      identity,
      // The PDR-027 cross-repo join key, derived by the one canonical helper.
      // Not folded into `identity`: the raw name below also feeds the
      // session shape, which matches channel names on the bare name.
      identityPrefix,
      sessionMarks: gatherSessionMarks(process.env.CLAUDE_PROJECT_DIR, identityPrefix),
      dir: basename(cwd),
      branch: git.branch,
      dirty: git.dirty,
      worktree: git.worktree,
      coordinationBranch: git.coordinationBranch,
      coordinationPlace: git.coordinationPlace,
      error: git.error,
      usedPercentage: inputs.usedPercentage,
      fiveHourPercentage: inputs.fiveHourPercentage,
      fiveHourResetSeconds: secondsUntil(inputs.fiveHourResetsAt),
      sevenDayPercentage: inputs.sevenDayPercentage,
      sevenDayResetSeconds: secondsUntil(inputs.sevenDayResetsAt),
      model: inputs.model,
      sessionShape: gatherSessionShape(git.primaryRoot, identity),
      presence: gatherPresence(),
      ...gatherOwnerJobs(git.primaryRoot),
      effortLevel: inputs.effortLevel,
    },
    {
      columns: process.env.COLUMNS,
      needsYou: gatherNeedsYouLine(inputs.sessionId),
      logo,
      logoFrame: redrawCount(
        logo?.frames.length ?? 0,
        process.env.PRACTICE_STATUSLINE_MOTION,
        inputs.seed,
        createFsFrameStore(LOGO_FRAME_STATE_DIR),
      ),
    },
  );
}

/** The line naming the sessions that wait for the human engineer, from this computer's readings. */
function gatherNeedsYouLine(ownSessionId: string | undefined): string | undefined {
  return needsYouLine({
    folder: createSessionFolder(resolveSessionsDir(process.env, homedir())),
    processes: createProcessTable(),
    ownSessionId,
    now: Date.now(),
    columns: process.env.COLUMNS,
  });
}

/** Whether the person is here, from the readings that the `presence` command also takes. */
function gatherPresence(): PresenceShown {
  return presenceShown({
    isMac: process.platform === 'darwin',
    now: Date.now,
    saidAway: () => readSaidAway(resolveSaidAwayFile(process.env, homedir())),
    screenLocked: () => readScreenLocked(PRESENCE_READING_LIMIT_MS),
    idleTime: () => readIdleTime(PRESENCE_READING_LIMIT_MS),
    sessions: () =>
      readClaudeSessions(
        createSessionFolder(resolveSessionsDir(process.env, homedir())),
        createProcessTable(),
        undefined,
        Date.now(),
      ),
  });
}

/**
 * Seconds from now until a Unix-epoch-seconds reset instant, or `undefined` when
 * the instant is absent. The clock read lives here, in the impure adapter, so the
 * downstream countdown formatting stays pure; a past instant yields a negative
 * value that the formatter clamps to zero.
 */
function secondsUntil(resetsAtEpochSeconds: number | undefined): number | undefined {
  return resetsAtEpochSeconds === undefined
    ? undefined
    : resetsAtEpochSeconds - Math.floor(Date.now() / 1000);
}

function deriveIdentity(seed: string | undefined): string | undefined {
  if (seed === undefined) {
    return undefined;
  }
  // A refused seed or override prints nothing, which is no name.
  const { stdout } = runAgentIdentityCli({
    argv: ['--seed', seed, '--format', 'display'],
    env: agentIdentityCliEnvironmentFromProcessEnv(process.env),
  });
  const name = stdout.trim();
  return name.length === 0 ? undefined : name;
}

/**
 * Gather the session-shape inputs and resolve the ArcAngel wing for this tick,
 * against the PRIMARY checkout root (resolved by {@link gatherGitFacts} — a
 * worktree seat must read the live channels, not its own checked-out copy).
 * The read soft-fails to undefined: the wing is a best-effort glance, distinct
 * from the load-bearing location facts.
 */
function gatherSessionShape(
  primaryRoot: string | undefined,
  ownAgentName: string | undefined,
): SessionShape {
  return resolveSessionShape({
    ownAgentName,
    experimentsListing: primaryRoot === undefined ? undefined : listExperiments(primaryRoot),
    nowIso: new Date().toISOString(),
  });
}

function listExperiments(primaryRoot: string): readonly ExperimentsEntry[] | undefined {
  // ArcAngel channels live in the canonical rapid-comms home.
  const experimentsDir = join(primaryRoot, '.agent/collaboration/rapid-comms');
  try {
    return readdirSync(experimentsDir, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => statExperimentsEntry(experimentsDir, join(entry.parentPath, entry.name)))
      .filter((entry) => entry !== undefined);
  } catch {
    return undefined;
  }
}

/**
 * Stat one experiments file, isolating per-entry failures: a file deleted
 * between the directory listing and its stat drops only that entry, not the
 * whole ARC listing for the tick.
 */
function statExperimentsEntry(
  experimentsDir: string,
  filePath: string,
): ExperimentsEntry | undefined {
  try {
    return {
      name: relative(experimentsDir, filePath),
      mtimeIso: statSync(filePath).mtime.toISOString(),
    };
  } catch {
    return undefined;
  }
}
