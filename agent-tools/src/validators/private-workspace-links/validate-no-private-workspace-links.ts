#!/usr/bin/env node

import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';

import { resolveRepoRoot } from '../../core/repo-root.js';
import { writeErrorLine, writeLine } from '../../core/terminal-output.js';
import {
  findPrivateWorkspaceLinks,
  type PrivateWorkspaceLink,
} from './validate-no-private-workspace-links-helpers.js';

/**
 * Refuse links to private workspace pages in a public repository.
 *
 * Scans every git-tracked text file for the hosts that serve them (see the
 * helpers' docs). Runs in `repo-validators:check`, so it binds at the push
 * hook (through `pnpm check`) and in CI's static checks; the commit hook does
 * not run it.
 *
 * @packageDocumentation
 */

const repoRoot = resolveRepoRoot(import.meta.url);
const execFileAsync = promisify(execFile);

/** The check's own files — the only ones allowed to name the hosts. */
const EXEMPT_PATHS: ReadonlySet<string> = new Set([
  'agent-tools/src/validators/private-workspace-links/validate-no-private-workspace-links-helpers.ts',
  'agent-tools/src/validators/private-workspace-links/validate-no-private-workspace-links.ts',
  'agent-tools/src/validators/private-workspace-links/validate-no-private-workspace-links.unit.test.ts',
]);

/** File suffixes the check skips (binary/asset classes). */
const BINARY_SUFFIXES = /\.(?:png|jpe?g|gif|webp|ico|woff2?|ttf|eot|pdf|zip|gz)$/i;

async function listTrackedFiles(): Promise<string[]> {
  const { stdout } = await execFileAsync('git', ['ls-files', '-z'], {
    cwd: repoRoot,
    maxBuffer: 64 * 1024 * 1024,
  });
  return stdout.split('\0').filter((file) => file.length > 0 && !BINARY_SUFFIXES.test(file));
}

async function main(): Promise<number> {
  const files = await listTrackedFiles();
  const links: PrivateWorkspaceLink[] = [];
  for (const file of files) {
    const content = await readFile(path.join(repoRoot, file), 'utf8').catch(() => null);
    if (content !== null) {
      links.push(...findPrivateWorkspaceLinks(file, content, EXEMPT_PATHS));
    }
  }
  if (links.length > 0) {
    writeErrorLine(
      `validate-no-private-workspace-links: ${String(links.length)} link(s) to a private workspace:`,
    );
    for (const link of links) {
      writeErrorLine(`  ${link.path}:${String(link.line)}`);
    }
    writeErrorLine('  This repository is public: take each link out.');
    return 1;
  }
  writeLine(
    `validate-no-private-workspace-links: OK (${String(files.length)} tracked files scanned).`,
  );
  return 0;
}

process.exitCode = await main();
