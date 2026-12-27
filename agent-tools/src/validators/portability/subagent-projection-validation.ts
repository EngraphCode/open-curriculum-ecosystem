/**
 * The sub-agent adapter leg of the portability validator (closure item 6, 2b-ii): every
 * template's declaration is read from its frontmatter, the Claude and Codex
 * adapters are rendered from those declarations (`render-subagent-adapters.ts`) and the Codex
 * registry's agent blocks after its hand-kept head (`render-codex-registry.ts`), and the
 * two adapter surfaces and the registry are compared byte for byte. `--fix` writes what is
 * missing or drifted and removes what no declaration renders; without it, every difference is
 * an issue naming the cure.
 *
 * The copies of shared components the templates carry are held to their sources first
 * (`component-copies.ts`), and the declarations are read from the templates as they should
 * be. `--fix` writes the templates whose copies differ and then the adapters. A template is
 * never on the list the stale files are removed from: that list is of the generated surfaces.
 *
 * The leg refuses, with no write, whenever it cannot vouch for its input, on the rule leg's
 * terms (`rule-projection-validation.ts`): a template with no declaration
 * (a set rendered without it would remove that template's adapters as stale), a
 * declaration that does not parse, a template whose name a path cannot carry, an
 * unreadable template or surface entry, a templates directory that is absent, unreadable or
 * empty, a regular file there that is not a template, a symlink or special entry on any
 * surface, a name two declarations render, a pointer tail with a backtick, a declared value
 * the Codex form cannot carry verbatim, a registry with no file (there is no head to keep),
 * a foreign line in the registry's tail, a component, a rule or a marker line at fault, a
 * definition that can edit files and that a rule on editors does not bind, and a
 * capability map (`capabilities.json`, which gives a declared capability tier its model on each
 * platform) absent, unreadable, not a regular file or invalid. The two adapter directories and the
 * registry's tail are wholly generated outputs, so a regular file on the directories that no
 * declaration renders is stale and `--fix` removes it, and the tail is rewritten whole.
 * Every read is LF-normalised by the port and the rendered adapters are LF.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { err, ok, type Result } from '@oaknational/result';

import type { CapabilityModels } from '../../subagent-declarations/capabilities.js';
import { readSubagentDeclaration } from '../../subagent-declarations/read-subagent-declaration.js';
import {
  CODEX_REGISTRY_PATH,
  SUBAGENT_SURFACES,
} from '../../subagent-declarations/adapter-spec.js';
import { renderCodexRegistry } from '../../subagent-declarations/render-codex-registry.js';
import { renderSubagentAdapters } from '../../subagent-declarations/render-subagent-adapters.js';
import type { SubagentDeclaration } from '../../subagent-declarations/subagent-declaration.js';
import { templateNameRefusal } from '../../subagent-declarations/template-name.js';

import type { ComponentRules } from './component-bindings.js';
import type { ComponentCopies } from './component-copies.js';
import {
  copyIssues,
  readTemplates,
  reconcileCopies,
  writeDefinitions,
} from './component-copies-surface.js';
import { unboundBrowserHolders, unboundEditors } from './editor-bindings.js';
import {
  applyProjectionDrift,
  diffProjections,
  type Projection,
  type ProjectionDrift,
} from './projection-drift.js';
import { driftIssues, filesOf, refusing, SUBAGENT_SUBJECT, textOf } from './projection-issues.js';
import type { RuleProjectionFs } from './rule-projection-fs.js';
import { readCapabilities } from './subagent-capabilities-surface.js';
import { readRegistry } from './subagent-registry-surface.js';

/** What the leg found and, in fix mode, did. */
export interface SubagentProjectionValidation {
  readonly issues: readonly string[];
  readonly templateCount: number;
  /** Repo-relative paths written in fix mode. */
  readonly written: readonly string[];
  /** Repo-relative stale paths removed in fix mode. */
  readonly removed: readonly string[];
}

const REFUSING = refusing(SUBAGENT_SUBJECT);

/**
 * Validate (and in fix mode regenerate) the templates' copied components and the sub-agent
 * adapters.
 *
 * @param fixMode - Whether to write the copies and adapters that differ and remove stale adapters.
 * @param projectionFs - The file-system port over the repository.
 * @param rules - Which templates carry a copy of which component.
 * @returns The issues found and the paths written or removed.
 */
export async function validateSubagentProjections(
  fixMode: boolean,
  projectionFs: RuleProjectionFs,
  rules: ComponentRules,
): Promise<SubagentProjectionValidation> {
  const templates = await readTemplates(projectionFs);
  const templateCount = templates.templateCount;
  const planned = templates.texts.ok
    ? await planProjections(templates.texts.value, rules, projectionFs)
    : templates.texts;
  if (!planned.ok) {
    return { issues: planned.error, templateCount, written: [], removed: [] };
  }
  const { copies, expected, drift } = planned.value;
  if (!fixMode) {
    const issues = [...copyIssues(copies), ...driftIssues(drift, SUBAGENT_SUBJECT)];
    return { issues, templateCount, written: [], removed: [] };
  }
  const definitions = await writeDefinitions(copies, projectionFs);
  if (definitions.issues.length > 0) {
    return { templateCount, ...definitions, removed: [] };
  }
  const applied = await applyProjectionDrift(expected, drift, projectionFs);
  return { templateCount, ...applied, written: [...definitions.written, ...applied.written] };
}

