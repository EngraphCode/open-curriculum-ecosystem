import { describe, expect, it } from 'vitest';

import { ruleIdIssues } from './rule-ids.js';

const HEAD = '---\nclassification: core\ndescription: Alpha does a.\n---\n\n# Alpha\n\n';

/** A rule file whose first item is on line 8. */
function alpha(...lines: readonly string[]): { path: string; text: string } {
  return { path: '.agent/rules/alpha.md', text: `${HEAD}${lines.join('\n')}\n` };
}

const FORM =
  '- [abc-001] `1a2b3c` and then its text, with the next free number and six random hex characters (`openssl rand -hex 3`)';
const NO_IDS = `this rule does not begin with its two ids; write it as ${FORM}`;

describe('ruleIdIssues', () => {
  it('accepts rules that begin with their ids, one that moved and so has two labels included', () => {
    expect(
      ruleIdIssues([
        alpha('- [one-001] `3fa0ac` Do this.', '- [one-002] [two-001] `00beef` Do that.'),
        { path: '.agent/rules/beta.md', text: `${HEAD}- [two-002] \`123456\` Do more.\n` },
      ]),
    ).toStrictEqual([]);
  });

  it('reads as rules only the items at the top level of the text', () => {
    expect(
      ruleIdIssues([
        {
          path: '.agent/rules/alpha.md',
          text: [
            '---',
            'globs:',
            '- "**/*.test.*"',
            '---',
            '',
            '- [one-001] `3fa0ac` Do this, as rule `00beef` [one-002] says:',
            '  - a part of it',
            '  1. a step of it',
            '',
            '```text',
            '- an example',
            '```',
            '',
            '**Not a list,** and -1 is a number.',
            '',
          ].join('\n'),
        },
      ]),
    ).toStrictEqual([]);
  });

  it.each([
    ['no id', '- Do this.'],
    ['a label and no hex id', '- [one-001] Do this.'],
    ['a hex id and no label', '- `3fa0ac` Do this.'],
    ['the hex id before the label', '- `3fa0ac` [one-001] Do this.'],
    ['a hex id that is too short', '- [one-001] `3fa0a` Do this.'],
    ['an id that is not hex', '- [one-001] `3fa0ag` Do this.'],
    ['another mark for the item', '* Do this.'],
    ['a space before its mark and no ids', ' - Do this.'],
  ])('refuses a rule with %s, naming its line', (_fault, line) => {
    expect(ruleIdIssues([alpha('- [one-009] `999999` Do that.', line)])).toStrictEqual([
      `.agent/rules/alpha.md:9: ${NO_IDS}`,
    ]);
  });

  it.each(['1. Do this.', '2) [one-001] `3fa0ac` Do this.', ' 1. Do this.'])(
    'refuses the numbered rule "%s"',
    (line) => {
      expect(ruleIdIssues([alpha(line)])).toStrictEqual([
        '.agent/rules/alpha.md:8: this rule has a number, which changes when rules move; begin it with "- " and its two ids',
      ]);
    },
  );

  it('reads a rule that comes after a closed code fence', () => {
    expect(
      ruleIdIssues([
        alpha('- [one-001] `3fa0ac` Do this:', '', '```text', '```', '', '- Do that.'),
      ]),
    ).toStrictEqual([`.agent/rules/alpha.md:13: ${NO_IDS}`]);
  });

  it('refuses a rule file with no item, since its rules have no ids', () => {
    expect(
      ruleIdIssues([alpha('Always do this.'), alpha('- [one-001] `3fa0ac` Do that.')]),
    ).toStrictEqual([
      `.agent/rules/alpha.md: this file has no item, so its rules have no ids; write each rule as ${FORM}`,
    ]);
  });

  it('refuses the second label of a rule that moved, where another rule has it', () => {
    expect(
      ruleIdIssues([
        alpha('- [one-001] [two-001] `3fa0ac` Do this.', '- [two-001] `00beef` Do that.'),
      ]),
    ).toStrictEqual([
      '.agent/rules/alpha.md:9: [two-001] is used at .agent/rules/alpha.md:8 already; give the newer rule one that no rule has, or take one line out if both are the same rule',
    ]);
  });

  it('refuses a hex id and a label that stand in two files, naming both places', () => {
    const beta = {
      path: '.agent/rules/beta.md',
      text: `${HEAD}- [two-001] \`3fa0ac\` Do that.\n- [one-001] \`00beef\` Do more.\n`,
    };
    expect(ruleIdIssues([alpha('- [one-001] `3fa0ac` Do this.'), beta])).toStrictEqual([
      '.agent/rules/beta.md:8: `3fa0ac` is used at .agent/rules/alpha.md:8 already; give the newer rule one that no rule has, or take one line out if both are the same rule',
      '.agent/rules/beta.md:9: [one-001] is used at .agent/rules/alpha.md:8 already; give the newer rule one that no rule has, or take one line out if both are the same rule',
    ]);
  });
});
