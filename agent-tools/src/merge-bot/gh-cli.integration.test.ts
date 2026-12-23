import { err, ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import {
  BODY_FILE,
  mintOf,
  NO_MINT,
  PRIVATE_DIR,
  runGh,
  TOKEN,
} from './test-helpers/gh-cli-double.js';
import { EXPIRES_AT } from './test-helpers/push-cli-double.js';

/**
 * `merge-bot gh` at the front door: which gh commands it runs, as whom, in
 * which repository, and what it says when it runs none. gh and the mint are
 * stand-ins; a clone of `acme/widgets` runs the command, so that repository
 * has the merge door and any other has none.
 */

const SHA = '0123456789abcdef0123456789abcdef01234567';
const ELSEWHERE = ['--repo', 'acme/other', '--'] as const;
const TEXTS = ['--title', 'T', '--body-file', BODY_FILE] as const;
const CREATE = ['create', '--base', 'main', '--head', 'b', '--title', 'T'] as const;

describe('merge-bot gh, a command on the list', () => {
  it('runs gh once with the minted token, in the repository of the clone', async () => {
    const run = await runGh(['--', 'pr', 'view', '7', '--json', 'number,title']);

    expect(run.exit).toBe(0);
    expect(run.mints).toMatchObject([
      { owner: 'acme', repoName: 'widgets', scope: 'pull-request-read' },
    ]);
    expect(run.calls).toHaveLength(1);
    expect(run.calls[0]?.args).toEqual([
      'pr',
      'view',
      '7',
      '--repo=github.com/acme/widgets',
      '--json=number,title',
    ]);
    expect(run.calls[0]?.env['GH_TOKEN']).toBe(TOKEN);
  });

  it('mints for the repository it tells gh, when one is named', async () => {
    const run = await runGh([...ELSEWHERE, 'pr', 'ready', '7']);

    expect(run.mints).toMatchObject([{ owner: 'acme', repoName: 'other' }]);
    expect(run.calls[0]?.args).toContain('--repo=github.com/acme/other');
  });

  it.each([
    [['pr', 'edit', '7', '--title', 'T'], 'pull-request-conversation'],
    [['pr', 'comment', '7', '--body-file', BODY_FILE], 'pull-request-conversation'],
    [['pr', 'ready', '7'], 'pull-request-conversation'],
    [['pr', ...CREATE, '--body-file', BODY_FILE], 'pull-request-merge'],
    [['pr', 'merge', '7', '--merge', '--match-head-commit', SHA], 'pull-request-merge'],
  ])('mints for %j the scope %s', async (args, scope) => {
    const run = await runGh([...ELSEWHERE, ...args]);

    expect(run.exit).toBe(0);
    expect(run.mints.map((mint) => mint.scope)).toEqual([scope]);
    expect(run.calls).toHaveLength(1);
  });

  it('hands gh a value that looks like an option as a value', async () => {
    const run = await runGh(['--', 'pr', 'edit', '7', '--title=--web']);

    expect(run.calls[0]?.args.at(-1)).toBe('--title=--web');
  });

  it("passes gh's two streams and its exit code through", async () => {
    const run = await runGh(['--', 'pr', 'view', '7'], {
      gh: (_args, _env, output) => {
        output.stdout('found\n');
        output.stderr('a warning\n');
        return Promise.resolve(ok({ exitCode: 8, signal: null }));
      },
    });

    expect(run).toMatchObject({ exit: 8, out: 'found\n', err: 'a warning\n' });
  });
});

describe('merge-bot gh and the credential', () => {
  it.each(['', '   ', 'short', `${TOKEN}\n`])(
    'does not start gh with the token %j, which is not one',
    async (token) => {
      const run = await runGh(['--', 'pr', 'view', '7'], {
        mint: mintOf(token),
      });

      expect(run.exit).toBe(1);
      expect(run.calls).toEqual([]);
      expect(run.err).toContain('gh was not run');
    },
  );

  it('does not start gh when the mint fails, and says why', async () => {
    const run = await runGh(['--', 'pr', 'view', '7'], {
      mint: () => Promise.resolve(err(new Error('the mint is unavailable'))),
    });

    expect(run.exit).toBe(1);
    expect(run.calls).toEqual([]);
    expect(run.err).toContain('the mint is unavailable');
  });

  it('gives gh no other credential, host, debug switch, pager or editor of the caller', async () => {
    const run = await runGh(['--', 'pr', 'view', '7'], {
      baseEnv: {
        PATH: '/usr/bin',
        https_proxy: 'http://proxy.test',
        GH_TOKEN: 'stale',
        GITHUB_TOKEN: 'another',
        GH_ENTERPRISE_TOKEN: 'another',
        GH_HOST: 'elsewhere.test',
        GH_REPO: 'acme/elsewhere',
        GH_DEBUG: 'api',
        DEBUG: '1',
        PAGER: 'less',
        EDITOR: 'vi',
        GH_CONFIG_DIR: '/etc/gh',
      },
    });

    const env = run.calls[0]?.env ?? {};
    expect(env).toMatchObject({
      PATH: '/usr/bin',
      https_proxy: 'http://proxy.test',
      GH_TOKEN: TOKEN,
      GH_CONFIG_DIR: PRIVATE_DIR,
    });
    for (const name of [
      'GITHUB_TOKEN',
      'GH_ENTERPRISE_TOKEN',
      'GH_HOST',
      'GH_REPO',
      'GH_DEBUG',
      'DEBUG',
      'PAGER',
      'EDITOR',
    ]) {
      expect(env).not.toHaveProperty(name);
    }
  });

  it('never puts the token on the command line, and removes its private directory', async () => {
    const run = await runGh(['--', 'pr', 'view', '7']);

    expect(run.calls[0]?.args.join(' ')).not.toContain(TOKEN);
    expect(run.removed).toEqual([PRIVATE_DIR]);
  });

  it('blanks the token should gh ever print it', async () => {
    const run = await runGh(['--', 'pr', 'view', '7'], {
      gh: (_args, _env, output) => {
        output.stdout(`out ${TOKEN}\n`);
        output.stderr(`err ${TOKEN}\n`);
        return Promise.resolve(ok({ exitCode: 0, signal: null }));
      },
    });

    expect(run.out).toMatch(/^out \S+\n$/u);
    expect(`${run.out}${run.err}`).not.toContain(TOKEN);
  });

  it('reports a gh that could not be run, and removes its private directory', async () => {
    const run = await runGh(['--', 'pr', 'view', '7'], {
      gh: () => Promise.resolve(err(new Error('spawn gh ENOENT'))),
    });

    expect(run.exit).toBe(1);
    expect(run.err).toContain('ENOENT');
    expect(run.removed).toEqual([PRIVATE_DIR]);
  });

  it('names the signal that ended gh', async () => {
    const run = await runGh(['--', 'pr', 'view', '7'], {
      gh: () => Promise.resolve(ok({ exitCode: 128, signal: 'SIGTERM' })),
    });

    expect(run.exit).toBe(128);
    expect(run.err).toContain('SIGTERM');
  });
});

describe('merge-bot gh, a command that is not on the list', () => {
  it.each([
    [['auth', 'token']],
    [['config', 'get', 'oauth_token']],
    [['alias', 'set', 'x', '!sh']],
    [['extension', 'install', 'x/y']],
    [['api', 'repos/acme/other/pulls/7/merge', '-X', 'PUT']],
    [['api', 'graphql', '-f', 'query=mutation{x}']],
    [['pr', 'close', '7']],
    [['pr', 'constructor', '7']],
    [[]],
  ])('refuses %j, mints nothing and lists what it runs', async (args) => {
    const run = await runGh([...ELSEWHERE, ...args], { mint: NO_MINT });

    expect(run.exit).toBe(2);
    expect(run.err).toContain('pr edit');
  });

  it.each([
    ['the filter that can read the environment', ['view', '7', '--jq', 'env.GH_TOKEN']],
    ['its short name', ['view', '7', '-q', 'env.GH_TOKEN']],
    ['a filter joined to its name', ['view', '7', '--jq=env.GH_TOKEN']],
    ['a browser', ['view', '7', '--web']],
    ['an editor', ['comment', '7', '--editor']],
    ['an address', ['view', 'https://github.com/acme/third/pull/7']],
    ['a branch', ['view', 'some-branch']],
    ['no number', ['view', '--json', 'number']],
    ['a second number', ['view', '7', '8']],
    ['a field list that is not one', ['view', '7', '--json', 'number --jq']],
    ['an option with no value', ['edit', '7', '--title']],
    ['a value for a switch', ['view', '7', '--comments=x']],
    ['a body from standard input', ['comment', '7', '--body-file', '-']],
    ['a create that would push', ['create', '--base', 'main', ...TEXTS]],
    ['a create with an empty head', ['create', '--base', 'main', '--head=', ...TEXTS]],
    ['a create with an empty base', ['create', '--base', '', '--head', 'b', ...TEXTS]],
    ['a create with no base', ['create', '--head', 'b', ...TEXTS]],
    ['a create with no body', CREATE],
    ['an edit of nothing', ['edit', '7']],
    ['an empty title', ['edit', '7', '--title=']],
    ['a blank title', ['edit', '7', '--title', ' \n']],
    ['a quoted reviewer', ['edit', '7', '--add-reviewer', '"@copilot"']],
    ['a merge past the rules', ['merge', '7', '--admin', '--merge', '--match-head-commit', SHA]],
    ['a merge bound to no head', ['merge', '7', '--merge']],
    ['a merge bound to part of a head', ['merge', '7', '--merge', '--match-head-commit', 'abc123']],
    ['a merge of no stated method', ['merge', '7', '--match-head-commit', SHA]],
    ['a squash', ['merge', '7', '--squash', '--match-head-commit', SHA]],
    ['a branch delete', ['merge', '7', '--merge', '--match-head-commit', SHA, '--delete-branch']],
  ])('refuses %s', async (_name, args) => {
    const run = await runGh([...ELSEWHERE, 'pr', ...args], { mint: NO_MINT });

    expect(run.exit).toBe(2);
  });

  it.each([
    ['--title', '--body-file', BODY_FILE],
    ['--add-label', '--remove-label', 'x'],
  ])('takes the word after %s for a forgotten value when it is %s', async (flag, ...words) => {
    const run = await runGh([...ELSEWHERE, 'pr', 'edit', '7', flag, ...words], {
      mint: NO_MINT,
    });

    expect(run.exit).toBe(2);
    expect(run.err).toContain(`${flag}=`);
  });

  it.each([
    ['--add-label', 'several labels go in one value'],
    ['--add-reviewer', 'several logins go in one value'],
  ])('says of %s given twice that %s', async (flag, hint) => {
    const twice = [flag, 'a', flag, 'b'];
    const run = await runGh([...ELSEWHERE, 'pr', 'edit', '7', ...twice], { mint: NO_MINT });

    expect(run.exit).toBe(2);
    expect(run.err).toContain(hint);
  });

  it('says of a title given twice that it is given twice, and no more', async () => {
    const twice = ['--title', 'a', '--title', 'b'];
    const run = await runGh([...ELSEWHERE, 'pr', 'edit', '7', ...twice], { mint: NO_MINT });

    expect(run.exit).toBe(2);
    expect(run.err).toContain('--title is given more than once\n');
  });

  it.each([
    [['--', 'pr', 'view', '7', '--repo', 'acme/third']],
    [['--', 'pr', 'view', '7', '--repo=acme/third']],
    [['--', 'pr', 'view', '7', '-Racme/third']],
    [['--', '--repo', 'acme/third', 'pr', 'view', '7']],
    [['--repo=acme/third', '--', 'pr', 'view', '7']],
  ])('says where the repository goes in %j', async (args) => {
    const run = await runGh(args, { mint: NO_MINT });

    expect(run.exit).toBe(2);
    expect(run.err).toContain('gh --repo <owner>/<name> --');
  });

  it.each([
    ['that ends in .git', ['--repo', 'acme/other.git', '--', 'pr', 'view', '7']],
    ['given twice', ['--repo', 'a/b', '--repo', 'c/d', '--', 'pr', 'view', '7']],
    ['with no value', ['--repo']],
    ['that is empty', ['--repo', '', '--', 'pr', 'view', '7']],
    ['that is no repository', ['--repo', 'acme', '--', 'pr', 'view', '7']],
  ])('refuses a --repo %s', async (_name, args) => {
    const run = await runGh(args, { mint: NO_MINT });

    expect(run.exit).toBe(2);
  });
});

describe('merge-bot gh in the repository that has the merge door', () => {
  it.each([
    ['merge-bot merge', ['merge', '7', '--merge', '--match-head-commit', SHA]],
    ['merge-bot pull-request open', [...CREATE, '--body-file', BODY_FILE]],
    ['merge-bot pull-request comment', ['comment', '7', '--body-file', BODY_FILE]],
    ['merge-bot pull-request ready', ['ready', '7']],
    ['merge-bot pull-request request-review', ['edit', '7', '--add-reviewer', 'a,@Copilot']],
  ])('refuses and names %s', async (command, args) => {
    for (const repo of [[], ['--repo', 'Acme/Widgets']]) {
      const run = await runGh([...repo, '--', 'pr', ...args], { mint: NO_MINT });

      expect(run.exit).toBe(3);
      expect(run.err).toContain(command);
    }
  });

  it.each([
    ['merge-bot merge', ['merge', '7', '--merge', '--match-head-commit', SHA]],
    ['merge-bot pull-request ready', ['ready', '7']],
    ['merge-bot pull-request request-review', ['edit', '7', '--add-reviewer', '@copilot']],
  ])('knows it by an earlier name, and names %s before gh starts', async (command, args) => {
    const run = await runGh(['--repo', 'former/widgets', '--', 'pr', ...args], {
      mint: mintOf(TOKEN, 'Acme/widgets'),
    });

    expect(run.exit).toBe(3);
    expect(run.err).toContain(command);
    expect(run.err).toContain('former/widgets is this clone');
    expect(run.calls).toEqual([]);
  });

  it('does not start gh when GitHub does not name the repository of the token', async () => {
    const run = await runGh([...ELSEWHERE, 'pr', 'ready', '7'], {
      mint: () => Promise.resolve(ok({ token: TOKEN, expiresAt: EXPIRES_AT, installationId: 5 })),
    });

    expect(run.exit).toBe(1);
    expect(run.calls).toEqual([]);
    expect(run.err).toContain('gh was not run');
  });

  it('edits there, where no other command does', async () => {
    const run = await runGh(['--', 'pr', 'edit', '7', '--body-file', BODY_FILE]);

    expect(run.exit).toBe(0);
    expect(run.calls).toHaveLength(1);
  });
});

describe('merge-bot gh and the body file', () => {
  it.each([
    ['an empty body', '\n'],
    ['a body that would read as a local review', '**Local review (agent comment)**\nx'],
  ])('refuses %s before the mint', async (_name, body) => {
    const run = await runGh([...ELSEWHERE, 'pr', 'comment', '7', '--body-file', BODY_FILE], {
      body: () => body,
      mint: NO_MINT,
    });

    expect(run.exit).toBe(3);
  });

  it('says that a local review elsewhere is posted from a clone of that repository', async () => {
    const run = await runGh([...ELSEWHERE, 'pr', 'comment', '7', '--body-file', BODY_FILE], {
      body: () => '**Local review (agent comment)**\nx',
      mint: NO_MINT,
    });

    expect(run.err).toContain('from a clone of acme/other');
  });

  it('sends the text it checked, though the file changes during the mint', async () => {
    let text = 'checked\n';
    const run = await runGh([...ELSEWHERE, 'pr', 'comment', '7', '--body-file', BODY_FILE], {
      body: () => text,
      mint: (config) => {
        text = 'changed\n';
        return mintOf(TOKEN)(config);
      },
    });

    expect(run.exit).toBe(0);
    expect(run.calls.map((call) => call.body)).toEqual(['checked\n']);
    expect(run.calls[0]?.args.join(' ')).not.toContain(BODY_FILE);
    expect(run.modes).toEqual([0o600]);
    expect(run.removed).toEqual([PRIVATE_DIR]);
  });

  it('does not start gh when its copy of the body cannot be written', async () => {
    const run = await runGh([...ELSEWHERE, 'pr', 'comment', '7', '--body-file', BODY_FILE], {
      writeError: new Error('ENOSPC: the disk is full'),
    });

    expect(run.exit).toBe(1);
    expect(run.calls).toEqual([]);
    expect(run.err).toContain('ENOSPC');
    expect(run.removed).toEqual([PRIVATE_DIR]);
  });

  it('fails before the mint on a body file it cannot read', async () => {
    const run = await runGh([...ELSEWHERE, 'pr', 'comment', '7', '--body-file', '/none.md'], {
      mint: NO_MINT,
    });

    expect(run.exit).toBe(1);
    expect(run.err).toContain('/none.md');
  });
});

describe('merge-bot gh --help', () => {
  it('prints every command it runs with its scope, and mints nothing', async () => {
    const run = await runGh(['--help'], { mint: NO_MINT });

    expect(run.exit).toBe(0);
    expect(run.err).toBe('');
    for (const command of ['view', 'create', 'edit', 'comment', 'ready', 'merge']) {
      expect(run.out).toMatch(new RegExp(`pr ${command}.*pull-request-`, 'u'));
    }
  });
});
