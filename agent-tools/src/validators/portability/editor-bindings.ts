/**
 * Holds the rules on tools to the definitions: where a rule says that every definition that can
 * edit files, or that is given the signed-in browser, carries its component, one that is and is
 * not bound is a fault, so a new definition with such a tool is not left without the text.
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

/** What the name of every tool of the signed-in browser begins with, a pattern for them all too. */
const BROWSER_TOOLS = 'mcp__claude-in-chrome__';

/** The names that take the browser in as a whole: its server, every server, and every tool. */
const BROWSER_WHOLES = new Set(['mcp__claude-in-chrome', 'mcp__*', '*']);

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

/**
 * Whether an adapter of this definition for Claude is given the signed-in browser: named, or among
 * every tool. A denial in `disallowedTools` is deliberately not counted, so a definition that needs
 * no browser lists its tools without it.
 */
function holdsBrowser(declaration: SubagentDeclaration): boolean {
  return specsOf(declaration).some((spec) => {
    if (!spec.platforms.includes('claude')) {
      return false;
    }
    const { tools = 'inherit' } = claudeFieldsOf(spec);
    return (
      tools === 'inherit' ||
      toolNames(tools).some((name) => name.startsWith(BROWSER_TOOLS) || BROWSER_WHOLES.has(name))
    );
  });
}

/** One fault per definition that is given the browser and that a rule on it does not bind. */
export function unboundBrowserHolders(
  declarations: readonly SubagentDeclaration[],
  rules: ComponentRules,
): readonly string[] {
  const holders = declarations.filter(holdsBrowser).map(({ name }) => name);
  return typeSafeEntries(rules).flatMap(([component, binding]) =>
    binding.everyBrowserHolder === undefined
      ? []
      : holders
          .filter((name) => !binds(binding, name))
          .map(
            (name) =>
              `${TEMPLATES_DIR}/${name}.md: is given the signed-in browser, by the tools it declares, and the rule for ${component} does not bind it; name ${name} in the rule's definitions, or give it a list of tools without the browser's (${BINDINGS})`,
          ),
  );
}
