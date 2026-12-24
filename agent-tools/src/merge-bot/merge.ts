import { err, ok, type Result } from '@oaknational/result';

import { parsePrTarget, type PrTarget } from '../pr-watch/gh.js';
import type { ReadPrStateOptions } from '../pr-watch/state-gh.js';
import type { PrStateReading } from '../pr-watch/state-types.js';
import { decideMergeAction, type MergeDecision } from './merge-decision.js';
import { realFetch } from './github-fetch.js';
import { readMergeSettings, putMerge } from './merge-github-api.js';
import { readExecutor } from './merge-read-env.js';
import { ReadingUnavailableError, translatedReading } from './merge-reading.js';
import { resolveVerdict, type ResolvedVerdict } from './merge-door-checks.js';
import { mergeGrounds, noReviewObstacle } from './merge-no-review.js';
import { refusalBeforeReading, type MergeOutcome } from './merge-outcome.js';
import { readSignOffGate } from './merge-sign-off.js';
import { mintForConfig, type MintedToken, type MintSeams } from './mint-for-config.js';
import type { GithubApiFetch } from './mint-installation-token.js';
import type { BotIdentity } from './resolve-identity.js';

/**
 * The `merge-bot merge` execution: mint → sign-off class → read → verdict → gate → merge.
 *
 * The sign-off class comes first on every look, before the slower readings
 * and before any write, so a description changed during a wait is read again.
 *
 * Composes pr-watch's reading and verdict (one settlement implementation, never
 * a re-derivation) and merges over merge-bot's own fetch port so the call shape
 * is an HTTP body a test can pin. The PUT carries the VERDICTED tip's sha — a
 * tip that moves between verdict and merge gets the API's 409, never an
 * unverdicted merge. Merge method is `merge`, always: the repo settings gate
 * refuses when merge commits are disallowed rather than ever changing method
 * (the never-squash ruling as behaviour).
 */

/** The seams a caller may inject; the CLI supplies the real composition. */
interface MergeExecutionSeams {
  /** Mint thunk (defaults to mintForConfig at scope pull-request-merge). */
  readonly mint?: () => Promise<Result<MintedToken, Error>>;
  /** Reading assembly (defaults to pr-watch's gh-backed reading, throw-translated in `merge-reading.ts`). */
  readonly readReading?: (options: ReadPrStateOptions) => Result<PrStateReading, Error>;
  readonly fetchImpl?: GithubApiFetch;
  readonly mintSeams?: MintSeams;
  /**
   * Base environment for the read-path gh executor; `process.env` at the leaf by default (reality
   * enters at one injectable point). Node REPLACES a provided child env, so a pinned read env
   * must carry PATH and friends itself.
   */
  readonly baseEnv?: Readonly<Record<string, string | undefined>>;
}

export interface MergeExecutionInput {
  readonly identity: BotIdentity;
  /** The bot's app slug: the only author the records door admits (`app/<slug>`). */
  readonly appSlug: string;
  readonly prNumber: number;
  /** The caller's reason for merging with no review, when it gives one (`merge-no-review.ts`). */
  readonly noReviewReason: string | undefined;
  readonly seams: MergeExecutionSeams;
}

function defaultMint(input: MergeExecutionInput): () => Promise<Result<MintedToken, Error>> {
  return () =>
    mintForConfig({ ...input.identity, scope: 'pull-request-merge' }, input.seams.mintSeams ?? {});
}

/** Run the whole merge execution over the injected (or real) seams. */
export async function runMergeExecution(
  input: MergeExecutionInput,
): Promise<Result<MergeOutcome, Error>> {
  const mint = input.seams.mint ?? defaultMint(input);
  const minted = await mint();
  if (!minted.ok) {
    return minted;
  }
  if (minted.value.token === '') {
    return err(
      new Error(
        'minted token is empty — refusing before any call: an empty GH_TOKEN reads as unset and gh would run as the signed-in human',
      ),
    );
  }
  const target = mergeTarget(input);
  if (!target.ok) {
    return target;
  }
  const fetchImpl = input.seams.fetchImpl ?? realFetch();
  return lookAndMerge({ input, target: target.value, token: minted.value.token, fetchImpl });
}

/** One look at the pull request: its sign-off class, then its state, then the gate on both. */
async function lookAndMerge(context: {
  readonly input: MergeExecutionInput;
  readonly target: PrTarget;
  readonly token: string;
  readonly fetchImpl: GithubApiFetch;
}): Promise<Result<MergeOutcome, Error>> {
  const { input, target, token, fetchImpl } = context;
  const { owner, repoName } = input.identity;
  const { prNumber } = input;
  const signOff = await readSignOffGate(fetchImpl, token, { owner, repoName, prNumber });
  if (!signOff.ok) {
    return doorReadingFailed(signOff.error);
  }
  const { gate, headRefOid } = signOff.value;
  if (gate.kind === 'refuse') {
    return ok(refusalBeforeReading(gate.reason));
  }
  const reading = readState(input, target);
  if (!reading.ok) {
    return reading;
  }
  if (reading.value.headRefOid !== headRefOid) {
    return doorReadingFailed(new Error('the head moved after the sign-off class was read'));
  }
  const outcome = await gateAndMerge({ input, reading: reading.value, token, fetchImpl });
  return outcome.ok && outcome.value.kind === 'merged'
    ? ok({ ...outcome.value, evidence: [...gate.grounds, ...outcome.value.evidence] })
    : outcome;
}

