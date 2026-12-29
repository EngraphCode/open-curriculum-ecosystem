/**
 * `claims heartbeat --doing`, its parts joined as the command joins them: the
 * claim is refreshed, the caller's words reach the file that the statusline
 * reads, and nothing else takes them. The claims, the files and the clock are
 * held in memory. The smoke check `statusline.smoke.ts` proves the built chain.
 */
import { describe, expect, it } from 'vitest';

import {
  DOING_MAX_CHARACTERS,
  gatherDoing,
  resolveDoingStateDir,
} from '../../src/claude/statusline-doing';
import { heartbeatCommand } from '../../src/collaboration-state/claim-heartbeat';
import { parseOptions } from '../../src/collaboration-state/cli-options';
import {
  ACTIVE_CLAIMS_SCHEMA_VERSION,
  type CollaborationRegistry,
  type CollaborationStateEnvironment,
} from '../../src/collaboration-state/types';
import { posixPath } from './posix-path';

const PREFIX = '5c8f3c';
const CLAIM_ID = '4d2f8a1c-9b3e-4c5d-8e7f-0a1b2c3d4e5f';
/** What `--now` says, which the words are not stamped with. */
const GIVEN_NOW = '2026-06-11T07:00:00Z';
/** What the clock says. */
const CLOCK = '2026-06-11T09:00:00.000Z';
const STATE_HOME = '/state';

const registry: CollaborationRegistry = {
  schema_version: ACTIVE_CLAIMS_SCHEMA_VERSION,
  claims: [
    {
      claim_id: CLAIM_ID,
      agent_id: {
        agent_name: 'Wooded Spreading Thicket',
        platform: 'claude-code',
        model: 'a-model',
        session_id_prefix: PREFIX,
      },
      thread: 'a-thread',
      areas: [{ kind: 'files', patterns: ['agent-tools/**'] }],
      claimed_at: '2026-06-11T06:00:00Z',
      intent: 'A made-up claim.',
    },
  ],
};

/** The command over claims and files in memory, and what the statusline then shows. */
async function heartbeat(words: string, env: CollaborationStateEnvironment) {
  let claims = registry;
  const files = new Map<string, string>();
  const command = heartbeatCommand({
    updateClaims: async ({ transform }) => {
      claims = transform(claims);
    },
    doingFs: {
      makeDirectory: async () => undefined,
      writeWhole: async (path, text) => {
        files.set(posixPath(path), text);
      },
    },
    clock: () => CLOCK,
  });
  const argv = ['claims', 'heartbeat', '--active', 'claims', '--claim-id', CLAIM_ID];
  const report = await command(parseOptions([...argv, '--now', GIVEN_NOW, '--doing', words]), env);
  const row = gatherDoing(
    PREFIX,
    new Date(CLOCK),
    undefined,
    resolveDoingStateDir(env.XDG_STATE_HOME, env.HOME),
    (path) => {
      const text = files.get(posixPath(path));
      return text === undefined ? { kind: 'absent' } : { kind: 'text', text };
    },
  );
  return { report, row, files, claim: claims.claims[0] };
}

const own = { PRACTICE_AGENT_SESSION_ID_CLAUDE: PREFIX, XDG_STATE_HOME: STATE_HOME };

describe('claims heartbeat --doing', () => {
  it('gives the row, stamped by the clock and not by --now', async () => {
    const said = await heartbeat('testing the row', own);

    expect(said.row).toBe('doing: testing the row (0m)');
    expect(said.claim).toStrictEqual({ ...registry.claims[0], heartbeat_at: GIVEN_NOW });
    expect([...said.files.values()].join()).toContain(CLOCK);
  });

  it('writes under the home folder where no state home is set', async () => {
    const said = await heartbeat('testing', {
      PRACTICE_AGENT_SESSION_ID_CLAUDE: PREFIX,
      HOME: '/fixture/home-directory',
    });

    expect([...said.files.keys()]).toStrictEqual([
      `/fixture/home-directory/.local/state/practice-statusline-doing/${PREFIX}.json`,
    ]);
  });

  it("refreshes another session's claim and writes no words", async () => {
    const other = await heartbeat('not mine', {
      ...own,
      PRACTICE_AGENT_SESSION_ID_CLAUDE: 'def456',
    });

    expect(other.claim?.heartbeat_at).toBe(GIVEN_NOW);
    expect(other.files.size).toBe(0);
    expect(other.report).toContain(CLAIM_ID);
    expect(other.report).toContain('not held by the calling session');
  });

  it('records the heartbeat where the words cannot be taken', async () => {
    const tooLong = 'a'.repeat(DOING_MAX_CHARACTERS + 1);
    const kept = await heartbeat(tooLong, own);

    expect(kept.claim?.heartbeat_at).toBe(GIVEN_NOW);
    expect(kept.files.size).toBe(0);
    expect(kept.report).toContain(CLAIM_ID);
    expect(kept.report).toContain(String(tooLong.length));
  });
});
