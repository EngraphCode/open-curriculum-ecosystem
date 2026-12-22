/**
 * The `worktree-env` command over an in-memory disk and literal answers from
 * git: what it leaves on that disk, what it prints and how it exits. Every
 * file it could copy holds {@link SECRET}, so a line of output that carried
 * any of a file's text would show it.
 */
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { runWorktreeEnvCli, type WorktreeEnvCliInput } from './cli.js';
import type { EnvFiles } from './copy-env-files.js';

const PRIMARY = '/work/primary';
const WORKTREE = '/work/primary/.claude/worktrees/lane';
const SECRET = 'SENTINEL_NAME=sentinel-value';

const ROOT_FILE = '.env.local';
const SEARCH_FILE = 'apps/oak-search-cli/.env.local';
const MCP_FILE = 'apps/oak-curriculum-mcp-streamable-http/.env.local';
const HUB_FILE = 'demos/oak-curriculum-hub/.env.local';

interface HeldFile {
  readonly text: string;
  readonly mode: number;
}

/** A disk holding whole files by absolute path; `open` refuses a taken path, as an exclusive create does. */
function diskOf(paths: readonly string[]): {
  readonly held: Map<string, HeldFile>;
  readonly files: EnvFiles;
} {
  const held = new Map(paths.map((path) => [path, { text: SECRET, mode: 0o644 }]));
  const opened: string[] = [];
  const files: EnvFiles = {
    entryAt: (path) => (held.has(path) ? 'file' : 'absent'),
    read: (path) => {
      const file = held.get(path);
      return file === undefined ? undefined : Buffer.from(file.text);
    },
    openNew: (path, mode) => {
      if (held.has(path)) {
        return 'taken';
      }
      held.set(path, { text: '', mode });
      return opened.push(path) - 1;
    },
    write: (descriptor, content) => {
      const path = opened[descriptor] ?? '';
      held.set(path, { text: Buffer.from(content).toString(), mode: held.get(path)?.mode ?? 0 });
    },
    close: () => undefined,
    remove: (path) => {
      held.delete(path);
    },
  };
  return { held, files };
}

function inputOver(
  files: EnvFiles,
  overrides: Partial<WorktreeEnvCliInput> = {},
): WorktreeEnvCliInput {
  return {
    argv: [],
    cwd: WORKTREE,
    listCheckouts: () => [PRIMARY, '/work/beside', WORKTREE],
    checkIgnored: () => ({ ignored: true }),
    files,
    ...overrides,
  };
}

/** A failure whose message carries a file's text, as a careless error could. */
function leakyFailure(): never {
  throw new Error(`could not handle ${SECRET}`);
}

const ALL_SOURCES = [ROOT_FILE, SEARCH_FILE, MCP_FILE, HUB_FILE].map((file) => join(PRIMARY, file));

const ALL_TARGETS = [ROOT_FILE, SEARCH_FILE, MCP_FILE, HUB_FILE].map((file) =>
  join(WORKTREE, file),
);
const NONE_COMPARED = `kept (not compared) ${ROOT_FILE}\nkept (not compared) ${SEARCH_FILE}\nkept (not compared) ${MCP_FILE}\nkept (not compared) ${HUB_FILE}\n`;

describe('worktree-env copies', () => {
  it('copies each listed file the primary has, private to its owner, and names the rest absent', () => {
    const { held, files } = diskOf([join(PRIMARY, ROOT_FILE), join(PRIMARY, SEARCH_FILE)]);

    const result = runWorktreeEnvCli(inputOver(files));

    expect(result).toEqual({
      exitCode: 0,
      stdout: `copied ${ROOT_FILE}\ncopied ${SEARCH_FILE}\nabsent ${MCP_FILE}\nabsent ${HUB_FILE}\n`,
      stderr: '',
    });
    expect(held.get(join(WORKTREE, ROOT_FILE))).toEqual({ text: SECRET, mode: 0o600 });
    expect(held.get(join(WORKTREE, SEARCH_FILE))).toEqual({ text: SECRET, mode: 0o600 });
    expect(held.size).toBe(4);
  });

  it('copies nothing outside its list', () => {
    const { held, files } = diskOf([join(PRIMARY, '.env'), join(PRIMARY, 'apps/other/.env.local')]);

    runWorktreeEnvCli(inputOver(files));

    expect([...held.keys()]).toEqual([
      join(PRIMARY, '.env'),
      join(PRIMARY, 'apps/other/.env.local'),
    ]);
  });

  it('fills the worktree it is run in when run from a folder below its root', () => {
    const { held, files } = diskOf(ALL_SOURCES);

    const result = runWorktreeEnvCli(inputOver(files, { cwd: `${WORKTREE}/apps/oak-search-cli` }));

    expect(result.exitCode).toBe(0);
    expect(held.has(join(WORKTREE, ROOT_FILE))).toBe(true);
  });
});

