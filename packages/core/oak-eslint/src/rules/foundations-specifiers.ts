import type { TSESLint, TSESTree } from '@typescript-eslint/utils';

/**
 * The visitor that hands each string specifier of a file to `check`, with the
 * node that holds it: an import or export declaration, `import()`, a type's
 * `import()`, `import x = require()` and `require()`. A specifier that is no
 * string literal is not read.
 *
 * @param check - Called with the node of each string specifier and its text.
 * @returns The visitor, for a rule's `create`.
 */
export function visitSpecifiers(
  check: (node: TSESTree.StringLiteral, specifier: string) => void,
): TSESLint.RuleListener {
  function read(node: TSESTree.Node | null | undefined): void {
    if (node?.type === 'Literal' && typeof node.value === 'string') {
      check(node, node.value);
    }
  }
  return {
    ImportDeclaration: ({ source }) => read(source),
    ExportNamedDeclaration: ({ source }) => read(source),
    ExportAllDeclaration: ({ source }) => read(source),
    ImportExpression: ({ source }) => read(source),
    TSImportType: ({ source }) => read(source),
    TSImportEqualsDeclaration: ({ moduleReference }) => {
      if (moduleReference.type === 'TSExternalModuleReference') {
        read(moduleReference.expression);
      }
    },
    CallExpression: ({ callee, arguments: [first] }) => {
      if (callee.type === 'Identifier' && callee.name === 'require') {
        read(first);
      }
    },
  };
}
