/**
 * Integration tests for the tracked gates' process edge, through a literal
 * runtime: git's answers are stubbed by the read asked for, the tool runs
 * answer with scripted exit statuses, and each test asserts the gate's own
 * exit status or the lines it writes (never which calls were made).
 */
import { describe, expect, it } from 'vitest';

import { runMarkdownlintTracked, runPrettierTracked } from './repo-check-gates.js';
import type { RepoCheckCommandResult, RepoCheckRuntime } from './repo-check-types.js';

const passed = (stdout: string): RepoCheckCommandResult => ({
  status: 0,
  signal: null,
  stdout,
  stderr: '',
});

/**
 * A runtime whose git reads answer from the listings (`gone` is the unstaged
 * deletions, `stage` the index modes) and whose tool runs exit with `statuses`
 * in turn, or through `host` when given.
 */
function runtimeOver(input: {
  readonly tracked: RepoCheckCommandResult;
  readonly gone?: string;
  readonly stage?: string;
  readonly statuses?: readonly number[];
  readonly host?: (args: readonly string[]) => number | Promise<number>;
}): RepoCheckRuntime {
  const statuses = [...(input.statuses ?? [])];
  return {
    runCaptured: (_command, args) => {
      if (args.includes('-s')) {
        return passed(input.stage ?? '');
      }
      return args[0] === 'diff-files' ? passed(input.gone ?? '') : input.tracked;
    },
    runInherited: async (_command, args) => input.host?.(args) ?? statuses.shift() ?? 0,
  };
}

/** A runtime tracking `a.md` and `bad.md`, with `bad.md` gone from the working tree and the deletion unstaged. */
const lostFileRuntime = (): RepoCheckRuntime =>
  runtimeOver({ tracked: passed('a.md\u0000bad.md\u0000'), gone: 'bad.md\u0000' });

/** A NUL-separated listing of `count` Markdown paths of about a hundred bytes each. */
function largeListing(count: number): string {
  return Array.from({ length: count }, (_, index) => `${numberedFile(index)}\u0000`).join('');
}

/** The path that {@link largeListing} gives its file number `index`. */
function numberedFile(index: number): string {
  return `docs/${String(index).padStart(90, '0')}.md`;
}

/**
 * A Windows host: a command line holds 32,767 UTF-16 units, Node quotes an
 * argument holding a space, and 1,024 units stand for the Node binary and the
 * pnpm entry ahead of the arguments. A run over the limit fails to launch.
 */
function windowsHost(args: readonly string[]): number {
  const units = args.reduce((sum, arg) => sum + arg.length + 1 + (/\s/u.test(arg) ? 2 : 0), 1024);
  return units > 32_767 ? 1 : 0;
}

/** Six thousand hundred-byte paths, which overflow a POSIX host's budget into three runs. */
const threeRuns = passed(largeListing(6000));

/** Let all the work that is ready go on, many times over: a gate that can end by then has ended. */
async function manyTurns(): Promise<void> {
  for (let turn = 0; turn < 50; turn += 1) {
    await Promise.resolve();
  }
}

/**
 * The answer of `gate` on a host where its three runs go at the same time. Run
 * `failing` exits 1 and the others 0. Once the last run has started, they all end
 * in the order of `ending`, each only when the gate has had the one before. A
 * first run that is still alone after its first turn exits 1, so a gate that
 * makes one run after another fails here by an answer, and never hangs.
 */
async function answerWhereRunsOverlap(
  failing: number | undefined,
  ending: readonly number[],
  gate: (host: RepoCheckRuntime) => Promise<number>,
): Promise<number> {
  const ends: ((status: number) => void)[] = [];
  let allStarted: (() => void) | undefined;
  const started = new Promise<void>((resolve) => {
    allStarted = resolve;
  });
  const endInOrder = async (): Promise<void> => {
    await started;
    for (const run of ending) {
      await manyTurns();
      ends[run]?.(run === failing ? 1 : 0);
    }
  };
  const host = runtimeOver({
    tracked: threeRuns,
    host: async () => {
      const ended = new Promise<number>((end) => {
        ends.push(end);
      });
      if (ends.length === ending.length) {
        allStarted?.();
      }
      await Promise.resolve();
      return ends.length < ending.length ? 1 : ended;
    },
  });
  const answer = gate(host);
  // A rejection of either fails the test. The answer is in the race so that a gate which ends
  // before all its runs have started does not leave the test waiting for them.
  await Promise.race([endInOrder(), answer]);
  return answer;
}

