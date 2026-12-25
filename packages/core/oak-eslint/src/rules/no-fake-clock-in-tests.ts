import { ASTUtils, type TSESLint, type TSESTree } from '@typescript-eslint/utils';

import { createMessage, type RuleWithReappraisingMessages } from '../reappraising-message.js';
import { isPropertyNamed } from './process-global.js';
import { isFileThatTestsRun } from './test-files.js';

/** The two names under which Vitest offers its utilities. */
const VITEST_UTILITIES = new Set(['vi', 'vitest']);

/** The utilities that replace the clock or the timers. */
const CLOCK_REPLACERS = ['useFakeTimers', 'setSystemTime'];

function replacesTheClock(key: TSESTree.Node, computed: boolean): boolean {
  if (computed && key.type === 'Identifier') return false;
  return CLOCK_REPLACERS.some((name) => isPropertyNamed(key, name));
}

/** Whether a definition is an import of Vitest's utilities from `vitest`. */
function importsUtilities(definition: TSESLint.Scope.Definition): boolean {
  if (definition.type !== 'ImportBinding') return false;
  if (definition.node.type !== 'ImportSpecifier') return false;
  if (definition.parent.type !== 'ImportDeclaration') return false;
  if (definition.parent.source.value !== 'vitest') return false;
  const { imported } = definition.node;
  return VITEST_UTILITIES.has(imported.type === 'Identifier' ? imported.name : imported.value);
}

/**
 * Refuses, in every file that a test runs through, Vitest's fake clock and
 * fake timers.
 *
 * @remarks
 * Refused: `useFakeTimers` and `setSystemTime`, taken from `vi` or `vitest`,
 * whether global or imported from `vitest` under any name. A `vi` that the file
 * declares for itself is somebody else's. The files are those of
 * {@link isFileThatTestsRun}.
 */
export const noFakeClockInTestsRule: RuleWithReappraisingMessages<'replacesTheClock'> = {
  meta: {
    type: 'problem',
    docs: {
      description:
        "Refuse Vitest's fake clock and fake timers in tests, their setup files, helpers and fixtures.",
    },
    schema: [],
    messages: {
      replacesTheClock: createMessage({
        prohibition:
          'Tests must not replace the clock or the timers: they are shared by everything that runs beside the test.',
        reappraisal:
          'Pass a clock or a scheduler into the code under test, and give it a fixed one here. See .agent/rules/test-immediate-fails.md.',
      }),
    },
  },
  create(context) {
    if (!isFileThatTestsRun(context.physicalFilename)) return {};

    function isVitestUtilities(node: TSESTree.Node): boolean {
      if (node.type !== 'Identifier') return false;
      const variable = ASTUtils.findVariable(context.sourceCode.getScope(node), node);
      if (variable === null || variable.defs.length === 0) return VITEST_UTILITIES.has(node.name);
      return variable.defs.some(importsUtilities);
    }

    return {
      MemberExpression(node) {
        if (!replacesTheClock(node.property, node.computed)) return;
        if (!isVitestUtilities(node.object)) return;
        context.report({ node, messageId: 'replacesTheClock' });
      },
      VariableDeclarator(node) {
        if (node.id.type !== 'ObjectPattern' || node.init === null) return;
        if (!isVitestUtilities(node.init)) return;
        for (const property of node.id.properties) {
          if (property.type !== 'Property') continue;
          if (!replacesTheClock(property.key, property.computed)) continue;
          context.report({ node: property, messageId: 'replacesTheClock' });
        }
      },
    };
  },
};
