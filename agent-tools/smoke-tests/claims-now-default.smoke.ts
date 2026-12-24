import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

import { unwrapOrThrow } from '@oaknational/result';

import {
  readActiveClaimsFile,
  readClosedClaimsFile,
} from '../src/collaboration-state/state-file-readers';
import { EMPTY_CLOSED_CLAIMS_ARCHIVE_JSON } from '../src/collaboration-state/state-file-seeds';
import { LEGACY_CLAIM, claimsFileText } from './claims-file-fixture';

/**
 * Smoke for `claims heartbeat` and `claims close` with no `--now`: the built
 * CLI records a time it read from the clock, and an explicit `--now` is still
 * recorded as given. It spawns the CLI on
 * throwaway files, so it is a smoke and not a vitest test; the default itself is proved with an injected clock in
 * `tests/collaboration-state/claim-now-default.unit.test.ts`.
 */

const cliPath = fileURLToPath(new URL('../dist/src/bin/agent-tools.js', import.meta.url));
const EXPLICIT_NOW = '2026-05-01T09:00:00Z';

async function withClaimFiles(
  run: (paths: { readonly active: string; readonly closed: string }) => Promise<void>,
): Promise<void> {
  const dir = await mkdtemp(join(tmpdir(), 'claims-now-default-'));
  try {
    const active = join(dir, 'active-claims.json');
    const closed = join(dir, 'closed-claims.archive.json');
    await writeFile(active, claimsFileText(), 'utf8');
    await writeFile(closed, EMPTY_CLOSED_CLAIMS_ARCHIVE_JSON, 'utf8');
    await run({ active, closed });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

/** Runs the built CLI; a non-zero exit rejects, which fails the smoke. */
async function claims(...args: readonly string[]): Promise<void> {
  await promisify(execFile)(process.execPath, [cliPath, 'collaboration-state', 'claims', ...args], {
    env: { PRACTICE_AGENT_SESSION_ID_CLAUDE: '5c8f3c' },
  });
}

function assertReadFromTheClock(recorded: string | undefined): void {
  assert.ok(recorded !== undefined, 'no time was recorded');
  assert.equal(new Date(recorded).toISOString(), recorded);
  assert.ok(Date.parse(recorded) > Date.parse(LEGACY_CLAIM.claimed_at));
}

async function proveHeartbeatWithoutNow(): Promise<void> {
  await withClaimFiles(async ({ active }) => {
    await claims('heartbeat', '--active', active, '--claim-id', LEGACY_CLAIM.claim_id);

    const registry = unwrapOrThrow(await readActiveClaimsFile(active));
    const heartbeatAt = registry.claims[0].heartbeat_at;
    assertReadFromTheClock(heartbeatAt);
    // The write keeps the rest of a row that has no `id`, whole.
    assert.deepEqual(registry.claims, [{ ...LEGACY_CLAIM, heartbeat_at: heartbeatAt }]);
  });
}

async function closedAt(...extra: readonly string[]): Promise<string | undefined> {
  let recorded: string | undefined;
  await withClaimFiles(async ({ active, closed }) => {
    await claims(
      'close',
      '--active',
      active,
      '--closed',
      closed,
      '--claim-id',
      LEGACY_CLAIM.claim_id,
      '--summary',
      'Boundary complete.',
      '--platform',
      'claude-code',
      '--model',
      'opus',
      ...extra,
    );

    const archive = unwrapOrThrow(await readClosedClaimsFile(closed));
    recorded = archive.claims[0].closure?.closed_at;
  });
  return recorded;
}

await proveHeartbeatWithoutNow();
assertReadFromTheClock(await closedAt());
assert.equal(await closedAt('--now', EXPLICIT_NOW), EXPLICIT_NOW);
process.stdout.write('claims now-default smoke: 3/3 proofs passed\n');
