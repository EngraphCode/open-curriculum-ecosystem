import { describe, expect, it } from 'vitest';

import {
  renderAgentsRuleAdapter,
  renderClaudeRules,
  renderRuleProjections,
  renderRulesIndex,
  RULES_INDEX_HEADING,
} from './render-rule-projections.js';
import type { RuleDeclaration } from './rule-declaration.js';

const core: RuleDeclaration = {
  name: 'compute-dont-hope',
  classification: 'core',
  description: 'Never keep a list by hand.',
};
const scoped: RuleDeclaration = {
  name: 'no-type-shortcuts',
  classification: 'situational',
  description: 'Avoid type assertions, any, and non-null shortcuts except as const',
  trigger: 'surface:**/*.ts,**/*.tsx',
  globs: ['**/*.ts', '**/*.tsx'],
};
const unscoped: RuleDeclaration = {
  name: 'ping-before-escalate',
  classification: 'situational',
  description: 'Ping before escalating.',
  trigger: 'session:team',
  globs: [],
};
const braced: RuleDeclaration = {
  name: 'use-result-pattern',
  classification: 'situational',
  description: 'Return Result, never throw for expected failures.',
  trigger: 'surface:**/*.{ts,tsx,mts}',
  globs: ['**/*.{ts,tsx,mts}', 'e2e/**/*'],
};

describe('renderClaudeRules', () => {
  it('lists every rule without globs in one file, in name order', () => {
    expect(renderClaudeRules([unscoped, core])).toStrictEqual([
      {
        path: '.claude/rules/_every-session.md',
        text: [
          'Read and follow each of these:',
          '',
          '- `.agent/rules/compute-dont-hope.md`',
          '- `.agent/rules/ping-before-escalate.md`',
          '',
        ].join('\n'),
      },
    ]);
  });

  it('renders a scoped rule as a file of its own, a paths list above the pointer, and leaves it off the list', () => {
    const [list, ...scopedFiles] = renderClaudeRules([core, scoped]);
    expect(list?.text).not.toContain('no-type-shortcuts');
    expect(scopedFiles).toStrictEqual([
      {
        path: '.claude/rules/no-type-shortcuts.md',
        text: [
          '---',
          'paths:',
          '  - "**/*.ts"',
          '  - "**/*.tsx"',
          '---',
          '',
          'Read and follow `.agent/rules/no-type-shortcuts.md`.',
          '',
        ].join('\n'),
      },
    ]);
  });

  it('keeps a brace glob whole', () => {
    expect(renderClaudeRules([braced])[1]?.text).toContain(
      '  - "**/*.{ts,tsx,mts}"\n  - e2e/**/*\n',
    );
  });
});

describe('renderAgentsRuleAdapter', () => {
  it('renders every rule as a plain pointer', () => {
    expect(renderAgentsRuleAdapter(scoped)).toBe(
      'Read and follow `.agent/rules/no-type-shortcuts.md`.\n',
    );
  });
});

describe('renderRulesIndex', () => {
  it('renders the heading, the prose, and one compact row per rule in name order', () => {
    const text = renderRulesIndex([scoped, core, unscoped]);
    expect(text.startsWith(`${RULES_INDEX_HEADING}\n`)).toBe(true);
    expect(text.endsWith('\n')).toBe(true);
    const rows = text.split('\n').filter((line) => line.startsWith('| `.agent/rules/'));
    expect(rows).toEqual([
      '| `.agent/rules/compute-dont-hope.md` | core | — |',
      '| `.agent/rules/no-type-shortcuts.md` | situational | `surface:**/*.ts,**/*.tsx` |',
      '| `.agent/rules/ping-before-escalate.md` | situational | `session:team` |',
    ]);
  });
});

describe('renderRuleProjections', () => {
  it('projects the declarations onto the two adapter surfaces plus the index, path-keyed', () => {
    const projections = renderRuleProjections([core, scoped]);
    expect(projections.map((projection) => projection.path)).toEqual([
      'RULES_INDEX.md',
      '.claude/rules/_every-session.md',
      '.claude/rules/no-type-shortcuts.md',
      '.agents/rules/compute-dont-hope.md',
      '.agents/rules/no-type-shortcuts.md',
    ]);
    expect(projections.every((projection) => projection.text.endsWith('\n'))).toBe(true);
  });

  it('renders no @ import on any surface, scoped or not: the platform expands one at launch', () => {
    const projections = renderRuleProjections([core, scoped, braced, unscoped]);
    expect(projections.filter((projection) => projection.text.includes('@'))).toStrictEqual([]);
  });
});
