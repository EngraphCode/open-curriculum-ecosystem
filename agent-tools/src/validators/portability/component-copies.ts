/**
 * The copies of shared rules that sub-agent definitions carry. A definition carries a
 * component as its whole text between two marker lines, an empty line on each side of it:
 *
 * ```text
 * <!-- component: principles/reviewer-mandate -->
 *
 * The text of principles/reviewer-mandate.md.
 *
 * <!-- /component -->
 * ```
 *
 * The two lines with nothing between them are an empty pair, which the repair fills. A marker
 * with other words on its line, or in a code fence outside every copy, is no marker; in a
 * code fence inside a copy it is a fault. Each component's binding (`component-bindings.ts`)
 * says which definitions carry it.
 *
 * Pure: texts in, texts out. The definitions come back as they should be only where nothing
 * is at fault, so there is no text to write beside a fault; and nothing here names a file to
 * remove, because a definition is a source and never an output.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { err, ok, type Result } from '@oaknational/result';
import { typeSafeEntries } from '@oaknational/type-helpers';

import type { ComponentBinding, ComponentRules } from './component-bindings.js';
import {
  CLOSING_MARKER,
  isMarkerLine,
  openingMarker,
  readComponentMarkers,
  type ComponentPair,
} from './component-markers.js';

const COMPONENTS_DIR = '.agent/sub-agents/components';
/** Where the rules are written, as a fault names it. */
export const BINDINGS = 'agent-tools/src/validators/portability/component-bindings.ts';

/** A copy that is not its component's text. */
interface DifferingCopy {
  /** The definition's repo-relative path. */
  readonly path: string;
  readonly component: string;
}

/** The definitions as they should be, and the copies that made any of them differ. */
export interface ComponentCopies {
  /** Every definition's text, keyed by repo-relative path, each copy equal to its component. */
  readonly definitions: ReadonlyMap<string, string>;
  readonly differing: readonly DifferingCopy[];
}

/** The repo-relative path of a component's one source. */
export function componentPath(component: string): string {
  return `${COMPONENTS_DIR}/${component}.md`;
}

/** A definition's name, as a binding writes it. */
function definitionName(definitionPath: string): string {
  return path.posix.basename(definitionPath, '.md');
}

/** A component's lines, less the newline that ends its file. */
function componentLines(text: string): readonly string[] {
  return (text.endsWith('\n') ? text.slice(0, -1) : text).split('\n');
}

/** Why a component's copy could not be read back from a definition; undefined when it could. */
function unusable(text: string): string | undefined {
  if (text.trim() === '') {
    return 'it is empty';
  }
  const lines = componentLines(text);
  if (lines.some((line) => isMarkerLine(line))) {
    return 'it holds a marker line';
  }
  return readComponentMarkers(lines).fenceLeftOpen ? 'it leaves a code fence open' : undefined;
}

/** What is wrong with a component's source: no file, or a text that cannot be copied. */
function sourceFaults(component: string, text: string | undefined): readonly string[] {
  if (text === undefined) {
    return [`${componentPath(component)}: no such component, and a rule names it (${BINDINGS})`];
  }
  const why = unusable(text);
  return why === undefined ? [] : [`${componentPath(component)}: cannot be copied, because ${why}`];
}

/** What is wrong with the rules and the components they name, whatever the definitions carry. */
function ruleFaults(
  bindings: ReadonlyMap<string, ComponentBinding>,
  components: ReadonlyMap<string, string>,
  names: ReadonlySet<string>,
): readonly string[] {
  return [...bindings].flatMap(([component, binding]) => [
    ...sourceFaults(component, components.get(component)),
    ...binding.definitions
      .filter((name) => !names.has(name))
      .map(
        (name) =>
          `${BINDINGS}: the rule for ${component} names ${name}, and no definition has that name`,
      ),
  ]);
}

/** Whether a binding puts its component in the definition of this name. */
export function binds(binding: ComponentBinding, name: string): boolean {
  return binding.definitions.includes(name) === (binding.carriedBy === 'only');
}

/** What is wrong with the copies a definition carries, each held to its component's binding. */
function pairFaults(
  pairs: readonly ComponentPair[],
  name: string,
  bindings: ReadonlyMap<string, ComponentBinding>,
): readonly string[] {
  return pairs.flatMap(({ component, opening }, index) => {
    const binding = bindings.get(component);
    if (binding === undefined) {
      return [
        `line ${opening + 1}: the component ${component} has no rule; write its rule, or take the copy and its two marker lines out (${BINDINGS})`,
      ];
    }
    if (pairs.findIndex((pair) => pair.component === component) < index) {
      return [
        `line ${opening + 1}: a second copy of the component ${component}; a definition carries it once`,
      ];
    }
    return binds(binding, name)
      ? []
      : [
          `carries a copy of the component ${component}, which its rule does not put there; take the copy and its two marker lines out, or change the rule (${BINDINGS})`,
        ];
  });
}