describe('worktree-env leaves what is there', () => {
  it.each([
    ['same', SECRET],
    ['differs', `${SECRET}-changed`],
  ])('keeps an existing file as it stands and says no more than: %s', (word, text) => {
    const { held, files } = diskOf(ALL_SOURCES);
    held.set(join(WORKTREE, ROOT_FILE), { text, mode: 0o640 });

    const result = runWorktreeEnvCli(inputOver(files));

    expect(result).toEqual({
      exitCode: 0,
      stdout: `kept (${word}) ${ROOT_FILE}\ncopied ${SEARCH_FILE}\ncopied ${MCP_FILE}\ncopied ${HUB_FILE}\n`,
      stderr: '',
    });
    expect(held.get(join(WORKTREE, ROOT_FILE))).toEqual({ text, mode: 0o640 });
  });

  it('keeps a file that appears between the look and the create', () => {
    const { held, files } = diskOf(ALL_SOURCES);
    const appearing = { text: 'mine', mode: 0o640 };

    const result = runWorktreeEnvCli(
      inputOver({
        ...files,
        openNew: (path) => {
          held.set(path, appearing);
          return 'taken';
        },
      }),
    );

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain(`kept (differs) ${ROOT_FILE}\n`);
    expect(held.get(join(WORKTREE, ROOT_FILE))).toEqual(appearing);
  });

  it('keeps a link without comparing what it leads to', () => {
    const { held, files } = diskOf([...ALL_SOURCES, ...ALL_TARGETS]);

    const result = runWorktreeEnvCli(inputOver({ ...files, entryAt: () => 'other' }));

    expect(result).toEqual({ exitCode: 0, stdout: NONE_COMPARED, stderr: '' });
    expect([...held.keys()]).toEqual([...ALL_SOURCES, ...ALL_TARGETS]);
  });

  it('keeps without comparing when a file cannot be read, and shows nothing of the failure', () => {
    const { files } = diskOf([...ALL_SOURCES, ...ALL_TARGETS]);

    const result = runWorktreeEnvCli(inputOver({ ...files, read: leakyFailure }));

    expect(result).toEqual({ exitCode: 0, stdout: NONE_COMPARED, stderr: '' });
  });

  it('keeps without comparing when the primary checkout has no such file', () => {
    const { files } = diskOf(ALL_TARGETS);

    const result = runWorktreeEnvCli(inputOver(files));

    expect(result).toEqual({ exitCode: 0, stdout: NONE_COMPARED, stderr: '' });
  });
});

