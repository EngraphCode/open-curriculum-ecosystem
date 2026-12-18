import { describe, expect, it } from 'vitest';

import { QUIET_WINDOW_MS } from './reviewer-legs.js';
import { openStartCue } from './start-cue.js';
import type { PrStateReading } from './state-types.js';

/**
 * The start cue an automatic reviewer can start on: each test states the
 * rounds asked (a ready event is an implied round) and the time the checks
 * went green, and reads the open cue the source returns.
 */

const READY_AT = '2026-07-21T12:00:00Z';
const GREEN_AT = '2026-07-21T12:02:00Z';
/** Inside one quiet window of both events. */
const NOW = '2026-07-21T12:03:00Z';

function cueOf(
  readyAt: string | null,
  checksGreenAt: string | null,
  now: string = NOW,
): ReturnType<typeof openStartCue> {
  const roundRequests: PrStateReading['roundRequests'] =
    readyAt === null ? [] : [{ reviewer: 'chatgpt-codex-connector', at: readyAt, implied: true }];
  return openStartCue({ roundRequests, checksGreenAt }, now);
}

function windowAfter(at: string): string {
  return new Date(Date.parse(at) + QUIET_WINDOW_MS).toISOString();
}

describe('openStartCue', () => {
  it.each<[string, string, string, 'was marked ready' | 'went green', string]>([
    ['the checks went green after it was marked ready', READY_AT, GREEN_AT, 'went green', GREEN_AT],
    [
      'it was marked ready after the checks went green',
      GREEN_AT,
      READY_AT,
      'was marked ready',
      GREEN_AT,
    ],
  ])('opens on the later event where %s', (_case, readyAt, greenAt, what, at) => {
    expect(cueOf(readyAt, greenAt)).toStrictEqual({ what, at, passesAt: windowAfter(at) });
  });

  it('holds on a cue whose time cannot be parsed, with no time for the window to pass', () => {
    expect(cueOf('not a time', null)).toStrictEqual({
      what: 'was marked ready',
      at: 'not a time',
      passesAt: undefined,
    });
  });

  it('opens no cue where the reading holds no green time and no ready event', () => {
    expect(cueOf(null, null)).toBeUndefined();
  });

  it('opens no cue once one quiet window has passed since the latest event', () => {
    expect(cueOf(READY_AT, GREEN_AT, windowAfter('2026-07-21T12:03:00Z'))).toBeUndefined();
  });
});
