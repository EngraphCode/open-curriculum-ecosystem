import type { TSESTree } from '@typescript-eslint/utils';

import { createMessage, type RuleWithReappraisingMessages } from '../reappraising-message.js';

/** A name of a layer, an element or a capability, as the foundations' validator reads one. */
const NAME = '[a-z][a-z0-9-]*';

/** A specifier into a package of the foundations, the top's or a lower layer's. */
const INTO_THE_FOUNDATIONS = new RegExp(`^@oaknational/foundations(?:-${NAME})?(?:/|$)`, 'u');

/** A package of the foundations, and one element's name. */
const AN_ELEMENT = new RegExp(`^@oaknational/foundations(?:-${NAME})?/${NAME}$`, 'u');

/** The top package's entry to the proof of one capability. */
const A_PROOF_ENTRY = new RegExp(`^@oaknational/foundations/proofs/${NAME}$`, 'u');

/**
 * Whether a specifier is one the foundations admit: anything that is not into
 * them, or a package of theirs and one element's name, or the top's entry to
 * the proof of a capability.
 */
function isAdmitted(specifier: string): boolean {
  return (
    !INTO_THE_FOUNDATIONS.test(specifier) ||
    AN_ELEMENT.test(specifier) ||
    A_PROOF_ENTRY.test(specifier)
  );
}

/** The node whose source names a module, with that source when it is a string. */
type Sourced =
  | TSESTree.ImportDeclaration
  | TSESTree.ExportNamedDeclaration
  | TSESTree.ExportAllDeclaration
  | TSESTree.ImportExpression;

/**
 * Refuses any specifier into the foundations but a package and one element's
 * name, `@oaknational/foundations-<layer>/<element>`, and on the top's package
 * alone `@oaknational/foundations/proofs/<capability>`. An element's name is
 * its address, so a division, a path past the element or a file in a
 * specifier is refused, and so is a package named alone.
 */
export const foundationsElementAddressRule: RuleWithReappraisingMessages<'notAnAddress'> = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Refuse a specifier into the foundations that is not a package and one element name.',
    },
    schema: [],
    messages: {
      notAnAddress: createMessage({
        prohibition:
          'foundations-element-address: {{specifier}} is not a package of the foundations and the name of one element.',
        reappraisal:
          'Import the element by its package and its name alone, as @oaknational/foundations-<layer>/<element>, whatever division it sits in. How: packages/foundations/README.md#where-an-element-sits',
      }),
    },
  },
  create(context) {
    function check({ source }: Sourced): void {
      if (source?.type !== 'Literal' || typeof source.value !== 'string') {
        return;
      }
      if (!isAdmitted(source.value)) {
        context.report({
          node: source,
          messageId: 'notAnAddress',
          data: { specifier: source.value },
        });
      }
    }
    return {
      ImportDeclaration: check,
      ExportNamedDeclaration: check,
      ExportAllDeclaration: check,
      ImportExpression: check,
    };
  },
};
