import { copyFileSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { FOUNDATIONS_LAYER_LISTS } from '@oaknational/eslint-plugin-standards';
import extractDepcruiseConfig from 'dependency-cruiser/config-utl/extract-depcruise-config';

/**
 * Smoke for how the root `.dependency-cruiser.mjs` reads the foundations' list
 * of layers, which names the top layer its rules let in: as strictly as the
 * foundations validator reads it. A copy of the configuration is loaded, as
 * dependency-cruiser loads it, beside each list a case writes; a list that
 * cannot be read, or that is not one or more distinct layer names, fails the
 * load with a message that names the list, and a lawful list loads. It writes
 * files, so it is a smoke and not an in-process test.
 *
 * The lists are the one table every reader of the list is held to,
 * `FOUNDATIONS_LAYER_LISTS` of the lint plugin, and a missing list.
 *
 * What this smoke does not prove, and where it is proven instead: what the
 * rules refuse (`depcruise-foundations-entry.smoke.ts`); the validator's and
 * the lint's own readings of the list (their tests read the same table).
 */
const smokeDir = fileURLToPath(new URL('.', import.meta.url));
const repoRoot = path.resolve(smokeDir, '..', '..');

function fail(message: string): never {
  process.stderr.write(`depcruise-foundations-layers smoke: ${message}\n`);
  process.exit(1);
}

/** Whether a copy of the configuration loads beside the list given, or the message it fails with. */
async function loadBeside(list: string | undefined): Promise<string> {
  const dir = realpathSync(mkdtempSync(path.join(tmpdir(), 'oak-depcruise-layers-')));
  try {
    const config = path.join(dir, '.dependency-cruiser.mjs');
    copyFileSync(path.join(repoRoot, '.dependency-cruiser.mjs'), config);
    if (list !== undefined) {
      mkdirSync(path.join(dir, 'packages/foundations'), { recursive: true });
      writeFileSync(path.join(dir, 'packages/foundations/layers.json'), list);
    }
    return await extractDepcruiseConfig(config).then(
      () => 'loaded',
      (error: unknown) => (error instanceof Error ? error.message : String(error)),
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const NOT_READ = 'packages/foundations/layers.json could not be read as JSON.';
const NOT_A_LIST =
  'packages/foundations/layers.json is not a list of one or more distinct layer names.';
const EXPECTED = { read: 'loaded', 'not-json': NOT_READ, 'not-a-list': NOT_A_LIST } as const;
const LISTS = [
  { list: undefined, expected: NOT_READ },
  ...FOUNDATIONS_LAYER_LISTS.map(({ text, answer }) => ({
    list: text,
    expected: EXPECTED[answer],
  })),
];
const misread: string[] = [];
for (const { list, expected } of LISTS) {
  const got = await loadBeside(list);
  if (got !== expected) {
    misread.push(`the list ${String(list)}: expected "${expected}", got "${got}"`);
  }
}

if (misread.length > 0) {
  fail(`${String(misread.length)} list(s) misread:\n${misread.join('\n')}`);
}
process.stdout.write(
  `depcruise-foundations-layers smoke OK: ${String(LISTS.length)} lists of layers read as the validator reads them\n`,
);