/**
 * The components bound to a definition that it carries no copy of.
 *
 * @param hiding - The definition's lines where it leaves a code fence open, and none where it
 * does not: a component's opening line among them is a copy that the fence hides.
 */
function missingFaults(
  pairs: readonly ComponentPair[],
  name: string,
  bindings: ReadonlyMap<string, ComponentBinding>,
  hiding: readonly string[],
): readonly string[] {
  return [...bindings]
    .filter(
      ([component, binding]) =>
        binds(binding, name) && !pairs.some((pair) => pair.component === component),
    )
    .map(([component, binding]) => {
      if (hiding.includes(openingMarker(component))) {
        return `leaves a code fence open, so its marker lines for the component ${component} are read as code; close the fence`;
      }
      const unbind =
        binding.carriedBy === 'only' ? `take ${name} out of the rule` : `name ${name} in the rule`;
      return `carries no copy of the component ${component}, which its rule binds it to; write the lines ${openingMarker(component)} and ${CLOSING_MARKER} where the copy goes, then run \`pnpm portability:fix\`, or ${unbind} (${BINDINGS})`;
    });
}

/** The pairs of one definition, or everything at fault in it, each fault naming its path. */
function admittedPairs(
  definitionPath: string,
  lines: readonly string[],
  bindings: ReadonlyMap<string, ComponentBinding>,
): Result<readonly ComponentPair[], readonly string[]> {
  const { pairs, faults, fenceLeftOpen } = readComponentMarkers(lines);
  const name = definitionName(definitionPath);
  const hiding = fenceLeftOpen ? lines : [];
  // With a marker at fault, which copies the definition carries is not known.
  const found =
    faults.length > 0
      ? faults
      : [...pairFaults(pairs, name, bindings), ...missingFaults(pairs, name, bindings, hiding)];
  return found.length > 0 ? err(found.map((fault) => `${definitionPath}: ${fault}`)) : ok(pairs);
}

/**
 * A definition's text with each pair holding its component, and the components that differed.
 * A pair whose component has no text is left as it was.
 */
function withCopies(
  lines: readonly string[],
  pairs: readonly ComponentPair[],
  components: ReadonlyMap<string, string>,
): { readonly text: string; readonly differing: readonly string[] } {
  const rebuilt: string[] = [];
  const differing: string[] = [];
  let next = 0;
  for (const { component, opening, closing } of pairs) {
    const source = components.get(component);
    if (source === undefined) {
      continue;
    }
    const copy = ['', ...componentLines(source), ''];
    rebuilt.push(...lines.slice(next, opening + 1), ...copy);
    if (lines.slice(opening + 1, closing).join('\n') !== copy.join('\n')) {
      differing.push(component);
    }
    next = closing;
  }
  return { text: [...rebuilt, ...lines.slice(next)].join('\n'), differing };
}

/**
 * Hold every definition's copies to their components and to the bindings.
 *
 * @param definitions - Every definition's text, keyed by repo-relative path.
 * @param components - The text of each component a rule names, keyed as the rules key it; one
 * with no file is absent.
 * @param rules - Which definitions carry which component.
 * @returns The definitions as they should be and the copies that differ; or every fault of the
 * rules and their components; or, with none there, every fault of the definitions.
 */
export function reconcileComponentCopies(
  definitions: ReadonlyMap<string, string>,
  components: ReadonlyMap<string, string>,
  rules: ComponentRules,
): Result<ComponentCopies, readonly string[]> {
  const bindings = new Map(typeSafeEntries(rules));
  const names = new Set([...definitions.keys()].map((file) => definitionName(file)));
  const atRules = ruleFaults(bindings, components, names);
  if (atRules.length > 0) {
    return err(atRules);
  }
  const faults: string[] = [];
  const repaired = new Map<string, string>();
  const differing: DifferingCopy[] = [];
  for (const [definitionPath, text] of definitions) {
    const lines = text.split('\n');
    const pairs = admittedPairs(definitionPath, lines, bindings);
    if (pairs.ok) {
      const copies = withCopies(lines, pairs.value, components);
      repaired.set(definitionPath, copies.text);
      differing.push(...copies.differing.map((component) => ({ path: definitionPath, component })));
    } else {
      faults.push(...pairs.error);
    }
  }
  return faults.length > 0 ? err(faults) : ok({ definitions: repaired, differing });
}
