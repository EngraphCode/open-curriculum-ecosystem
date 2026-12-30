import { err } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { checkAtEvent } from './hook-event.js';
import {
  CHECKOUT,
  type FakeComputer,
  fakeComputer,
  INPUT,
} from './test-helpers/in-memory-computer.js';

const CLAIMS_PATH = `${CHECKOUT}/.agent/state/collaboration/active-claims.json`;
const STATE_PATH = `${CHECKOUT}/.claude/logs/alignment-check/state.json`;

const LEAD = 'aaaaaa11-0000-4000-8000-000000000000';
const FORMER_LEAD = 'bbbbbb22-0000-4000-8000-000000000000';

/** A claim of a session, by default one that was made long ago and is no longer fresh. */
function claim(session: string, role = 'lead-coordinator', claimedAt = '1999-01-01T00:00:00.000Z') {
  return {
    claim_id: `claim-${session}`,
    agent_id: {
      agent_name: 'Somebody',
      platform: 'claude-code',
      model: 'some-model',
      session_id_prefix: session.slice(0, 6),
    },
    thread: 'roles',
    areas: [],
    claimed_at: claimedAt,
    freshness_seconds: 60,
    role,
    intent: 'Coordinate.',
  };
}

function registry(...claims: readonly ReturnType<typeof claim>[]): string {
  return JSON.stringify({ schema_version: '1.4.0', claims });
}

/** A computer with a text in the claims file, and an event of a session on it at a time of day. */
function computer(claims: string): FakeComputer & {
  readonly event: (time: string, session?: string) => Promise<string | undefined>;
} {
  const fake = fakeComputer();
  fake.files.set(CLAIMS_PATH, claims);
  return {
    ...fake,
    event: (time, session) =>
      checkAtEvent(JSON.stringify({ session_id: session }), INPUT, fake.at(time)),
  };
}

/** The same, after the Lead was told at 10:00 and a look that fails, so that the next check is due at 11:00. */
async function toldAtTen(claims: string): Promise<ReturnType<typeof computer>> {
  const fake = computer(claims);
  await fake.event('10:00', LEAD);
  fake.answers.set('gh', err('no network'));
  return fake;
}

describe('whose session is brought the check', () => {
  it('leaves the check due for the Lead where the session of a former Lead asks', async () => {
    const { event } = await toldAtTen(registry(claim(LEAD)));
    expect(await event('11:00', FORMER_LEAD)).toBeUndefined();
    expect(await event('11:19', FORMER_LEAD)).toBeUndefined();
    expect(await event('11:19', LEAD)).toContain('Verdict: aligned');
  });

  it('serves another session once the check is twenty minutes late', async () => {
    const { event } = await toldAtTen(registry(claim(LEAD)));
    expect(await event('11:20', FORMER_LEAD)).toContain('Verdict: aligned');
  });

  it('takes the claim that was made last where there are two', async () => {
    const { event } = await toldAtTen(
      registry(
        claim(LEAD, 'lead-coordinator', '1999-01-02T00:00:00.000Z'),
        claim(FORMER_LEAD, 'lead-coordinator', '1999-01-01T00:00:00.000Z'),
      ),
    );
    expect(await event('11:00', FORMER_LEAD)).toBeUndefined();
    expect(await event('11:00', LEAD)).toContain('Verdict: aligned');
  });

  it.each([
    ['nobody holds the claim of the Lead', registry(claim(LEAD, 'coordinator'))],
    ['the claims cannot be read', 'no json'],
  ])('serves any session where %s', async (_case, claims) => {
    const { event } = await toldAtTen(claims);
    expect(await event('11:00', FORMER_LEAD)).toContain('Verdict: aligned');
  });

  it('serves a session whose event does not name it', async () => {
    const { event } = await toldAtTen(registry(claim(LEAD)));
    expect(await event('11:00')).toContain('Verdict: aligned');
  });

  it('serves another session where no state can be read', async () => {
    const { event, files } = await toldAtTen(registry(claim(LEAD)));
    files.set(STATE_PATH, 'no json');
    expect(await event('10:01', FORMER_LEAD)).toContain('Verdict: aligned');
  });
});
