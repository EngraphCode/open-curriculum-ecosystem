import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * CLI smoke for the foundations validator's entry point: the validator runs
 * end to end over the live tracked tree (git's listing, the texts read, every
 * policy judged) and reports its green line on stdout, exit 0.
 *
 * What this smoke does not prove, and where it is proven instead:
 * - every policy and each refusal it prints: the cells beside each policy in
 *   `src/validators/foundations-workspace-shape/`, and the gate's integration
 *   cells over all of them together;
 * - which tracked paths are read, and the refusal of a text that cannot be
 *   had: the `gatherTexts` cells.
 *
 * Observed by hand, not proven by any cell: in a clone of the repository
 * outside it, with its dependencies linked in, the entry's exit 1 with its
 * report on one staged breach (a source file in `packages/foundations`,
 * outside every package), and its exit 2 on a tracked `package.json` that
 * cannot be read as text.
 */
const smokeDir = fileURLToPath(new URL('.', import.meta.url));
const packageDir = resolve(smokeDir, '..');
const entry = resolve(
  packageDir,
  'src/validators/foundations-workspace-shape/validate-foundations-workspace-shape.ts',
);
const GREEN =
  /^✓ validate-foundations-workspace-shape: \d+ manifests, \d+ sources and \d+ entries under packages\/foundations read, nothing refused$/mu;

function fail(message: string): never {
  process.stderr.write(`validate-foundations-workspace-shape CLI smoke: ${message}\n`);
  process.exit(1);
}

const result = spawnSync(process.execPath, ['--import', 'tsx', entry], {
  cwd: packageDir,
  encoding: 'utf8',
});
if (result.status !== 0) {
  fail(
    `expected exit 0 on the tracked tree, got ${String(result.status)}:\n${result.stderr.slice(0, 600)}`,
  );
}
const green = GREEN.exec(result.stdout);
if (green === null) {
  fail(`expected the green line, got:\n${result.stdout.slice(0, 600)}`);
}
process.stdout.write(`validate-foundations-workspace-shape CLI smoke OK: ${green[0].slice(2)}\n`);
