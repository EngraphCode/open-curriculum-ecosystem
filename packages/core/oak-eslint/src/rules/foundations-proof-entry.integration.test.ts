import { describe, expect, it } from 'vitest';

import { recommended } from '../configs/recommended.js';
import { foundationsBlocks, reportsOf } from '../configs/test-helpers/foundations-fixture.js';
import { lintFixture } from '../configs/test-helpers/lint-fixture.js';

/**
 * The proof entry of a capability is imported by the instrument that proves
 * it, in `agent-tools/src/foundations-proof/`, and by no other file.
 */

const REFUSED = { line: 2, section: 'the-top-layer' };

const PROOF = "import { a } from '@oaknational/foundations/proofs/heap';";

/** Lints a text from its second line, so that a report's line is its own. */
function reports(code: string, file: string, config = recommended) {
  const { messages } = lintFixture(config, `\n${code}`, file);
  return reportsOf('foundations-proof-entry', messages);
}

describe('foundations-proof-entry', () => {
  it.each([
    'agent-tools/src/foundations-proof/cli.ts',
    'agent-tools/src/foundations-proof/programs/heap.ts',
    'agent-tools/src/foundations-proof/programs.unit.test.ts',
  ])('passes the proof entry in the instrument, %s', (file) => {
    expect(reports(PROOF, file)).toStrictEqual([]);
  });

  it.each([
    'src/a.ts',
    'agent-tools/src/a.ts',
    'agent-tools/src/foundations-proofs/a.ts',
    'agent-tools/src/validators/foundations-proof/a.ts',
    'packages/foundations/top/heap/proof/index.ts',
  ])('refuses the proof entry in %s', (file) => {
    expect(reports(PROOF, file)).toStrictEqual([REFUSED]);
  });

  it.each([
    "import type { A } from '@oaknational/foundations/proofs/heap';",
    "import '@oaknational/foundations/proofs/heap';",
    "export { a } from '@oaknational/foundations/proofs/heap';",
    "export * as a from '@oaknational/foundations/proofs/heap';",
    "type A = typeof import('@oaknational/foundations/proofs/heap');",
    "import a = require('@oaknational/foundations/proofs/heap');",
    "const a = require('@oaknational/foundations/proofs/heap');",
    "const a = import('@oaknational/foundations/proofs/heap');",
    "import { a } from '@oaknational/foundations/proofs/heap/run';",
    "import { a } from '@oaknational/foundations/proofs';",
  ])('refuses the form %s outside the instrument', (code) => {
    expect(reports(code, 'src/a.ts')).toStrictEqual([REFUSED]);
  });

  it.each([
    '@oaknational/foundations/number-heap',
    '@oaknational/foundations-structures/proofs',
    '@oaknational/foundationsx/proofs/heap',
    './proofs/heap.js',
  ])('leaves %s to the other rules', (specifier) => {
    expect(reports(`import { a } from '${specifier}';`, 'src/a.ts')).toStrictEqual([]);
  });

  it('says who may import it', () => {
    const { messages } = lintFixture(recommended, PROOF, 'src/a.ts');
    expect(
      messages.filter(({ ruleId }) => ruleId === '@oaknational/foundations-proof-entry'),
    ).toStrictEqual([
      expect.objectContaining({
        message:
          'foundations-proof-entry: @oaknational/foundations/proofs/heap is the proof entry of a capability, and only the instrument in agent-tools/src/foundations-proof/ imports it. Import the capability by its public face, @oaknational/foundations/<face>; its proof is run by the instrument. How: packages/foundations/README.md#the-top-layer',
      }),
    ]);
  });

  it('holds a file of the foundations too', () => {
    expect(reports(PROOF, 'b/index.ts', foundationsBlocks('steps'))).toStrictEqual([REFUSED]);
  });
});
