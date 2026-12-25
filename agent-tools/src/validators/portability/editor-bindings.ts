/**
 * Holds a rule on editors to the definitions: where a rule says that every definition that can
 * edit files carries its component, one that can and is not bound is a fault, so a new
 * definition with an editing tool is not left without the text.
 *
 * @packageDocumentation
 */

import { typeSafeEntries } from '@oaknational/type-helpers';

import { specsOf, TEMPLATES_DIR } from '../../subagent-declarations/adapter-spec.js';
import { toolNames } from '../../subagent-declarations/claude-fields.js';
import { claudeFieldsOf } from '../../subagent-declarations/render-subagent-adapters.js';
import type { SubagentDeclaration } from '../../subagent-declarations/subagent-declaration.js';

import type { ComponentRules } from './component-bindings.js';
import { binds, BINDINGS } from './component-copies.js';

const EDITING_TOOLS = ['Edit', 'Write'];

/** Whether an adapter of this definition is given Edit or Write: named, or among every tool, and not denied. */
function canEdit(declaration: SubagentDeclaration): boolean {
  return specsOf(declaration).some((spec) => {
    const { tools = 'inherit', disallowedTools } = claudeFieldsOf(spec);
    const granted = tools === 'inherit' ? EDITING_TOOLS : toolNames(tools);
    const denied = toolNames(disallowedTools);
    return EDITING_TOOLS.some((tool) => granted.includes(tool) && !denied.includes(tool));
  });
}

/** One fault per definition that can edit files and that a rule on editors neither binds nor names. */
export function unboundEditors(
  declarations: readonly SubagentDeclaration[],
  rules: ComponentRules,
): readonly string[] {
  const editors = declarations.filter(canEdit).map(({ name }) => name);
  return typeSafeEntries(rules).flatMap(([component, binding]) =>
    binding.everyEditorBut === undefined
      ? []
      : editors
          .filter((name) => !binds(binding, name) && !binding.everyEditorBut?.includes(name))
          .map(
            (name) =>
              `${TEMPLATES_DIR}/${name}.md: can edit files, by the tools it declares, and the rule for ${component} does not bind it; name ${name} in the rule's definitions, or in its everyEditorBut where it may go without (${BINDINGS})`,
          ),
  );
}
