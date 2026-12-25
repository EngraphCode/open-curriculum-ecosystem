import type { TSESTree } from '@typescript-eslint/utils';

/**
 * Whether a member's name is the expected one, written after a dot, as a key
 * or in brackets.
 *
 * @param property - The name, as the syntax tree holds it.
 * @param expected - The name looked for.
 * @returns True where the two are the same.
 */
export function isPropertyNamed(property: TSESTree.Node, expected: string): boolean {
  if (property.type === 'Identifier') return property.name === expected;
  if (property.type === 'Literal') return property.value === expected;
  return false;
}

/**
 * Whether an expression is Node's `process`, by its own name or as a member of
 * the global object.
 *
 * @param node - The expression.
 * @returns True for `process`, `globalThis.process` and `global.process`.
 */
export function isProcessIdentifier(node: TSESTree.Node): boolean {
  if (node.type === 'Identifier' && node.name === 'process') return true;
  if (node.type === 'MemberExpression') {
    const object = node.object;
    if (
      object.type !== 'Identifier' ||
      (object.name !== 'globalThis' && object.name !== 'global')
    ) {
      return false;
    }
    return isPropertyNamed(node.property, 'process');
  }
  return false;
}
