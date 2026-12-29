/** Proves what the command that changes the address writes, over a tree in memory. */

import { typeSafeEntries } from '@oaknational/type-helpers';
import { describe, expect, it } from 'vitest';

import { runPlansCommand } from './command.js';
import { gitOver } from './test-helpers/git.js';
import { ONTOLOGY, ontologyTree } from './test-helpers/ontology-tree.js';
import { treeOf, withSlashes } from './test-helpers/tree.js';
import { ADDRESS } from './vocabulary.js';

type Tree = Readonly<Record<string, string>>;

const NEW = 'https://words.example.net/';
const VERSION = `/repo/${ONTOLOGY}/version.ttl`;
const MINT = {
  now: Date.parse('2026-01-02T09:00:00Z'),
  digits: (count: number): string => '0'.repeat(count),
};

const files: Tree = {
  ...ontologyTree,
  '/repo/agent-tools/src/a.ts': `const A = '${ADDRESS}a';`,
  '/repo/agent-tools/src/not-in-git.ts': `const B = '${ADDRESS}b';`,
  '/repo/docs/a.md': `<${ADDRESS}a>`,
};

/** The disk where it is not as git has it: files that are gone from it, and whether it takes no text. */
interface Disk {
  readonly gone?: readonly string[];
  readonly isClosed?: boolean;
}

/** Run the command over files that keep what is written into them, and give them back as they are then. */
async function runOn({ gone = [], isClosed = false }: Disk, argv: readonly string[]) {
  const held: Record<string, string> = Object.fromEntries(
    typeSafeEntries(files).filter(([file]) => !gone.includes(file)),
  );
  const { exitCode, output, errors } = await runPlansCommand({
    argv,
    cwd: '/repo',
    mint: MINT,
    runGit: gitOver({
      tops: ['/repo/'],
      files,
      untracked: ['/repo/agent-tools/src/not-in-git.ts'],
    }),
    fileSystem: {
      ...treeOf(held),
      writeFile: async (file, text) => {
        if (isClosed) {
          throw Object.assign(new Error('permission denied'), { code: 'EACCES' });
        }
        held[withSlashes(file)] = text;
      },
    },
  });
  const changed = typeSafeEntries(held).filter(([file, text]) => files[file] !== text);
  return { exitCode, output, errors, held, changed: changed.map(([file]) => file) };
}

const run = async (...argv: readonly string[]) => runOn({}, argv);

describe('the command that changes the address', () => {
  it('changes it in the ontology and in the program, and nowhere else', async () => {
    const { exitCode, held, output } = await run('--address', NEW);

    expect(exitCode).toBe(0);
    expect(output).toContain('- agent-tools/src/a.ts');
    expect(held['/repo/agent-tools/src/a.ts']).toBe(`const A = '${NEW}a';`);
    expect(held['/repo/agent-tools/src/not-in-git.ts']).toContain(ADDRESS);
    expect(held['/repo/docs/a.md']).toContain(ADDRESS);
    expect(
      typeSafeEntries(held).filter(
        ([file, text]) => file.startsWith(`/repo/${ONTOLOGY}`) && text.includes(ADDRESS),
      ),
    ).toStrictEqual([]);
  });

  it('writes the version of the ontology under the new address', async () => {
    const { held } = await run('--address', NEW);

    expect(held[VERSION]).toContain(`owl:versionIRI <${NEW}planning/version/`);
  });

  it('says how to go on where a file cannot be written, and ends with 2', async () => {
    const { exitCode, errors } = await runOn({ isClosed: true }, ['--address', NEW]);

    expect(exitCode).toBe(2);
    expect(errors.join()).toContain(`--address-was ${ADDRESS}`);
  });

  it('says what to do where a file that git tracks is gone, and writes nothing', async () => {
    const gone = ['/repo/agent-tools/src/a.ts'];
    const { exitCode, errors, output } = await runOn({ gone }, ['--address', NEW]);

    expect({ exitCode, output }).toStrictEqual({ exitCode: 2, output: [] });
    expect(errors.join()).toContain('Put it back, or stage its deletion, and run again.');
  });

  it.each([
    ['an address that is refused', ['--address', 'http://words.example.net/']],
    ['an old address with no new one', ['--address-was', ADDRESS]],
  ])('writes nothing for %s, and ends with 2', async (_what, argv) => {
    expect(await run(...argv)).toMatchObject({ exitCode: 2, output: [], changed: [] });
  });
});
