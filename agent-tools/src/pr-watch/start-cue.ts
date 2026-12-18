import { QUIET_WINDOW_MS } from './reviewer-legs.js';
import type { PrStateReading } from './state-types.js';

/**
 * The latest event an automatic reviewer starts on, while one quiet window
 * has not passed since it: the pull request marked ready for review, or its
 * checks going green, whichever is later. An automatic reviewer that starts
 * on such an event shows nothing on the pull request until it reports. A
 * pull request opened ready carries no ready event, so the checks' time is
 * its only cue. A cue whose time does not parse holds. A green time the
 * reading does not hold (`checksGreenAt` null) is no cue: with no other cue
 * open, the start cue holds neither the local review leg nor a reason for
 * merging with no review. One definition, for the merge with no review
 * (`merge-bot/merge-no-review.ts`) and the local review leg
 * (`local-review-verdict.ts`). Pure.
 *
 * @packageDocumentation
 */

/** An open cue: what happened, when, and when one quiet window after it passes. */
export interface StartCue {
  readonly what: 'was marked ready' | 'went green';
  readonly at: string;
  /** The time the window passes, or undefined when the cue's time cannot be read. */
  readonly passesAt: string | undefined;
}

/** A cue's event: what happened, and when. */
type Event = Pick<StartCue, 'what' | 'at'>;

/** Whether one quiet window has not yet passed; an unreadable time (NaN) holds. */
function withinWindow(elapsedMs: number): boolean {
  return Number.isNaN(elapsedMs) || elapsedMs <= QUIET_WINDOW_MS;
}

/**
 * The latest start cue one quiet window has not yet passed since.
 *
 * @param reading - The pull request's rounds asked and the time its checks went green.
 * @param nowIso - The clock the verdict is made on.
 * @returns the open cue, or undefined when none is open
 */
export function openStartCue(
  reading: Pick<PrStateReading, 'roundRequests' | 'checksGreenAt'>,
  nowIso: string,
): StartCue | undefined {
  const ready = reading.roundRequests
    .filter((round) => round.implied === true)
    .map((round): Event => ({ at: round.at, what: 'was marked ready' }));
  const green: Event[] =
    reading.checksGreenAt === null ? [] : [{ at: reading.checksGreenAt, what: 'went green' }];
  const now = Date.parse(nowIso);
  const cue = [...ready, ...green]
    .filter(({ at }) => withinWindow(now - Date.parse(at)))
    .sort((left, right) => left.at.localeCompare(right.at))
    .at(-1);
  if (cue === undefined) {
    return undefined;
  }
  const passes = Date.parse(cue.at) + QUIET_WINDOW_MS;
  return {
    ...cue,
    passesAt: Number.isNaN(passes) ? undefined : new Date(passes).toISOString(),
  };
}
