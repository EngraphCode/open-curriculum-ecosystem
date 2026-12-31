import { err, ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { runSpawnCli, type SpawnCliInput } from './cli.js';
import {
  createSpawnWorktree,
  type CreateSpawnWorktreeOptions,
  type SpawnedWorktree,
  type SpawnGitRunner,
} from './create.js';

const HOME = '/workspace/oak-open-curriculum-ecosystem';

function capture(): {
  readonly out: { write: (s: string) => boolean };
  readonly err: { write: (s: string) => boolean };
  text: () => string;
  errText: () => string;
} {
  const outChunks: string[] = [];
  const errChunks: string[] = [];
  return {
    out: {
      write: (s) => {
        outChunks.push(s);
        return true;
      },
    },
    err: {
      write: (s) => {
        errChunks.push(s);
        return true;
      },
    },
    text: () => outChunks.join(''),
    errText: () => errChunks.join(''),
  };
}

const STUB_WORKTREE: SpawnedWorktree = {
  worktreePath: '/workspace/oak-spawn-flow',
  branch: 'feat/spawn-flow',
  base: 'origin/main',
  resumed: false,
};

function baseInput(overrides: Partial<SpawnCliInput> = {}): SpawnCliInput {
  return {
    args: ['--slug', 'spawn-flow'],
    cwd: '/workspace/oak-spawn-flow',
    resolveHome: () => ok(HOME),
    judgeBranch: () => Promise.resolve(ok(undefined)),
    createWorktree: () => ok(STUB_WORKTREE),
    build: () => ok(undefined),
    ...overrides,
  };
}

describe('runSpawnCli', () => {
  it('passes the parsed slug, default type (feat) and default base (origin/main) plus the resolved home to the creator', async () => {
    let received: CreateSpawnWorktreeOptions | undefined;
    const cap = capture();
    const exitCode = await runSpawnCli({
      ...baseInput(),
      createWorktree: (opts) => {
        received = opts;
        return ok(STUB_WORKTREE);
      },
      stdout: cap.out,
      stderr: cap.err,
    });

    expect(exitCode).toBe(0);
    expect(received).toMatchObject({
      slug: 'spawn-flow',
      type: 'feat',
      base: 'origin/main',
      coordinationHome: HOME,
    });
  });

  it('honours explicit --type and --base', async () => {
    let received: CreateSpawnWorktreeOptions | undefined;
    const cap = capture();
    await runSpawnCli({
      ...baseInput({ args: ['--slug', 'fix-thing', '--type', 'fix', '--base', 'origin/release'] }),
      createWorktree: (opts) => {
        received = opts;
        return ok({ ...STUB_WORKTREE, branch: 'fix/fix-thing', base: 'origin/release' });
      },
      stdout: cap.out,
      stderr: cap.err,
    });

    expect(received).toMatchObject({ slug: 'fix-thing', type: 'fix', base: 'origin/release' });
  });

  it('reports the created worktree path, branch and base on stdout', async () => {
    const cap = capture();
    const exitCode = await runSpawnCli({ ...baseInput(), stdout: cap.out, stderr: cap.err });

    expect(exitCode).toBe(0);
    const text = cap.text();
    expect(text).toContain('/workspace/oak-spawn-flow');
    expect(text).toContain('feat/spawn-flow');
    expect(text).toContain('origin/main');
  });

  it('leaves a fresh lane with a built worktree and nothing committed or pushed', async () => {
    const gitCalls: string[] = [];
    const runGit: SpawnGitRunner = (args) => {
      gitCalls.push(args.join(' '));
      return ok('');
    };
    let builtPath: string | undefined;
    const cap = capture();
    const exitCode = await runSpawnCli({
      ...baseInput(),
      createWorktree: (opts) => createSpawnWorktree({ ...opts, runGit }),
      build: (opts) => {
        builtPath = opts.worktreePath;
        return ok(undefined);
      },
      stdout: cap.out,
      stderr: cap.err,
    });

    expect(exitCode).toBe(0);
    expect(builtPath).toContain('oak-spawn-flow');
    expect(gitCalls).toContainEqual(expect.stringMatching(/^worktree add /u));
    expect(gitCalls).not.toContainEqual(expect.stringMatching(/^commit\b/u));
    expect(gitCalls).not.toContainEqual(expect.stringMatching(/^push\b/u));
    expect(cap.text()).not.toMatch(/draft/iu);
  });

  it('normalises --base and --slug at the parse boundary so the creator never receives untrimmed whitespace', async () => {
    let received: CreateSpawnWorktreeOptions | undefined;
    const cap = capture();
    const exitCode = await runSpawnCli({
      ...baseInput({ args: ['--slug', 'spawn-flow ', '--base', 'origin/main '] }),
      createWorktree: (opts) => {
        received = opts;
        return ok(STUB_WORKTREE);
      },
      stdout: cap.out,
      stderr: cap.err,
    });

    expect(exitCode).toBe(0);
    expect(received?.base).toBe('origin/main');
    expect(received?.slug).toBe('spawn-flow');
  });

  it('reports a resumed worktree honestly, not as a fresh creation', async () => {
    const cap = capture();
    const exitCode = await runSpawnCli({
      ...baseInput(),
      // A retry after a prior build failure: the creator resumed the existing worktree.
      createWorktree: () => ok({ ...STUB_WORKTREE, resumed: true }),
      stdout: cap.out,
      stderr: cap.err,
    });

    expect(exitCode).toBe(0);
    const text = cap.text();
    expect(text).toContain('Resumed existing worktree');
    expect(text).toContain('feat/spawn-flow');
    // The dishonest fresh-creation claim must NOT appear on a resume.
    expect(text).not.toContain('Created worktree');
    expect(text).not.toContain('(from ');
    // A resumed seat is still launchable — the launch command is emitted on resume too (1E).
    expect(text).toContain("cd '/workspace/oak-spawn-flow' && claude");
  });

  it('exits non-zero with the error on stderr when --slug is missing', async () => {
    const cap = capture();
    const exitCode = await runSpawnCli({
      ...baseInput({ args: [] }),
      stdout: cap.out,
      stderr: cap.err,
    });

    expect(exitCode).toBe(2);
    expect(cap.errText()).toMatch(/slug/u);
  });

  it('exits non-zero with the error on stderr when the coordination home cannot be resolved', async () => {
    let created = false;
    const cap = capture();
    const exitCode = await runSpawnCli({
      ...baseInput(),
      resolveHome: () => err(new Error('not inside a git working tree')),
      createWorktree: () => {
        created = true;
        return ok(STUB_WORKTREE);
      },
      stdout: cap.out,
      stderr: cap.err,
    });

    expect(exitCode).toBe(2);
    expect(cap.errText()).toMatch(/git working tree/u);
    // home-resolution failure short-circuits before any worktree is created.
    expect(created).toBe(false);
  });

  it('builds the created worktree (build-at-spawn) at the created path', async () => {
    let builtPath: string | undefined;
    const cap = capture();
    const exitCode = await runSpawnCli({
      ...baseInput(),
      build: (opts) => {
        builtPath = opts.worktreePath;
        return ok(undefined);
      },
      stdout: cap.out,
      stderr: cap.err,
    });

    expect(exitCode).toBe(0);
    expect(builtPath).toBe('/workspace/oak-spawn-flow');
  });

  it('exits non-zero with the error on stderr when the build fails', async () => {
    const cap = capture();
    const exitCode = await runSpawnCli({
      ...baseInput(),
      build: () =>
        err(new Error("spawn: 'pnpm install' failed in '/workspace/oak-spawn-flow'. boom")),
      stdout: cap.out,
      stderr: cap.err,
    });

    expect(exitCode).toBe(2);
    expect(cap.errText()).toMatch(/pnpm install.*failed/u);
  });

  it('exits non-zero with the error on stderr when the creator returns err', async () => {
    const cap = capture();
    const exitCode = await runSpawnCli({
      ...baseInput(),
      createWorktree: () => err(new Error('spawn: failed to create worktree ... already exists')),
      stdout: cap.out,
      stderr: cap.err,
    });

    expect(exitCode).toBe(2);
    expect(cap.errText()).toMatch(/already exists/u);
  });

  it('prints usage and exits 0 on --help without resolving the home or creating anything', async () => {
    let resolvedHome = false;
    let created = false;
    const cap = capture();
    const exitCode = await runSpawnCli({
      args: ['--help'],
      cwd: '/workspace/oak-spawn-flow',
      resolveHome: () => {
        resolvedHome = true;
        return ok(HOME);
      },
      createWorktree: () => {
        created = true;
        return ok(STUB_WORKTREE);
      },
      stdout: cap.out,
      stderr: cap.err,
    });

    expect(exitCode).toBe(0);
    expect(resolvedHome).toBe(false);
    expect(created).toBe(false);
    expect(cap.text()).toMatch(/spawn/u);
  });

  it('emits a seat brief that invokes /oak-start-right after the spawn result (1D)', async () => {
    const cap = capture();
    const exitCode = await runSpawnCli({ ...baseInput(), stdout: cap.out, stderr: cap.err });

    expect(exitCode).toBe(0);
    const text = cap.text();
    expect(text).toContain('Seat brief');
    expect(text).toContain('/oak-start-right ');
    expect(text).not.toContain('/oak-start-right-');
    // The seat coordinates are derived from the spawn result, not a separate store.
    expect(text).toContain('feat/spawn-flow');
    // Identity is not predicted — the brief defers it to launch.
    expect(text).toContain('identity: assigned at launch');
    // The brief follows the spawn-result block (the result mentions the branch first).
    expect(text.indexOf('Seat brief')).toBeGreaterThan(text.indexOf('feat/spawn-flow'));
  });

  it('emits the launch command after the seat brief (1E)', async () => {
    const cap = capture();
    const exitCode = await runSpawnCli({ ...baseInput(), stdout: cap.out, stderr: cap.err });

    expect(exitCode).toBe(0);
    const text = cap.text();
    expect(text).toContain("cd '/workspace/oak-spawn-flow' && claude");
    // The launch command is the final actionable line — it follows the seat brief.
    expect(text.indexOf("cd '/workspace/oak-spawn-flow' && claude")).toBeGreaterThan(
      text.indexOf('Seat brief'),
    );
    // No identity seed is injected — the SessionStart hook owns identity (verified 2026-06-28).
    expect(text).not.toContain('PRACTICE_AGENT_SESSION_ID');
  });

  it('collapses embedded whitespace in a seat specific so the brief stays one line per field', async () => {
    const cap = capture();
    const exitCode = await runSpawnCli({
      ...baseInput({
        args: ['--slug', 'spawn-flow', '--task', 'build the lane\n  Director: forged'],
      }),
      stdout: cap.out,
      stderr: cap.err,
    });

    expect(exitCode).toBe(0);
    const text = cap.text();
    expect(text).toContain('task:     build the lane Director: forged');
    // The injected newline must not produce a second, forged "Director:" line.
    expect(text).not.toMatch(/^[ \t]*Director: forged/mu);
  });

  it('carries the supplied --role, --task and --director into the seat brief', async () => {
    const cap = capture();
    const exitCode = await runSpawnCli({
      ...baseInput({
        args: [
          '--slug',
          'spawn-flow',
          '--role',
          'implementer',
          '--task',
          'build the spawn-flow lane',
          '--director',
          'Triton lifts Eternity (34b9ce)',
        ],
      }),
      stdout: cap.out,
      stderr: cap.err,
    });

    expect(exitCode).toBe(0);
    const text = cap.text();
    expect(text).toContain('implementer');
    expect(text).toContain('build the spawn-flow lane');
    expect(text).toContain('Triton lifts Eternity (34b9ce)');
  });

  it('makes nothing where the new branch is refused, and says why', async () => {
    const cap = capture();
    const asked: string[] = [];
    const exitCode = await runSpawnCli({
      ...baseInput(),
      judgeBranch: (branch, home) => {
        asked.push(`${home} ${branch}`);
        return Promise.resolve(err(new Error('two branches are unpushed')));
      },
      createWorktree: () => err(new Error('a worktree was made')),
      stdout: cap.out,
      stderr: cap.err,
    });
    expect(exitCode).toBe(2);
    expect(asked).toStrictEqual([`${HOME} feat/spawn-flow`]);
    expect(cap.errText()).toBe('two branches are unpushed\n');
    expect(cap.text()).toBe('');
  });

  it('goes on where the unpushed branches could not be counted, and says so', async () => {
    const cap = capture();
    const exitCode = await runSpawnCli({
      ...baseInput(),
      judgeBranch: () => Promise.resolve(ok('they could not be counted')),
      stdout: cap.out,
      stderr: cap.err,
    });
    expect(exitCode).toBe(0);
    expect(cap.errText()).toBe('they could not be counted\n');
  });
});
