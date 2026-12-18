import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

/**
 * Smoke for the lint configuration of the Capability Foundations as a workspace
 * builds it, with the rules that read the disk at work: planted cases refused by
 * exactly their rules, lawful cases passing, and a load that names the list of
 * layers when the folder or the list is wrong. The work is in
 * `foundations-eslint-config-child.ts`, which says why it runs in a child Node
 * without the tsx loader; this smoke runs it and passes on its verdict.
 *
 * What this smoke does not prove, and where it is proven instead: the full set
 * of forms each rule refuses (`packages/core/oak-eslint/src/configs/*.test.ts`).
 */
const child = fileURLToPath(new URL('foundations-eslint-config-child.ts', import.meta.url));
const result = spawnSync(process.execPath, [child], { encoding: 'utf8' });
process.stdout.write(result.stdout);
process.stderr.write(result.stderr);
if (result.status !== 0) {
  process.stderr.write(
    `foundations-eslint-config smoke: the child ended with ${String(result.status ?? result.signal)}\n`,
  );
  process.exit(1);
}
