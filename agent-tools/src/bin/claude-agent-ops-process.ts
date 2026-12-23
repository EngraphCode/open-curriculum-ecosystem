/**
 * The process-level helper of `claude-agent-ops`: running one pnpm gate in a
 * repository. It is apart from the bin so that a smoke test can start a gate
 * without running the command line.
 *
 * @packageDocumentation
 */
import { sync as crossSpawnSync } from 'cross-spawn';

/**
 * True when `pnpm <gate>` exits 0 in `root`; its output is discarded. pnpm
 * runs by name through `cross-spawn`, which launches a Windows `pnpm.cmd`
 * shim that a shell-less Node spawn cannot.
 */
export function runPnpmGate(gate: string, root: string): boolean {
  return crossSpawnSync('pnpm', [gate], { cwd: root, stdio: 'ignore' }).status === 0;
}
