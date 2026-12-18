import { ASTUtils, type TSESTree } from '@typescript-eslint/utils';

import { createMessage, type RuleWithReappraisingMessages } from '../reappraising-message.js';

/**
 * Refuses what can reject: an async function of any form, `await`, the names
 * `Promise`, `PromiseLike` and `Awaited` wherever they are written, and a member
 * named `then`, `catch` or `finally` wherever it is read.
 *
 * @remarks
 * The foundations answer a failure as a value. A rejection is a second way to
 * fail, which no type declares.
 */
/** The members through which a promise, or a thing that settles as one, is read. */
const SETTLING_MEMBERS: ReadonlySet<string> = new Set(['then', 'catch', 'finally']);

export const foundationsNoAsyncRule: RuleWithReappraisingMessages<'asyncRefused'> = {
  meta: {
    type: 'problem',
    docs: { description: 'Refuse what can reject in the capability foundations.' },
    schema: [],
    messages: {
      asyncRefused: createMessage({
        prohibition:
          'foundations-no-async: {{construct}} is refused in the foundations, where nothing may reject.',
        reappraisal:
          'Write the element as plain synchronous code; what must wait belongs to a tool or a library above the foundations. How: packages/foundations/README.md#nothing-that-waits',
      }),
    },
  },
  create(context) {
    const refuse = (node: TSESTree.Node, construct: string): void => {
      context.report({ node, messageId: 'asyncRefused', data: { construct } });
    };
    const refuseAsync = (node: TSESTree.FunctionLike): void => {
      if (node.async) {
        refuse(node, 'an async function');
      }
    };
    return {
      FunctionDeclaration: refuseAsync,
      FunctionExpression: refuseAsync,
      ArrowFunctionExpression: refuseAsync,
      AwaitExpression(node) {
        refuse(node, 'await');
      },
      'ForOfStatement[await=true]'(node: TSESTree.ForOfStatement) {
        refuse(node, 'for await');
      },
      "VariableDeclaration[kind='await using']"(node: TSESTree.VariableDeclaration) {
        refuse(node, 'await using');
      },
      'Identifier[name=/^(Promise|PromiseLike|Awaited)$/u]'(node: TSESTree.Identifier) {
        refuse(node, node.name);
      },
      MemberExpression(node) {
        const name = ASTUtils.getPropertyName(node, context.sourceCode.getScope(node));
        if (name !== null && SETTLING_MEMBERS.has(name)) {
          refuse(node, `the member ${name}`);
        }
      },
      'ObjectPattern > Property'(node: TSESTree.Property) {
        const name = ASTUtils.getPropertyName(node, context.sourceCode.getScope(node));
        if (name !== null && SETTLING_MEMBERS.has(name)) {
          refuse(node, `the member ${name}`);
        }
      },
    };
  },
};
