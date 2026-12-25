/**
 * The files behind the copied components: the definitions (the templates) and the component
 * each rule names read through the leg's port, the definitions held to the components
 * (`component-copies.ts`), and the definitions whose copies differ written. Only the files
 * the rules name are read, so no path is built from what a definition says. The writer is
 * given the port's write alone: a definition is a source, and nothing here can remove one.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';
import { typeSafeKeys } from '@oaknational/type-helpers';

import { withoutFrontmatter } from '../../rule-declarations/frontmatter-lines.js';
import { TEMPLATES_DIR } from '../../subagent-declarations/adapter-spec.js';

import type { ComponentRules } from './component-bindings.js';
import {
  componentPath,
  reconcileComponentCopies,
  type ComponentCopies,
} from './component-copies.js';
import { filesOf, refusing, SUBAGENT_SUBJECT, textOf } from './projection-issues.js';
import type { RuleProjectionFs } from './rule-projection-fs.js';

/** The templates' texts keyed by repo-relative path, or why they cannot be read. */
export interface TemplatesRead {
  readonly texts: Result<ReadonlyMap<string, string>, readonly string[]>;
  readonly templateCount: number;
}

/** Read every template once; the copies and the declarations are both worked out from these texts. */
export async function readTemplates(
  projectionFs: Pick<RuleProjectionFs, 'listDirectory' | 'readEntry'>,
): Promise<TemplatesRead> {
  const listing = await projectionFs.listDirectory(TEMPLATES_DIR, '.md');
  const files = filesOf(TEMPLATES_DIR, listing, 'canonical', SUBAGENT_SUBJECT);
  if (!files.ok) {
    return { texts: err([files.error]), templateCount: 0 };
  }
  if (files.value.length === 0) {
    const issue = `${TEMPLATES_DIR}: no templates; ${refusing(SUBAGENT_SUBJECT)} from an empty set`;
    return { texts: err([issue]), templateCount: 0 };
  }
  const texts = new Map<string, string>();
  const issues: string[] = [];
  for (const file of files.value) {
    const text = textOf(file, await projectionFs.readEntry(file), SUBAGENT_SUBJECT);
    if (text.ok) {
      texts.set(file, text.value);
    } else {
      issues.push(text.error);
    }
  }
  return { texts: issues.length > 0 ? err(issues) : ok(texts), templateCount: files.value.length };
}

/**
 * Read the components the rules name and hold the definitions to them. A component with no
 * file is the reconciliation's fault to name; one that cannot be read, or is not a regular
 * file, refuses here. A component's front matter is about its own file, so it is taken off
 * before anything is compared or copied.
 *
 * @param definitions - Every definition's text, keyed by repo-relative path.
 * @returns The definitions as they should be and the copies that differ, or the faults.
 */
export async function reconcileCopies(
  definitions: ReadonlyMap<string, string>,
  rules: ComponentRules,
  projectionFs: Pick<RuleProjectionFs, 'readEntry'>,
): Promise<Result<ComponentCopies, readonly string[]>> {
  const components = new Map<string, string>();
  const refusals: string[] = [];
  for (const component of typeSafeKeys(rules)) {
    const source = componentPath(component);
    const read = await projectionFs.readEntry(source);
    if (read.kind === 'absent') {
      continue;
    }
    const text = textOf(source, read, SUBAGENT_SUBJECT);
    if (text.ok) {
      components.set(component, withoutFrontmatter(text.value));
    } else {
      refusals.push(text.error);
    }
  }
  return refusals.length > 0
    ? err(refusals)
    : reconcileComponentCopies(definitions, components, rules);
}

/** One issue per copy that differs from its component, each naming the cure and what it does. */
export function copyIssues(copies: ComponentCopies): readonly string[] {
  return copies.differing.map(
    ({ path, component }) =>
      `${path}: its copy of the component ${component} differs from ${componentPath(component)} (run \`pnpm portability:fix\`, which replaces everything between the two marker lines)`,
  );
}

/** What the writes did: the issue that ended them, if one did, and the paths written first. */
export interface WrittenDefinitions {
  readonly issues: readonly string[];
  readonly written: readonly string[];
}

/** Write each definition a copy differs in, ending at the first write refused. */
export async function writeDefinitions(
  copies: ComponentCopies,
  projectionFs: Pick<RuleProjectionFs, 'writeText'>,
): Promise<WrittenDefinitions> {
  const toWrite = new Set(copies.differing.map((copy) => copy.path));
  const written: string[] = [];
  for (const [path, text] of copies.definitions) {
    if (!toWrite.has(path)) {
      continue;
    }
    const outcome = await projectionFs.writeText(path, text);
    if (!outcome.ok) {
      return { issues: [outcome.error], written };
    }
    written.push(path);
  }
  return { issues: [], written };
}
