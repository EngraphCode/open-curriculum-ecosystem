import { describe, expect, it } from 'vitest';

import {
  deriveCollaborationIdentity,
  runCollaborationStateCli,
} from '../../src/collaboration-state';
import {
  ACTIVE_CLAIMS_SCHEMA_VERSION,
  type CollaborationRegistry,
  type DirectedCommsMessage,
} from '../../src/collaboration-state/types';
import { createFakeCollaborationRuntime } from './fake-collaboration-runtime';

/**
 * A message is sent whatever words it holds: no program reads what an agent
 * says to another. Each case holds words that the write hook refuses in a
 * plan, and carries no capture tag.
 */

const sender = {
  agent_name: 'Wooded Spreading Thicket',
  platform: 'claude-code',
  model: 'claude-opus-4-7-1m',
  session_id_prefix: '5c8f3c',
} as const;

const senderEnv = {
  PRACTICE_AGENT_IDENTITY_OVERRIDE: sender.agent_name,
  PRACTICE_AGENT_SESSION_ID_CLAUDE: sender.session_id_prefix,
};

const senderWithId = deriveCollaborationIdentity({
  platform: sender.platform,
  model: sender.model,
  env: senderEnv,
}).agentId;

const COMMS_DIR = 'state/comms';
const NOW = '2026-07-02T08:00:00Z';

/** The claim that a heartbeat has to name, held by its sender. */
const senderClaim: CollaborationRegistry = {
  schema_version: ACTIVE_CLAIMS_SCHEMA_VERSION,
  claims: [
    {
      claim_id: 'claim-1',
      agent_id: senderWithId,
      thread: 'lane-thread',
      areas: [{ kind: 'git', patterns: ['feat/x'] }],
      claimed_at: '2026-07-02T07:00:00Z',
      intent: 'the claim that the heartbeat names',
    },
  ],
};

const received: DirectedCommsMessage = {
  schema_version: '2.0.0',
  event_id: 'received-1',
  created_at: '2026-07-02T07:59:00Z',
  kind: 'directed',
  message_kind: 'coordination',
  from: senderWithId,
  to: senderWithId,
  subject: 'the lane is parked',
  body: 'the message that is answered',
};

/** Run one `comms` verb as the sender, and give its result with the events then in the log. */
async function send(verb: string, args: readonly string[]) {
  const fake = createFakeCollaborationRuntime({
    activeClaims: senderClaim,
    comms: { [COMMS_DIR]: [received] },
  });
  const result = await runCollaborationStateCli({
    argv: [
      '--',
      'comms',
      verb,
      '--active',
      'state/active-claims.json',
      '--comms-dir',
      COMMS_DIR,
      '--now',
      NOW,
      '--event-id',
      'sent-1',
      '--platform',
      sender.platform,
      '--model',
      sender.model,
      ...args,
    ],
    env: senderEnv,
    io: fake.runtime.io,
  });
  return { result, events: fake.readCommsEvents(COMMS_DIR) };
}

const SENT = { exitCode: 0, stderr: '' };

describe('comms sends a message whatever its words', () => {
  it.each(['this lane is parked until the review', 'proposing a carve-out for the trio'])(
    'appends "%s" with its words unchanged',
    async (body) => {
      const { result, events } = await send('append', [
        '--created-at',
        NOW,
        '--title',
        'the parked lane',
        '--body',
        body,
      ]);

      expect(result).toMatchObject(SENT);
      expect(events).toContainEqual(
        expect.objectContaining({ event_id: 'sent-1', title: 'the parked lane', body }),
      );
    },
  );

  it('sends a directed message with its subject and body unchanged', async () => {
    const { result, events } = await send('direct', [
      '--kind',
      'coordination',
      '--to-agent-name',
      sender.agent_name,
      '--to-id',
      senderWithId.id,
      '--to-platform',
      sender.platform,
      '--to-model',
      sender.model,
      '--to-session-prefix',
      sender.session_id_prefix,
      '--subject',
      'on hold',
      '--body',
      'the lane is parked',
    ]);

    expect(result).toMatchObject(SENT);
    expect(events).toContainEqual(
      expect.objectContaining({
        event_id: 'sent-1',
        subject: 'on hold',
        body: 'the lane is parked',
      }),
    );
  });

  it('sends a reply that takes over the subject of the message it answers', async () => {
    const { result, events } = await send('reply', [
      '--to-event-id',
      received.event_id,
      '--kind',
      'ack',
      '--body',
      'understood, the lane stays parked',
    ]);

    expect(result).toMatchObject(SENT);
    expect(events).toContainEqual(
      expect.objectContaining({
        event_id: 'sent-1',
        subject: 're: the lane is parked',
        body: 'understood, the lane stays parked',
      }),
    );
  });

  it('sends a heartbeat with its cycle label unchanged', async () => {
    const { result, events } = await send('append', [
      '--created-at',
      NOW,
      '--title',
      'Heartbeat: Wooded Spreading Thicket (5c8f3c) — lane',
      '--tag',
      'heartbeat',
      '--claim-id',
      'claim-1',
      '--intent-id',
      'intent-1',
      '--branch',
      'feat/x',
      '--current-cycle-label',
      'parked until next week',
    ]);

    expect(result).toMatchObject(SENT);
    expect(events).toContainEqual(
      expect.objectContaining({
        event_id: 'sent-1',
        body: 'active; claim=claim-1; intent=intent-1; branch=feat/x; cycle=parked until next week',
      }),
    );
  });
});