/** A host that fails every run started while another is still going. */
function hostWithRoomForOne(tracked: RepoCheckCommandResult): RepoCheckRuntime {
  let going = 0;
  return runtimeOver({
    tracked,
    host: async () => {
      going += 1;
      const status = going > 1 ? 1 : 0;
      await Promise.resolve();
      going -= 1;
      return status;
    },
  });
}

describe('the runs of a check, side by side', () => {
  it.each([
    { failing: 0, ending: [0, 1, 2] },
    { failing: 0, ending: [2, 1, 0] },
    { failing: 1, ending: [1, 0, 2] },
    { failing: 1, ending: [2, 0, 1] },
    { failing: 2, ending: [2, 1, 0] },
    { failing: 2, ending: [0, 1, 2] },
  ])(
    'fail the gate when run $failing fails and the runs end in the order $ending',
    async ({ failing, ending }) => {
      await expect(
        answerWhereRunsOverlap(failing, ending, (host) =>
          runMarkdownlintTracked('check', host, 'linux'),
        ),
      ).resolves.toBe(1);
      await expect(
        answerWhereRunsOverlap(failing, ending, (host) =>
          runPrettierTracked('check', host, 'linux'),
        ),
      ).resolves.toBe(1);
    },
  );

  it.each([
    { failing: 0, ending: [2, 1, 0], place: 'run 1 of 3', first: 0, last: 2646 },
    { failing: 1, ending: [2, 0, 1], place: 'run 2 of 3', first: 2647, last: 5293 },
    { failing: 2, ending: [2, 0, 1], place: 'run 3 of 3', first: 5294, last: 5999 },
  ])(
    'are named and counted by the gate: $place fails, and the runs end in the order $ending',
    async ({ failing, ending, place, first, last }) => {
      const written: string[] = [];
      const lines = {
        failure: (line: string) => written.push(`failure: ${line}`),
        summary: (line: string) => written.push(`summary: ${line}`),
      };
      await answerWhereRunsOverlap(failing, ending, (host) =>
        runPrettierTracked('check', host, 'linux', lines),
      );
      expect(written).toStrictEqual([
        `failure: repo-check prettier-tracked: ${place} failed, exit 1: ${numberedFile(first)} to ${numberedFile(last)}`,
        'summary: repo-check prettier-tracked: gave 6000 files to 3 runs',
      ]);
    },
  );

  // The three runs hold files 0 to 2646, 2647 to 5293 and 5294 to 5999.
  it.each([
    { where: 'at the start of the first run', index: 0 },
    { where: 'at the end of the first run', index: 2646 },
    { where: 'at the start of the middle run', index: 2647 },
    { where: 'inside the middle run', index: 4000 },
    { where: 'at the start of the last run', index: 5294 },
    { where: 'at the end of the last run', index: 5999 },
  ])('fail the gate when the only bad file is $where', async ({ index }) => {
    const bad = numberedFile(index);
    const host = runtimeOver({
      tracked: threeRuns,
      host: (args) => (args.includes(bad) ? 1 : 0),
    });
    await expect(runPrettierTracked('check', host, 'linux')).resolves.toBe(1);
    await expect(runMarkdownlintTracked('check', host, 'linux')).resolves.toBe(1);
  });

  it('pass the gate when every one of them passes, and all were going at once', async () => {
    await expect(
      answerWhereRunsOverlap(undefined, [2, 0, 1], (host) =>
        runMarkdownlintTracked('check', host, 'linux'),
      ),
    ).resolves.toBe(0);
    await expect(
      answerWhereRunsOverlap(undefined, [2, 0, 1], (host) =>
        runPrettierTracked('check', host, 'linux'),
      ),
    ).resolves.toBe(0);
  });

  it('fail the gate when the last of many fails, though it waited for its turn', async () => {
    const statuses = [...Array.from({ length: 11 }, () => 0), 1];
    // Thirty thousand hundred-byte paths make twelve runs.
    const many = runtimeOver({ tracked: passed(largeListing(30_000)), statuses });
    await expect(runPrettierTracked('check', many, 'linux')).resolves.toBe(1);
  });

  it.each([
    { how: 'was killed', status: 137 },
    { how: 'could not start', status: 127 },
  ])('fail the gate with the status of a run that $how', async ({ status }) => {
    const host = runtimeOver({ tracked: threeRuns, statuses: [0, status, 0] });
    await expect(runPrettierTracked('check', host, 'linux')).resolves.toBe(status);
  });

  it('fail the gate when a run throws, once the others have ended', async () => {
    let going = 0;
    let started = 0;
    const host = runtimeOver({
      tracked: threeRuns,
      host: async () => {
        started += 1;
        if (started === 1) {
          throw new Error('the tool broke');
        }
        going += 1;
        await manyTurns();
        going -= 1;
        return 0;
      },
    });
    await expect(runPrettierTracked('check', host, 'linux')).resolves.toBe(1);
    expect(going).toBe(0);
  });

  it('are one at a time in a repair, whose runs would write one cache file together', async () => {
    await expect(runPrettierTracked('write', hostWithRoomForOne(threeRuns), 'linux')).resolves.toBe(
      0,
    );
    await expect(
      runMarkdownlintTracked('fix', hostWithRoomForOne(threeRuns), 'linux'),
    ).resolves.toBe(0);
  });
});

