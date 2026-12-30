import { ASTUtils, type TSESLint, type TSESTree } from '@typescript-eslint/utils';

import { createMessage, type RuleWithReappraisingMessages } from '../reappraising-message.js';
import { isPropertyNamed } from './process-global.js';
import { isFileThatTestsRun } from './test-files.js';

/** The two names under which Vitest offers its utilities. */
const VITEST_UTILITIES = new Set(['vi', 'vitest']);

/** Whether a key names the utility; a variable in brackets names nothing. */
function namesUtility(key: TSESTree.Node, computed: boolean, name: string): boolean {
  if (computed && key.type === 'Identifier') return false;
  return isPropertyNamed(key, name);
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

/** Whether an expression is the function of a call. */
function isCalled(node: TSESTree.Node): boolean {
  return node.parent?.type === 'CallExpression' && node.parent.callee === node;
}

/**
 * Refuses, in every file that a test runs through, Vitest's `setSystemTime`
 * where the file nowhere calls `useFakeTimers`.
 *
 * @remarks
 * Both are looked for on `vi` or `vitest`, whether global or imported from
 * `vitest` under any name, and taken by a dot, in brackets or by name. A `vi`
 * that the file declares for itself is somebody else's. The call of
 * `useFakeTimers` may stand anywhere in the file, such as in a `beforeEach`; one
 * in another file, such as a setup file, is not seen. The files are those of
 * {@link isFileThatTestsRun}.
 */
export const noSystemTimeWithoutFakeTimersRule: RuleWithReappraisingMessages<'setsTheTimeAlone'> = {
  meta: {
    type: 'problem',
    docs: {
      description:
        "Refuse Vitest's `setSystemTime` in a test, setup file, helper or fixture that nowhere calls `useFakeTimers`.",
    },
    schema: [],
    messages: {
      setsTheTimeAlone: createMessage({
        prohibition:
          'Tests must not set the system time without fake timers: it changes the date for everything that runs beside the test.',
        reappraisal:
          'If the code needs only a time, pass the time in. If the test relies on timers, call `vi.useFakeTimers()` in this file first, and `vi.useRealTimers()` in an `afterEach`.',
      }),
    },
  },
  create(context) {
    if (!isFileThatTestsRun(context.physicalFilename)) return {};

    const timeSetters: TSESTree.Node[] = [];
    let callsFakeTimers = false;

    function variableOf(node: TSESTree.Identifier): TSESLint.Scope.Variable | null {
      return ASTUtils.findVariable(context.sourceCode.getScope(node), node);
    }

    function isVitestUtilities(node: TSESTree.Node): boolean {
      if (node.type !== 'Identifier') return false;
      const variable = variableOf(node);
      if (variable === null || variable.defs.length === 0) return VITEST_UTILITIES.has(node.name);
      return variable.defs.some(importsUtilities);
    }

    /** Whether the file calls the function through the name that it gave it. */
    function isCalledByName(name: TSESTree.Node): boolean {
      if (name.type !== 'Identifier') return false;
      const references = variableOf(name)?.references ?? [];
      return references.some((reference) => isCalled(reference.identifier));
    }

    return {
      MemberExpression(node) {
        if (!isVitestUtilities(node.object)) return;
        if (namesUtility(node.property, node.computed, 'setSystemTime')) timeSetters.push(node);
        if (!namesUtility(node.property, node.computed, 'useFakeTimers')) return;
        const { parent } = node;
        callsFakeTimers ||=
          isCalled(node) || (parent.type === 'VariableDeclarator' && isCalledByName(parent.id));
      },
      VariableDeclarator(node) {
        if (node.id.type !== 'ObjectPattern' || node.init === null) return;
        if (!isVitestUtilities(node.init)) return;
        for (const property of node.id.properties) {
          if (property.type !== 'Property') continue;
          const { key, computed, value } = property;
          if (namesUtility(key, computed, 'setSystemTime')) timeSetters.push(property);
          if (namesUtility(key, computed, 'useFakeTimers')) {
            callsFakeTimers ||= isCalledByName(value);
          }
        }
      },
      'Program:exit'() {
        if (callsFakeTimers) return;
        for (const node of timeSetters) context.report({ node, messageId: 'setsTheTimeAlone' });
      },
    };
  },
};
