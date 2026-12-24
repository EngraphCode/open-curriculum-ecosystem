import { generateKeyPairSync } from 'node:crypto';

import { typeSafeKeys } from '@oaknational/type-helpers';
import { describe, expect, it } from 'vitest';

import { runMergeBotCli } from './cli.js';
import { VALUE_FLAGS } from './pull-request-request.js';

/**
 * What the `merge-bot` front door prints to a caller who asks for help or
 * types a wrong action, over injected seams. Git and GitHub both fail when
 * reached, so help that did any work would show as a failure.
 */

const { privateKey } = generateKeyPairSync('rsa', {
  modulusLength: 2048,
  publicKeyEncoding: { type: 'spki', format: 'pem' },
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
});

async function run(...args: readonly string[]): Promise<{
  readonly exit: number;
  readonly out: string;
  readonly err: string;
}> {
  let out = '';
  let err = '';
  const exit = await runMergeBotCli({
    args,
    env: {},
    repoRoot: '/repo',
    readConfigFileImpl: () => {
      throw new Error('the bot configuration must not be read for help');
    },
    stdout: { write: (chunk: string) => ((out += chunk), true) },
    stderr: { write: (chunk: string) => ((err += chunk), true) },
    runGitImpl: () => {
      throw new Error('git must not run for help');
    },
    fetchImpl: () => Promise.reject(new Error('GitHub must not be reached for help')),
    readFileImpl: () => Promise.resolve(privateKey),
  });
  return { exit, out, err };
}

/** The lines of a printed text whose first word is the name. */
function linesNaming(name: string, text: string): readonly string[] {
  return text.split('\n').filter((line) => line.trim().split(' ')[0] === name);
}

describe('merge-bot --help', () => {
  it('prints at most 40 lines, on stdout alone', async () => {
    const help = await run('--help');

    expect(help.exit).toBe(0);
    expect(help.err).toBe('');
    expect(help.out.trimEnd().split('\n').length).toBeLessThanOrEqual(40);
  });

  it.each(['push', 'pull-request', 'merge', 'gh', 'retire', 'mint-token'])(
    'lists %s once, and that action answers its own, fuller help',
    async (action) => {
      const general = await run('--help');
      const own = await run(action, '--help');

      expect(linesNaming(action, general.out)).toHaveLength(1);
      expect(own.exit).toBe(0);
      expect(own.out).toContain(`merge-bot ${action} `);
      // Every action takes --json, which only the full helps say.
      expect(own.out).toContain('--json');
    },
  );

  it('shows the pull request number that merge needs', async () => {
    const general = await run('--help');

    expect(linesNaming('merge', general.out)[0]).toContain('--pr');
  });

  it.each(typeSafeKeys(VALUE_FLAGS))(
    'lists the pull-request verb %s once, with every flag it needs',
    async (verb) => {
      const general = await run('--help');
      const listed = linesNaming(verb, general.out);

      expect(listed).toHaveLength(1);
      for (const flag of VALUE_FLAGS[verb]) {
        expect(listed[0]).toContain(flag);
      }
    },
  );
});

describe('merge-bot, called wrongly', () => {
  it('answers an unknown action with the list and then its error, last, on stderr', async () => {
    const help = await run('--help');
    const wrong = await run('do-magic');

    expect(wrong.exit).toBe(2);
    expect(wrong.out).toBe('');
    expect(wrong.err).toContain(help.out);
    expect(wrong.err.trimEnd().split('\n').at(-1)).toContain('do-magic');
  });

  it('answers no action at all with the list on stderr', async () => {
    const help = await run('--help');
    const wrong = await run();

    expect(wrong.exit).toBe(2);
    expect(wrong.out).toBe('');
    expect(wrong.err).toBe(help.out);
  });
});

describe('merge-bot mint-token, asked for help', () => {
  // Everything a mint needs, so that only the ask for help stops one.
  const mintFlags = [
    '--scope',
    'pull-request-work',
    '--app-id',
    '1',
    '--private-key-path',
    '/k.pem',
    '--repo',
    'o/r',
  ];

  it.each([
    ['-h first', ['-h', ...mintFlags]],
    ['--help last', [...mintFlags, '--help']],
  ])('answers %s with the usage, and mints nothing', async (_name, args) => {
    const help = await run('mint-token', ...args);

    expect(help.exit).toBe(0);
    expect(help.out).toContain('merge-bot mint-token ');
    expect(help.err).toBe('');
  });
});
