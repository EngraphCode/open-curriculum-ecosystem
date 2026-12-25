import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  EMPTY_ACTIVE_CLAIMS_REGISTRY_JSON,
  EMPTY_CLOSED_CLAIMS_ARCHIVE_JSON,
} from '../src/collaboration-state/state-file-seeds.js';

import { outputOf } from './child-output';

/**
 * Prove the built collaboration TUI starts and renders one text snapshot.
 *
 * The TUI is pointed at a coordination home this smoke seeds itself (empty
 * active and closed registries at the parsers' pinned versions, an empty
 * comms directory) via `--repo-root`. Without that, the binary resolves the
 * checkout's own coordination home, whose registries are untracked by design:
 * the smoke then proves the host's disk (green on a checkout with a registry,
 * red on a clean CI runner), not the binary.
 */

const smokeDir = fileURLToPath(new URL('.', import.meta.url));
const repoRoot = resolve(smokeDir, '..', '..');
const cliPath = resolve(repoRoot, 'agent-tools/dist/src/bin/agent-tools.js');

const fixtureRoot = mkdtempSync(join(tmpdir(), 'oak-collaboration-tui-start-'));
const collaborationDir = join(fixtureRoot, '.agent', 'state', 'collaboration');
try {
  mkdirSync(join(collaborationDir, 'comms'), { recursive: true });
  writeFileSync(
    join(collaborationDir, 'active-claims.json'),
    `${EMPTY_ACTIVE_CLAIMS_REGISTRY_JSON}\n`,
  );
  writeFileSync(
    join(collaborationDir, 'closed-claims.archive.json'),
    `${EMPTY_CLOSED_CLAIMS_ARCHIVE_JSON}\n`,
  );
} catch (error) {
  fail(
    `collaboration TUI smoke could not seed its coordination home: ${error instanceof Error ? error.message : String(error)}`,
  );
}

const child = spawn(
  process.execPath,
  [cliPath, 'collaboration-state', 'tui', '--format', 'text', '--repo-root', fixtureRoot],
  { cwd: repoRoot, stdio: ['ignore', 'pipe', 'pipe'] },
);

const { stdout, stderr } = await outputOf(child, {
  smoke: 'collaboration TUI',
  subject: 'the built command',
  fail,
});
removeFixture();
if (!stdout.includes('Collaboration TUI Snapshot')) {
  fail(`collaboration TUI smoke did not render the snapshot heading\n${stdout}\n${stderr}`);
}
process.stdout.write('collaboration TUI smoke OK: the built command rendered a snapshot\n');

function removeFixture(): void {
  rmSync(fixtureRoot, { recursive: true, force: true });
}

function fail(message: string): never {
  removeFixture();
  process.stderr.write(`${message}\n`);
  process.exit(1);
}