/** The pull request's state, by pr-watch's reading. */
function readState(input: MergeExecutionInput, target: PrTarget): Result<PrStateReading, Error> {
  const readReading =
    input.seams.readReading ?? translatedReading(readExecutor(input.seams.baseEnv ?? process.env));
  // The bot's own comments are read as local reviews: the account is the app's.
  return readReading({ target, localReviewAccount: input.appSlug });
}

/**
 * The PR target through pr-watch's OWN reviewed grammar (security H2): the
 * identity path's looser owner/name patterns must not be the last check on
 * the irreversible path. `parsePrTarget` throws on bad grammar; translated
 * here at the one boundary.
 */
function mergeTarget(input: MergeExecutionInput): Result<PrTarget, Error> {
  try {
    return ok(
      parsePrTarget(String(input.prNumber), `${input.identity.owner}/${input.identity.repoName}`),
    );
  } catch (error) {
    return err(
      new Error(
        `merge target rejected by PR-target grammar: ${error instanceof Error ? error.message : String(error)}`,
      ),
    );
  }
}

/** The decision's refusal carried as the outcome, with the verdict it fired on. */
type Refusal = Extract<MergeDecision, { kind: 'refuse' }>;
function refused(decision: Refusal, resolved: ResolvedVerdict): Result<MergeOutcome, Error> {
  const { state: verdictState, evidence } = resolved.verdict;
  const { outstandingChecks } = resolved;
  return ok({ ...decision, kind: 'refused', verdictState, evidence, outstandingChecks });
}

/**
 * The verdict → eligibility → settings-gate → merge tail. The base's
 * required contexts are read on the settled verdict of the bot's own pull
 * request (`merge-door-checks.ts`); a failed read there is the transient
 * class the poll loop retries. Eligibility is classified BEFORE the settings
 * GET (a fallible call that once turned every typed refusal into an
 * operational failure): the decision is asked with `allowMergeCommit: true`
 * first, then with the REAL setting, so the never-squash refusal keeps its
 * one wording.
 */
async function gateAndMerge(context: {
  readonly input: MergeExecutionInput;
  readonly reading: PrStateReading;
  readonly token: string;
  readonly fetchImpl: GithubApiFetch;
}): Promise<Result<MergeOutcome, Error>> {
  const { input, reading, token, fetchImpl } = context;
  const target = { identity: input.identity, prNumber: input.prNumber };
  const obstacle = noReviewObstacle(reading);
  const resolved = await resolveVerdict({
    reading,
    appSlug: input.appSlug,
    mayMergeUnreviewed: input.noReviewReason !== undefined && obstacle === undefined,
    fetchImpl,
    token,
    target,
  });
  if (!resolved.ok) {
    return doorReadingFailed(resolved.error);
  }
  const { verdict } = resolved.value;
  const decide = (allowMergeCommit: boolean): MergeDecision =>
    decideMergeAction({
      verdict,
      allowMergeCommit,
      noReviewReason: input.noReviewReason,
      noReviewObstacle: obstacle,
    });

  const eligible = decide(true);
  if (eligible.kind === 'refuse') {
    return refused(eligible, resolved.value);
  }
  const allowMergeCommit = await readMergeSettings(fetchImpl, token, input.identity);
  if (!allowMergeCommit.ok) {
    return allowMergeCommit;
  }
  const decision = decide(allowMergeCommit.value);
  if (decision.kind === 'refuse') {
    return refused(decision, resolved.value);
  }
  // A merge with no review puts its reason on the pull request BEFORE the merge call.
  const grounds = await mergeGrounds({ decision, verdict, fetchImpl, token, ...target });
  return grounds.ok
    ? mergeVerdicted({ fetchImpl, token, input, reading, evidence: grounds.value })
    : grounds;
}

/** A failed door reading, as the transient class the poll loop retries. */
function doorReadingFailed(cause: Error): Result<never, Error> {
  return err(new ReadingUnavailableError(`door reading failed: ${cause.message}`, { cause }));
}

/** The merge PUT at the verdicted tip; the outcome carries the grounds it merged on. */
async function mergeVerdicted(context: {
  readonly fetchImpl: GithubApiFetch;
  readonly token: string;
  readonly input: MergeExecutionInput;
  readonly reading: PrStateReading;
  readonly evidence: readonly string[];
}): Promise<Result<MergeOutcome, Error>> {
  const { fetchImpl, token, input, reading, evidence } = context;
  const merged = await putMerge(fetchImpl, token, {
    identity: input.identity,
    prNumber: input.prNumber,
    headRefOid: reading.headRefOid,
  });
  if (!merged.ok) {
    return merged;
  }
  return ok({ kind: 'merged', sha: merged.value, evidence });
}