describe('worktree-env refuses before it writes', () => {
  it.each([
    ['the primary checkout', PRIMARY],
    ['a folder of the primary checkout', `${PRIMARY}/apps`],
    ['a folder in no checkout', '/work/primary-other'],
  ])('refuses in %s', (_where, cwd) => {
    const { held, files } = diskOf(ALL_SOURCES);

    const result = runWorktreeEnvCli(inputOver(files, { cwd }));

    expect(result.exitCode).toBe(1);
    expect(result.stdout).toBe('');
    expect(result.stderr).toContain('nothing was written');
    expect([...held.keys()]).toEqual(ALL_SOURCES);
  });

  it('writes nothing when git does not ignore one of the names, and names it', () => {
    const { held, files } = diskOf(ALL_SOURCES);

    const result = runWorktreeEnvCli(
      inputOver(files, {
        checkIgnored: (_root, path) =>
          path === HUB_FILE
            ? { ignored: false, reason: 'git does not ignore it' }
            : { ignored: true },
      }),
    );

    expect(result).toEqual({
      exitCode: 1,
      stdout: '',
      stderr: `worktree-env: ${HUB_FILE}: git does not ignore it; nothing was written\n`,
    });
    expect([...held.keys()]).toEqual(ALL_SOURCES);
  });

  it('writes nothing when git cannot list the checkouts', () => {
    const { held, files } = diskOf(ALL_SOURCES);

    const result = runWorktreeEnvCli(
      inputOver(files, {
        listCheckouts: () => {
          throw new Error(`fatal: ${SECRET}`);
        },
      }),
    );

    expect(result).toEqual({
      exitCode: 1,
      stdout: '',
      stderr: "worktree-env: git could not list the repository's checkouts; nothing was written\n",
    });
    expect([...held.keys()]).toEqual(ALL_SOURCES);
  });

  it('refuses an argument with its help, never repeating the argument', () => {
    const { held, files } = diskOf(ALL_SOURCES);

    const result = runWorktreeEnvCli(inputOver(files, { argv: [SECRET] }));

    expect(result.exitCode).toBe(2);
    expect(result.stderr).toContain('takes no arguments');
    expect(result.stderr).toContain('Usage:');
    expect(result.stderr).not.toContain(SECRET);
    expect([...held.keys()]).toEqual(ALL_SOURCES);
  });
});

describe('worktree-env fails without showing or leaving part of a file', () => {
  it.each<[string, Partial<EnvFiles>]>([
    ['the look at the target', { entryAt: leakyFailure }],
    ['the read', { read: leakyFailure }],
    ['the create', { openNew: leakyFailure }],
    ['the write', { write: leakyFailure }],
    ['the close', { close: leakyFailure }],
    ['the write and then the removal', { write: leakyFailure, remove: leakyFailure }],
  ])('names the files by path and outcome alone when %s fails', (_step, failure) => {
    const { files } = diskOf(ALL_SOURCES);

    const result = runWorktreeEnvCli(inputOver({ ...files, ...failure }));

    expect(result).toEqual({
      exitCode: 1,
      stdout: `failed ${ROOT_FILE}\nfailed ${SEARCH_FILE}\nfailed ${MCP_FILE}\nfailed ${HUB_FILE}\n`,
      stderr: '',
    });
  });

  it('fails the run when one file fails, and still copies the others', () => {
    const { files } = diskOf(ALL_SOURCES);

    const result = runWorktreeEnvCli(
      inputOver({
        ...files,
        read: (path) => (path === join(PRIMARY, SEARCH_FILE) ? leakyFailure() : files.read(path)),
      }),
    );

    expect(result).toEqual({
      exitCode: 1,
      stdout: `copied ${ROOT_FILE}\nfailed ${SEARCH_FILE}\ncopied ${MCP_FILE}\ncopied ${HUB_FILE}\n`,
      stderr: '',
    });
  });

  it('fails, saying why, a file whose folder the worktree lacks', () => {
    const { files } = diskOf([join(PRIMARY, HUB_FILE)]);

    const result = runWorktreeEnvCli(inputOver({ ...files, openNew: () => 'no folder' }));

    expect(result).toEqual({
      exitCode: 1,
      stdout: `absent ${ROOT_FILE}\nabsent ${SEARCH_FILE}\nabsent ${MCP_FILE}\nfailed (no such folder) ${HUB_FILE}\n`,
      stderr: '',
    });
  });

  it('removes the file it created when the write fails, so a later run can copy it', () => {
    const { held, files } = diskOf(ALL_SOURCES);

    runWorktreeEnvCli(inputOver({ ...files, write: leakyFailure }));

    expect([...held.keys()]).toEqual(ALL_SOURCES);
  });
});

describe('worktree-env help', () => {
  it.each(['--help', '-h'])('prints the help for %s and touches nothing', (flag) => {
    const { held, files } = diskOf(ALL_SOURCES);

    const result = runWorktreeEnvCli(inputOver(files, { argv: [flag] }));

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain('Usage:');
    expect([...held.keys()]).toEqual(ALL_SOURCES);
  });
});