describe('the tracked gates', () => {
  it('fail when git cannot list the tracked tree, whatever the tools would say', async () => {
    const broken = runtimeOver({
      tracked: { status: 128, signal: null, stdout: '', stderr: 'fatal: not a git repository' },
    });
    await expect(runPrettierTracked('check', broken)).resolves.toBe(1);
    await expect(runMarkdownlintTracked('check', broken)).resolves.toBe(1);
  });

  it('fail when git lists no tracked file, rather than pass having checked nothing', async () => {
    const empty = runtimeOver({ tracked: passed('') });
    await expect(runPrettierTracked('check', empty)).resolves.toBe(1);
  });

  it('fail when any chunk of a large tree fails, and pass when every chunk passes', async () => {
    // Six thousand hundred-byte paths overflow a POSIX host's budget into three runs.
    const listing = passed(largeListing(6000));
    await expect(
      runMarkdownlintTracked(
        'check',
        runtimeOver({ tracked: listing, statuses: [0, 1, 0] }),
        'linux',
      ),
    ).resolves.toBe(1);
    await expect(
      runMarkdownlintTracked(
        'check',
        runtimeOver({ tracked: listing, statuses: [0, 0, 0] }),
        'linux',
      ),
    ).resolves.toBe(0);
  });

  it('fit every run to the command line of a Windows host, so a large tree still passes there', async () => {
    const spaced = Array.from({ length: 3000 }, (_, index) => `docs/${index} a name.md\u0000`);
    const listing = passed(spaced.join(''));
    await expect(
      runPrettierTracked('check', runtimeOver({ tracked: listing, host: windowsHost }), 'win32'),
    ).resolves.toBe(0);
    await expect(
      runMarkdownlintTracked(
        'check',
        runtimeOver({ tracked: listing, host: windowsHost }),
        'win32',
      ),
    ).resolves.toBe(0);
  });

  it('refuse a check over a tracked file gone from the working tree with the change unstaged', async () => {
    // `git add bad.md; rm bad.md`: the index, and so a commit and CI, still carry bad.md.
    await expect(runPrettierTracked('check', lostFileRuntime())).resolves.toBe(1);
    await expect(runMarkdownlintTracked('check', lostFileRuntime())).resolves.toBe(1);
    await expect(runPrettierTracked('write', lostFileRuntime())).resolves.toBe(0);
    await expect(runMarkdownlintTracked('fix', lostFileRuntime())).resolves.toBe(0);
  });

  it('check on past a lost file the gate never reads: a symlink entry, or a non-Markdown file for markdownlint', async () => {
    const lostLink = runtimeOver({
      tracked: passed('a.md\u0000link.md\u0000'),
      gone: 'link.md\u0000',
      stage: '100644 aaaa 0\ta.md\u0000120000 bbbb 0\tlink.md\u0000',
    });
    await expect(runPrettierTracked('check', lostLink)).resolves.toBe(0);
    const lostCode = runtimeOver({ tracked: passed('a.md\u0000b.ts\u0000'), gone: 'b.ts\u0000' });
    await expect(runMarkdownlintTracked('check', lostCode)).resolves.toBe(0);
  });

  it('refuse a tracked Markdown path a glob reader would skip, rather than pass it unlinted', async () => {
    const globbed = runtimeOver({ tracked: passed('docs/a.md\u0000docs/[draft].md\u0000') });
    await expect(runMarkdownlintTracked('check', globbed)).resolves.toBe(1);
  });

  it('pass with nothing to run when the tree holds no file the gate reads', async () => {
    const noMarkdown = runtimeOver({ tracked: passed('src/a.ts\u0000') });
    await expect(runMarkdownlintTracked('check', noMarkdown)).resolves.toBe(0);
  });
});
