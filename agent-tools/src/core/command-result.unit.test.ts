/** Proves that a defect in a command is told from a fault in what it checks, by the exit code. */

import { describe, expect, it } from 'vitest';

import { couldNotRun, resultOf, type CommandInput, type CommandResult } from './command-result.js';
import { treeOf } from './test-helpers/file-tree.js';

const input: CommandInput = { argv: ['--one'], cwd: '/repo', fileSystem: treeOf({}) };

const sayArguments = async ({ argv }: CommandInput): Promise<CommandResult> => ({
  exitCode: 1,
  output: argv,
  errors: [],
});
const fail = async (): Promise<CommandResult> => {
  throw new TypeError('a defect');
};
const failWithCause = async (): Promise<CommandResult> => {
  throw new TypeError('a defect', { cause: new RangeError('what lay underneath') });
};

describe('the result of a command', () => {
  it('is what the command gives for its input', async () => {
    expect(await resultOf(sayArguments, input)).toStrictEqual({
      exitCode: 1,
      output: ['--one'],
      errors: [],
    });
  });

  it('is 2 where the command throws, with what was thrown and where', async () => {
    const { exitCode, output, errors } = await resultOf(fail, input);

    expect({ exitCode, output }).toStrictEqual({ exitCode: 2, output: [] });
    expect(errors.join('\n')).toMatch(/^defect: TypeError: a defect\n\s+at /u);
  });

  it('gives what lay underneath, where the command throws with a cause', async () => {
    const { errors } = await resultOf(failWithCause, input);

    expect(errors.join('\n')).toContain('RangeError: what lay underneath');
  });
});

describe('a command that could not do its work', () => {
  it('says why, and what was reported underneath', () => {
    const cause = new Error('Command failed: git merge-base\nfatal: bad revision');

    expect(
      couldNotRun({ name: 'main-not-read', message: 'git does not say.', cause }),
    ).toStrictEqual({
      exitCode: 2,
      output: [],
      errors: [
        'main-not-read: git does not say.',
        'Underneath: Command failed: git merge-base\nfatal: bad revision',
      ],
    });
  });

  it('says only why, where nothing was reported', () => {
    expect(couldNotRun({ name: 'no-rule', message: 'There is none.' }).errors).toStrictEqual([
      'no-rule: There is none.',
    ]);
  });
});
