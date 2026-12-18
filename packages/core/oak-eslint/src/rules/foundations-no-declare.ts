import type { TSESTree } from '@typescript-eslint/utils';

import { createMessage, type RuleWithReappraisingMessages } from '../reappraising-message.js';

/**
 * Refuses a declaration by `declare`: a value, a function, a class, an enum, a
 * namespace or module, or `declare global`. Each says that a thing exists
 * which the file does not define, so a name the host gives, or anything else,
 * could be read without the rules that refuse it seeing it read.
 */
export const foundationsNoDeclareRule: RuleWithReappraisingMessages<'declareRefused'> = {
  meta: {
    type: 'problem',
    docs: { description: 'Refuse a value declared by `declare`, in the foundations.' },
    schema: [],
    messages: {
      declareRefused: createMessage({
        prohibition:
          'foundations-no-declare: a declaration by `declare` says that a value exists which this file does not define.',
        reappraisal:
          'Define the value, or take it as a parameter and let the caller hand it in. How: packages/foundations/README.md#no-value-declared-without-its-definition',
      }),
    },
  },
  create(context) {
    return {
      ':matches(VariableDeclaration, TSDeclareFunction, ClassDeclaration, TSEnumDeclaration, TSModuleDeclaration)[declare=true]'(
        node: TSESTree.Node,
      ) {
        context.report({ node, messageId: 'declareRefused' });
      },
    };
  },
};
