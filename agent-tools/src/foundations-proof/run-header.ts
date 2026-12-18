/**
 * The line every run of the proof tool opens with: what was run, at which
 * commit, with which Node, and for a timing, on which machine. It reads the
 * repository's git and the host.
 */
import { spawnSync } from 'node:child_process';
import { arch, cpus, platform, totalmem } from 'node:os';

import { headerRecord } from './runs.js';
import type { Machine } from './runs.js';

/** What git says of the repository: a line of output, or a failure that stops the run. */
function git(args: readonly string[], root: string): string {
  const child = spawnSync('git', args, { cwd: root, encoding: 'utf8' });
  if (child.status !== 0) {
    throw new Error(`git ${args.join(' ')} ended with ${String(child.status)}: ${child.stderr}`);
  }
  return child.stdout.trim();
}

/** The machine this run is made on: the name and estimate it was given, and what the host reports. */
export function machineOf(name: string, estimatedSystematicUncertainty: number): Machine {
  const processors = cpus();
  return {
    name,
    estimatedSystematicUncertainty,
    cpu: processors[0]?.model ?? 'unknown',
    cores: processors.length,
    arch: arch(),
    platform: platform(),
    memoryBytes: totalmem(),
  };
}

/** The line every run opens with: what was run, at which commit, with which Node, and on which machine. */
export function header(repositoryRoot: string, machine: Machine | undefined): string {
  return JSON.stringify(
    headerRecord({
      command: ['foundations-proof', ...process.argv.slice(2)],
      commit: git(['rev-parse', 'HEAD'], repositoryRoot),
      uncommittedChanges: git(['status', '--porcelain'], repositoryRoot) !== '',
      node: process.version,
      machine,
    }),
  );
}
