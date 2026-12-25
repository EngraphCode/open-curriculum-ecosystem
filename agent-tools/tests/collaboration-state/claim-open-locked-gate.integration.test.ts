import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { uuidV5Schema } from '../../src/collaboration-state/agent-id';
import { runLockedClaimOpen } from '../../src/collaboration-state/cli-claim-open-gate';
import { ACTIVE_CLAIMS_SCHEMA_VERSION } from '../../src/collaboration-state/types';
import {
  makeTempDirectory,
  readText,
  removeDirectory,
  writeText,
} from '../test-helpers/temp-collaboration-state';

const NOW = '2026-08-18T13:00:00.000Z';

const SELF = {
  agent_name: 'Prismatic Waxing Constellation',
  platform: 'codex',
  model: 'gpt-5.5',
  session_id_prefix: '019dcd',
  id: uuidV5Schema.parse('e2e793c7-923e-5baa-97f0-2bedfb9b6b50'),
};

const PEER = {
  agent_name: 'Woodland Creeping Petal',
  platform: 'codex',
  model: 'GPT-5',
  session_id_prefix: '019dd3',
  id: uuidV5Schema.parse('88bb5b62-3508-5f5c-9e6d-207577b6c4d9'),
};

const OPENED_CLAIM = {
  claim_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
  agent_id: SELF,
  thread: 'locked-gate',
  areas: [{ kind: 'files' as const, patterns: ['agent-tools/**'] }],
  claimed_at: NOW,
  intent: 'Locked-gate fixture claim.',
};

const PEER_CLAIM = {
  ...OPENED_CLAIM,
  claim_id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
  agent_id: PEER,
  intent: 'A live claim of another agent.',
};

function registryText(claims: readonly unknown[]): string {
  return `${JSON.stringify({ schema_version: ACTIVE_CLAIMS_SCHEMA_VERSION, claims }, null, 2)}\n`;
}

describe('runLockedClaimOpen — the gates decide on what the locked window reads', () => {
  let root: string;
  let activePath: string;

  beforeEach(async () => {
    root = await makeTempDirectory('oak-claim-open-locked-gate-');
    activePath = join(root, 'active-claims.json');
    await writeText(activePath, registryText([]));
  });

  afterEach(async () => {
    await removeDirectory(root);
  });

  it('refuses a blind open when the locked read shows a live peer', async () => {
    // The caller resolved its watcher verdict before the lock; the peer's
    // claim is on disk by the time the locked window reads the file.
    const withPeer = registryText([PEER_CLAIM]);
    await writeText(activePath, withPeer);

    await expect(
      runLockedClaimOpen({
        activePath,
        openedClaim: OPENED_CLAIM,
        nowIso: NOW,
        identity: SELF,
        watcherVerdict: { kind: 'blind', reason: 'no watcher heartbeat found' },
      }),
    ).rejects.toThrow('refusing to open a claim while blind to comms');

    expect(await readText(activePath)).toBe(withPeer);
  });

  it('refuses an open whose identity route another live claim holds under a different model', async () => {
    const withTwin = registryText([{ ...PEER_CLAIM, agent_id: { ...SELF, model: 'gpt-5.4' } }]);
    await writeText(activePath, withTwin);

    await expect(
      runLockedClaimOpen({
        activePath,
        openedClaim: OPENED_CLAIM,
        nowIso: NOW,
        identity: SELF,
        watcherVerdict: { kind: 'direct-messaging-declared' },
      }),
    ).rejects.toThrow('collides with live identity');

    expect(await readText(activePath)).toBe(withTwin);
  });

  it('admits a blind open when the locked read shows no other live agent', async () => {
    await runLockedClaimOpen({
      activePath,
      openedClaim: OPENED_CLAIM,
      nowIso: NOW,
      identity: SELF,
      watcherVerdict: { kind: 'blind', reason: 'no watcher heartbeat found' },
    });

    const written: unknown = JSON.parse(await readText(activePath));
    expect(written).toStrictEqual({
      schema_version: ACTIVE_CLAIMS_SCHEMA_VERSION,
      claims: [OPENED_CLAIM],
    });
  });
});
