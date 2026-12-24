import { err, ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import type { ComponentRules } from './component-bindings.js';
import { reconcileComponentCopies } from './component-copies.js';

/**
 * The copies of shared rules that sub-agent definitions carry between marker lines: which
 * definitions must carry one, which text it must be, and what a definition becomes when its
 * copy is written again. Texts in, texts out.
 */

const ALPHA = '.agent/sub-agents/templates/alpha.md';
const BETA = '.agent/sub-agents/templates/beta.md';
const BINDINGS = 'agent-tools/src/validators/portability/component-bindings.ts';
const OPEN = '<!-- component: rules/care -->';
const CLOSE = '<!-- /component -->';
const COMPONENTS = new Map([['rules/care', 'Take care.\n\nAlways.\n']]);
const COPY = `${OPEN}\n\nTake care.\n\nAlways.\n\n${CLOSE}`;
const ONLY_ALPHA: ComponentRules = { 'rules/care': { carriedBy: 'only', definitions: ['alpha'] } };
const ALL_BUT_BETA: ComponentRules = {
  'rules/care': { carriedBy: 'all-but', definitions: ['beta'] },
};

describe('reconcileComponentCopies', () => {
  it('accepts a definition whose copy is its component, the text set off by an empty line each side', () => {
    const definitions = new Map([[ALPHA, `Before.\n\n${COPY}\n\nAfter.\n`]]);
    expect(reconcileComponentCopies(definitions, COMPONENTS, ONLY_ALPHA)).toStrictEqual(
      ok({ definitions, differing: [] }),
    );
  });

  it.each([
    ['a changed copy', `${OPEN}\n\nTake less care.\n\n${CLOSE}`],
    ['an empty pair', `${OPEN}\n${CLOSE}`],
    ['a copy with no empty lines round it', `${OPEN}\nTake care.\n\nAlways.\n${CLOSE}`],
  ])('names %s and gives the definition with only that copy rewritten', (_case, stale) => {
    const definitions = new Map([[ALPHA, `Before.\n\n${stale}\n\nAfter.\n`]]);
    expect(reconcileComponentCopies(definitions, COMPONENTS, ONLY_ALPHA)).toStrictEqual(
      ok({
        definitions: new Map([[ALPHA, `Before.\n\n${COPY}\n\nAfter.\n`]]),
        differing: [{ path: ALPHA, component: 'rules/care' }],
      }),
    );
  });

  it('rewrites each of two copies in one definition, taking a dollar sign in a component as written', () => {
    const second = '<!-- component: rules/cost -->';
    const definitions = new Map([
      [ALPHA, `One.\n${OPEN}\n${CLOSE}\nTwo.\n${second}\nold\n${CLOSE}\nThree.`],
    ]);
    const reconciled = reconcileComponentCopies(
      definitions,
      new Map([...COMPONENTS, ['rules/cost', "Spend $& and $1 and $' at most.\n"]]),
      { ...ONLY_ALPHA, 'rules/cost': { carriedBy: 'only', definitions: ['alpha'] } },
    );
    expect(reconciled).toStrictEqual(
      ok({
        definitions: new Map([
          [
            ALPHA,
            `One.\n${COPY}\nTwo.\n${second}\n\nSpend $& and $1 and $' at most.\n\n${CLOSE}\nThree.`,
          ],
        ]),
        differing: [
          { path: ALPHA, component: 'rules/care' },
          { path: ALPHA, component: 'rules/cost' },
        ],
      }),
    );
  });

  it('leaves a marker in a code fence, and one with other words on its line, as they were', () => {
    const definitions = new Map([
      [
        ALPHA,
        `\`\`\`\`markdown\n\`\`\`\n${OPEN}\nold\n${CLOSE}\n\`\`\`\`\n\nWrite ${OPEN} first.\n${CLOSE} ends it.\n`,
      ],
    ]);
    expect(reconcileComponentCopies(definitions, COMPONENTS, {})).toStrictEqual(
      ok({ definitions, differing: [] }),
    );
  });

  it('refuses a definition bound by an "all but these" rule without the copy, a new one included', () => {
    const definitions = new Map([
      [ALPHA, 'No copy.\n'],
      [BETA, 'Named, so not bound.\n'],
    ]);
    expect(reconcileComponentCopies(definitions, COMPONENTS, ALL_BUT_BETA)).toStrictEqual(
      err([
        `${ALPHA}: carries no copy of the component rules/care, which its rule binds it to; write the lines ${OPEN} and ${CLOSE} where the copy goes, then run \`pnpm portability:fix\`, or name alpha in the rule (${BINDINGS})`,
      ]),
    );
  });

  it('names the code fence left open where it hides the copy a rule asks for', () => {
    const definitions = new Map([[ALPHA, `~~~\nAn example.\n\n${COPY}\n`]]);
    expect(reconcileComponentCopies(definitions, COMPONENTS, ONLY_ALPHA)).toStrictEqual(
      err([
        `${ALPHA}: leaves a code fence open, so its marker lines for the component rules/care are read as code; close the fence`,
      ]),
    );
  });

  it('refuses a definition an "only these" rule names without the copy, and leaves the others unbound', () => {
    const definitions = new Map([
      [ALPHA, 'No copy.\n'],
      [BETA, 'Not named, so not bound.\n'],
    ]);
    expect(reconcileComponentCopies(definitions, COMPONENTS, ONLY_ALPHA)).toStrictEqual(
      err([
        `${ALPHA}: carries no copy of the component rules/care, which its rule binds it to; write the lines ${OPEN} and ${CLOSE} where the copy goes, then run \`pnpm portability:fix\`, or take alpha out of the rule (${BINDINGS})`,
      ]),
    );
  });

  it.each([
    ['all but these', ALL_BUT_BETA],
    ['only these', ONLY_ALPHA],
  ])('refuses a copy where an "%s" rule puts none', (_kind, rules) => {
    const definitions = new Map([
      [ALPHA, COPY],
      [BETA, COPY],
    ]);
    expect(reconcileComponentCopies(definitions, COMPONENTS, rules)).toStrictEqual(
      err([
        `${BETA}: carries a copy of the component rules/care, which its rule does not put there; take the copy and its two marker lines out, or change the rule (${BINDINGS})`,
      ]),
    );
  });

  it.each([
    { carriedBy: 'all-but', text: COPY },
    { carriedBy: 'only', text: 'No copy.\n' },
  ] as const)(
    'refuses a name in an "$carriedBy" rule that matches no definition',
    ({ carriedBy, text }) => {
      const rules: ComponentRules = { 'rules/care': { carriedBy, definitions: ['gone'] } };
      const definitions = new Map([[ALPHA, text]]);
      expect(reconcileComponentCopies(definitions, COMPONENTS, rules)).toStrictEqual(
        err([`${BINDINGS}: the rule for rules/care names gone, and no definition has that name`]),
      );
    },
  );

  it.each([
    ['is empty', '\n', 'it is empty'],
    ['holds a marker line', `Take care.\n${CLOSE}\n`, 'it holds a marker line'],
    ['shows a marker line in a code fence', `~~~\n${CLOSE}\n~~~\n`, 'it holds a marker line'],
    ['leaves a code fence open', '```text\nTake care.\n', 'it leaves a code fence open'],
  ])('refuses a component that %s: its copy could not be read back', (_case, text, why) => {
    const definitions = new Map([[ALPHA, `${OPEN}\n${CLOSE}\n`]]);
    expect(
      reconcileComponentCopies(definitions, new Map([['rules/care', text]]), ONLY_ALPHA),
    ).toStrictEqual(
      err([`.agent/sub-agents/components/rules/care.md: cannot be copied, because ${why}`]),
    );
  });
});
