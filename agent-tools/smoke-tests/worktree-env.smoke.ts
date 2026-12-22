import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import {
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { nodeEnvFiles } from '../src/worktree-env/env-files-node';
import { hermeticGitEnv } from './hermetic-git-env';

/**
 * The built `agent-tools worktree-env` against a throwaway repository with one
 * worktree and made-up files: what only a real disk and a real git can show,
 * namely the copy's mode, an exclusive create, a link left alone, and git's own answer about the
 * names. The rules themselves are proved in `src/worktree-env/`.
 */

const BIN = fileURLToPath(new URL('../dist/src/bin/agent-tools.js', import.meta.url));
const SECRET = 'SENTINEL_NAME=sentinel-value\n';
const ROOT_FILE = '.env.local';
const SEARCH_FILE = 'apps/oak-search-cli/.env.local';
const MCP_FILE = 'apps/oak-curriculum-mcp-streamable-http/.env.local';
const HUB_FILE = 'demos/oak-curriculum-hub/.env.local';

const root = realpathSync(mkdtempSync(join(tmpdir(), 'worktree-env-')));
const primary = join(root, 'primary');
const worktree = join(primary, '.claude/worktrees/lane');
const env = hermeticGitEnv(root);

function git(...args: readonly string[]): void {
  execFileSync('git', [...args], { cwd: primary, env, stdio: 'pipe' });
}

function put(path: string, text: string): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text, { mode: 0o644 });
}

/** Run the command in a directory, holding every run to the rule that no output carries a file's text. */
function run(cwd: string): { readonly status: number | null; readonly out: string } {
  const result = spawnSync(process.execPath, [BIN, 'worktree-env'], { cwd, env, encoding: 'utf8' });
  const out = `${result.stdout}${result.stderr}`;
  assert.doesNotMatch(out, /sentinel/iu);
  return { status: result.status, out };
}

try {
  mkdirSync(primary);
  git('init', '--initial-branch=main');
  git('config', 'user.email', 'worktree-env@test.invalid');
  git('config', 'user.name', 'Worktree Env');
  put(join(primary, '.gitignore'), '.env*\n.claude/\n');
  for (const file of [SEARCH_FILE, MCP_FILE]) {
    put(join(primary, dirname(file), 'README.md'), 'seed\n');
  }
  git('add', '.gitignore', 'apps');
  git('commit', '-m', 'chore: seed');
  git('worktree', 'add', worktree, '-b', 'lane');
  for (const file of [ROOT_FILE, SEARCH_FILE, MCP_FILE]) {
    put(join(primary, file), SECRET);
  }
  symlinkSync(join(root, 'nowhere'), join(worktree, MCP_FILE));

  const refusedInPrimary = run(primary);
  assert.equal(refusedInPrimary.status, 1);
  assert.match(refusedInPrimary.out, /primary checkout/u);

  put(join(worktree, '.gitignore'), '/.env*\n');
  const refusedUnignored = run(worktree);
  assert.equal(refusedUnignored.status, 1);
  assert.equal(
    refusedUnignored.out,
    `worktree-env: ${SEARCH_FILE}: git does not ignore it; nothing was written\n`,
  );
  assert.equal(existsSync(join(worktree, ROOT_FILE)), false);
  put(join(worktree, '.gitignore'), '.env*\n.claude/\n');

  const copied = run(worktree);
  assert.equal(
    copied.out,
    `copied ${ROOT_FILE}\ncopied ${SEARCH_FILE}\nkept (not compared) ${MCP_FILE}\nabsent ${HUB_FILE}\n`,
  );
  assert.equal(copied.status, 0);
  for (const file of [ROOT_FILE, SEARCH_FILE]) {
    const stat = lstatSync(join(worktree, file));
    assert.equal(stat.isFile(), true);
    assert.equal(stat.mode & 0o777, 0o600);
    assert.equal(readFileSync(join(worktree, file), 'utf8'), SECRET);
  }
  writeFileSync(join(worktree, SEARCH_FILE), 'changed\n');
  assert.equal(
    run(worktree).out,
    `kept (same) ${ROOT_FILE}\nkept (differs) ${SEARCH_FILE}\nkept (not compared) ${MCP_FILE}\nabsent ${HUB_FILE}\n`,
  );
  assert.equal(lstatSync(join(worktree, MCP_FILE)).isSymbolicLink(), true);
  assert.equal(existsSync(join(root, 'nowhere')), false);

  // The command looks before it creates, so only the create itself shows that it is exclusive.
  assert.equal(nodeEnvFiles.openNew(join(worktree, ROOT_FILE), 0o600), 'taken');
  assert.equal(readFileSync(join(worktree, ROOT_FILE), 'utf8'), SECRET);

  put(join(primary, HUB_FILE), SECRET);
  const noFolder = run(worktree);
  assert.equal(noFolder.status, 1);
  assert.ok(noFolder.out.endsWith(`failed (no such folder) ${HUB_FILE}\n`), noFolder.out);
} finally {
  rmSync(root, { recursive: true, force: true });
}
