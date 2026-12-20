import { describe, expect, it } from 'vitest';

import { recommended } from '../configs/recommended.js';
import { foundationsBlocks, reportsOf } from '../configs/test-helpers/foundations-fixture.js';
import { lintFixture } from '../configs/test-helpers/lint-fixture.js';

/**
 * An element of the foundations is imported by its package and its name alone,
 * wherever the importing file is, so dividing a package changes no importer.
 */

const REFUSED = { line: 2, section: 'where-an-element-sits' };

/** Lints a text from its second line, so that a report's line is its own. */
function reports(code: string, config = recommended, file = 'src/a.ts') {
  const { messages } = lintFixture(config, `\n${code}`, file);
  return reportsOf('foundations-element-address', messages);
}

describe('foundations-element-address', () => {
  it.each([
    '@oaknational/foundations-parts/tree-arithmetic',
    '@oaknational/foundations-structures/number-order',
    '@oaknational/foundations/number-heap',
    '@oaknational/foundations-a2/b-3',
    '@oaknational/foundations/proofs/heap',
    '@oaknational/foundationsx/a/b',
    '@oaknational/other/a/b',
    './a.js',
  ])('passes %s', (specifier) => {
    expect(reports(`import { a } from '${specifier}';`)).toStrictEqual([]);
  });

  it.each([
    '@oaknational/foundations-parts/answers/tree-arithmetic',
    '@oaknational/foundations/heap/number-heap',
    '@oaknational/foundations-parts',
    '@oaknational/foundations',
    '@oaknational/foundations-parts/tree-arithmetic/index.js',
    '@oaknational/foundations-parts/Tree',
    '@oaknational/foundations-parts/',
    '@oaknational/foundations-structures/proofs/heap',
    '@oaknational/foundations/proofs/heap/run',
  ])('refuses %s', (specifier) => {
    expect(reports(`import { a } from '${specifier}';`)).toStrictEqual([REFUSED]);
  });

  it.each([
    "import type { A } from '@oaknational/foundations-parts/d/a';",
    "import '@oaknational/foundations-parts/d/a';",
    "export { a } from '@oaknational/foundations-parts/d/a';",
    "export * as a from '@oaknational/foundations-parts/d/a';",
    "type A = typeof import('@oaknational/foundations-parts/d/a');",
    "import a = require('@oaknational/foundations-parts/d/a');",
    "const a = require('@oaknational/foundations-parts/d/a');",
    "const a = import('@oaknational/foundations-parts/d/a');",
  ])('refuses the form %s', (code) => {
    expect(reports(code)).toStrictEqual([REFUSED]);
  });

  it('says how the specifier is mended', () => {
    const { messages } = lintFixture(
      recommended,
      "import { a } from '@oaknational/foundations-parts/d/a';",
      'src/a.ts',
    );
    expect(
      messages.filter(({ ruleId }) => ruleId === '@oaknational/foundations-element-address'),
    ).toStrictEqual([
      expect.objectContaining({
        message:
          'foundations-element-address: @oaknational/foundations-parts/d/a is not a package of the foundations and the name of one element. Import the element by its package and its name alone, as @oaknational/foundations-<layer>/<element>, whatever division it sits in. How: packages/foundations/README.md#where-an-element-sits',
      }),
    ]);
  });

  it('holds a file of the foundations too', () => {
    const code = "import { a } from '@oaknational/foundations-parts/d/a';";
    expect(reports(code, foundationsBlocks('steps'), 'b/index.ts')).toStrictEqual([REFUSED]);
  });
});
