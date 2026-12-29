/**
 * `claims heartbeat`: a claim's freshness, and what its session is doing now.
 *
 * @remarks
 * A claim's `intent` says which lane is held, and rightly stands for hours.
 * `--doing` says what the session does now. It is not written on the claim,
 * whose shape every checkout checks against its own schema, but to the session's
 * own small file, which the statusline reads (`claude/statusline-doing.ts`), and
 * only by the session that holds the claim.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import {
  DOING_MAX_CHARACTERS,
  oneLine,
  resolveDoingStateDir,
  writeDoing,
  type DoingFs,
} from '../claude/statusline-doing.js';
import { assertClaimMatches } from './claim-match.js';
import { optional, required, type Options } from './cli-options.js';
import { resolveCollaborationSeed } from './collaboration-seed.js';
import { sessionIdPrefix } from './identity.js';
import {
  type CollaborationClaim,
  type CollaborationRegistry,
  type CollaborationStateEnvironment,
} from './types.js';

/** What the command changes and reads besides its options and environment. */
export interface HeartbeatDependencies {
  readonly updateClaims: (input: {
    readonly activePath: string;
    readonly transform: (registry: CollaborationRegistry) => CollaborationRegistry;
  }) => Promise<void>;
  readonly doingFs: DoingFs;
  /** The present time, as ISO 8601. */
  readonly clock: () => string;
}

/** The words of `--doing` as they are stored: one line that can be shown, and not too long. */
export function parseDoing(text: string): Result<string, Error> {
  const words = oneLine(text);
  const length = [...words].length;
  if (length === 0) {
    return err(new Error('--doing needs a few words that can be shown; it was given none.'));
  }
  if (length > DOING_MAX_CHARACTERS) {
    return err(
      new Error(
        `--doing takes at most ${String(DOING_MAX_CHARACTERS)} characters, so that the statusline can show it whole; this one has ${String(length)}.`,
      ),
    );
  }
  return ok(words);
}

/** What the command says: the heartbeat stands whether or not the words could be written. */
export function heartbeatReport(claimId: string, written: Result<undefined, Error>): string {
  const recorded = `recorded heartbeat on claim ${claimId}\n`;
  return written.ok ? recorded : `${recorded}--doing was not written: ${written.error.message}\n`;
}

/**
 * The `claims heartbeat` command. The heartbeat is recorded first, whatever
 * `--doing` holds; a `--doing` with no value at all is refused before that, as
 * any flag without its value is.
 */
export function heartbeatCommand(
  dependencies: HeartbeatDependencies,
): (options: Options, env: CollaborationStateEnvironment) => Promise<string> {
  return async (options, env) => {
    const claimId = required(options, 'claim-id');
    const now = required(options, 'now');
    const text = optional(options, 'doing');
    let holder: CollaborationClaim['agent_id'] | undefined;
    await dependencies.updateClaims({
      activePath: required(options, 'active'),
      transform: (registry) => {
        assertClaimMatches(registry.claims, claimId);

        return {
          ...registry,
          claims: registry.claims.map((claim) => {
            if (claim.claim_id !== claimId) {
              return claim;
            }
            holder = claim.agent_id;
            return { ...claim, heartbeat_at: now };
          }),
        };
      },
    });

    const written =
      text === undefined || holder === undefined
        ? ok(undefined)
        : await sayDoing(text, holder, env, dependencies);
    return heartbeatReport(claimId, written);
  };
}

/**
 * Write the words to the calling session's own file. A claim that another
 * session holds gives no leave to change what that session's statusline says.
 * The time is the clock's, never `--now`: it says when the words were said.
 */
async function sayDoing(
  text: string,
  holder: CollaborationClaim['agent_id'],
  env: CollaborationStateEnvironment,
  dependencies: HeartbeatDependencies,
): Promise<Result<undefined, Error>> {
  const words = parseDoing(text);
  if (!words.ok) {
    return err(words.error);
  }
  const seed = resolveCollaborationSeed(env, holder.platform);
  if (seed === undefined || sessionIdPrefix(seed.value) !== holder.session_id_prefix) {
    return err(new Error('the claim is not held by the calling session'));
  }
  const stateDir = resolveDoingStateDir(env.XDG_STATE_HOME, env.HOME);
  if (stateDir === undefined) {
    return err(new Error('neither XDG_STATE_HOME nor HOME is set'));
  }
  const said = { words: words.value, written_at: dependencies.clock() };
  return writeDoing(stateDir, holder.session_id_prefix, said, dependencies.doingFs);
}