/** Everything a run reports or writes, worked out before anything is written. */
interface ProjectionPlan {
  readonly copies: ComponentCopies;
  readonly expected: readonly Projection[];
  readonly drift: ProjectionDrift;
}

/** The copies, declarations, capabilities, surfaces and adapters; the first to refuse ends it. */
async function planProjections(
  templates: ReadonlyMap<string, string>,
  rules: ComponentRules,
  projectionFs: RuleProjectionFs,
): Promise<Result<ProjectionPlan, readonly string[]>> {
  const copies = await reconcileCopies(templates, rules, projectionFs);
  if (!copies.ok) {
    return copies;
  }
  const declarations = readDeclarations(copies.value.definitions, rules);
  if (!declarations.ok) {
    return declarations;
  }
  const capabilities = await readCapabilities(projectionFs);
  if (!capabilities.ok) {
    return err([capabilities.error]);
  }
  const surfaces = await readSurfaces(projectionFs);
  if (!surfaces.ok) {
    return err([surfaces.error]);
  }
  const { actual, registryHead } = surfaces.value;
  const expected = renderExpected(declarations.value, capabilities.value, registryHead);
  if (!expected.ok) {
    return err([expected.error]);
  }
  const drift = diffProjections(expected.value, actual);
  return ok({ copies: copies.value, expected: expected.value, drift });
}

/** The adapters and the registry the declarations render, the registry after its kept head. */
function renderExpected(
  declarations: readonly SubagentDeclaration[],
  capabilities: CapabilityModels,
  registryHead: string,
): Result<readonly Projection[], string> {
  const adapters = renderSubagentAdapters(declarations, capabilities);
  if (!adapters.ok) {
    return adapters;
  }
  const registry = renderCodexRegistry(registryHead, declarations);
  return registry.ok
    ? ok([...adapters.value, { path: CODEX_REGISTRY_PATH, text: registry.value }])
    : registry;
}

/** Every template's declaration; or each that has none to give, or that a rule on editors leaves out. */
function readDeclarations(
  templates: ReadonlyMap<string, string>,
  rules: ComponentRules,
): Result<readonly SubagentDeclaration[], readonly string[]> {
  const declarations: SubagentDeclaration[] = [];
  const issues: string[] = [];
  for (const [templateFile, text] of templates) {
    const declaration = readOneDeclaration(templateFile, text);
    if (declaration.ok) {
      declarations.push(declaration.value);
    } else {
      issues.push(declaration.error);
    }
  }
  const refused =
    issues.length > 0
      ? issues
      : [...unboundEditors(declarations, rules), ...unboundBrowserHolders(declarations, rules)];
  return refused.length > 0 ? err(refused) : ok(declarations);
}

/** One template's declaration: its name admitted, its block parsed and present. */
function readOneDeclaration(
  templateFile: string,
  text: string,
): Result<SubagentDeclaration, string> {
  const name = path.basename(templateFile, '.md');
  const nameRefusal = templateNameRefusal(name);
  if (nameRefusal !== undefined) {
    return err(`${templateFile}: ${nameRefusal}; ${REFUSING}`);
  }
  const head = readSubagentDeclaration(name, text);
  if (!head.ok) {
    return err(`${templateFile}: ${head.error}; ${REFUSING}`);
  }
  if (head.value.kind === 'undeclared') {
    return err(
      `${templateFile}: no declaration in its frontmatter (write the block in the shape .agent/sub-agents/README.md §Declarations gives); ${REFUSING}`,
    );
  }
  return ok(head.value.declaration);
}

/** What the surfaces hold: every adapter file and the registry, and the registry's kept head. */
interface Surfaces {
  readonly actual: ReadonlyMap<string, string>;
  readonly registryHead: string;
}

/** Every file currently on the two adapter surfaces and the registry, keyed by repo-relative path. */
async function readSurfaces(projectionFs: RuleProjectionFs): Promise<Result<Surfaces, string>> {
  const actual = new Map<string, string>();
  const registry = await readRegistry(projectionFs);
  if (!registry.ok) {
    return registry;
  }
  actual.set(CODEX_REGISTRY_PATH, registry.value.text);
  for (const surface of SUBAGENT_SURFACES) {
    const listing = await projectionFs.listDirectory(surface.dir, surface.extension);
    const files = filesOf(surface.dir, listing, 'projection', SUBAGENT_SUBJECT);
    if (!files.ok) {
      return files;
    }
    for (const file of files.value) {
      const text = textOf(file, await projectionFs.readEntry(file), SUBAGENT_SUBJECT);
      if (!text.ok) {
        return text;
      }
      actual.set(file, text.value);
    }
  }
  return ok({ actual, registryHead: registry.value.head });
}
