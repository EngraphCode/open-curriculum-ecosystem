#!/usr/bin/env node
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { createAgentWorktrees, type AgentWorktrees } from './claude-agent-ops-cleanup.js';
import {
  runClaudeAgentOps,
  type CliHandler,
  type InjectedCommand,
} from './claude-agent-ops-dispatch.js';
import { realGitRunner } from '../coordination/git.js';
import { runPnpmGate } from './claude-agent-ops-process.js';
import {
  evaluateAgentInfrastructureHealth,
  formatAgentInfrastructureHealthReport,
} from '../core/health-probe.js';
import { nonEmptyLines, repoRoot, runGit } from '../core/runtime.js';
import { writeErrorLine, writeLine } from '../core/terminal-output.js';
const HANDLERS: Readonly<Record<InjectedCommand, CliHandler>> = {
  health: () => printHealth(),
  preflight: () => printPreflight(),
};
function printHealth(): void {
  const report = evaluateAgentInfrastructureHealth(repoRoot());
  writeLine(formatAgentInfrastructureHealthReport(report));
}
function printPreflight(): void {
  const root = repoRoot();
  const mainChanged = nonEmptyLines(
    runGit(root, ['status', '--short', '--', ':(exclude).claude/worktrees']),
  );
  const worktrees = listWorktreeNames(root).length;
  writeLine(
    mainChanged.length === 0 ? 'PASS Working tree is clean' : 'FAIL Working tree has changes',
  );
  writeLine(
    worktrees === 0 ? 'PASS No leftover agent worktrees' : 'FAIL Leftover agent worktrees found',
  );
  writeLine(
    runPnpmGate('portability:check', root)
      ? 'PASS pnpm portability:check'
      : 'FAIL pnpm portability:check',
  );
  writeLine(
    runPnpmGate('repo-validators:check', root)
      ? 'PASS pnpm repo-validators:check'
      : 'FAIL pnpm repo-validators:check',
  );
}
function openWorktrees(): AgentWorktrees {
  const root = repoRoot();
  return createAgentWorktrees({ root, names: listWorktreeNames(root), runGit: realGitRunner });
}
function listWorktreeNames(root: string): string[] {
  const worktreePath = join(root, '.claude', 'worktrees');
  return existsSync(worktreePath)
    ? readdirSync(worktreePath)
        .filter((name) => name.startsWith('agent-'))
        .sort((a, b) => a.localeCompare(b))
    : [];
}
try {
  process.exitCode = await runClaudeAgentOps(process.argv.slice(2), {
    openWorktrees,
    handlers: HANDLERS,
    writeLine,
    writeErrorLine,
  });
} catch (error: unknown) {
  writeErrorLine(`Error: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
}
