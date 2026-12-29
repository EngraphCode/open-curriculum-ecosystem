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

/** Run the command over files that keep what is written into them, and give them back as they are then. */
async function run(...argv: readonly string[]) {
  const held: Record<string, string> = { ...files };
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
        held[withSlashes(file)] = text;
      },
    },
  });
  const changed = typeSafeEntries(held).filter(([file, text]) => files[file] !== text);
  return { exitCode, output, errors, held, changed: changed.map(([file]) => file) };
}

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

  it.each([
    ['an address that is refused', ['--address', 'http://words.example.net/']],
    ['an old address with no new one', ['--address-was', ADDRESS]],
  ])('writes nothing for %s, and ends with 2', async (_what, argv) => {
    expect(await run(...argv)).toMatchObject({ exitCode: 2, output: [], changed: [] });
  });
});
