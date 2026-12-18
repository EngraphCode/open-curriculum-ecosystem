import { readFileSync } from 'node:fs';
import { builtinModules } from 'node:module';
import path from 'node:path';

import type { TSESLint } from '@typescript-eslint/utils';

import { createImportResolverSettings, defineConfigArray } from '../shared.js';
import {
  foundationsFolder,
  LAYERS_CURE,
  LAYERS_FILE,
  type FoundationsFolder,
} from './foundations-folder.js';
import { foundationsRuleBlocks } from './foundations-rules.js';

/** What {@link createFoundationsWorkspaceConfig} is told: where the workspace is. */
export interface CreateFoundationsWorkspaceConfigOptions {
  /** The workspace's root folder, `import.meta.dirname` of its `eslint.config.ts`. */
  readonly dir: string;
}

/** The text of the list of layers beside the workspace, or why there is none to read. */
function layersText(dir: string): string {
  const layers = path.join(dir, '..', 'layers.json');
  try {
    return readFileSync(layers, 'utf8');
  } catch {
    throw new Error(
      `${dir}: ${LAYERS_FILE} cannot be read: there is no such file at ${layers}. ${LAYERS_CURE}`,
    );
  }
}

/** Reads the list of layers beside the workspace, and says which of its folders this is. */
function folderAt(dir: string): FoundationsFolder {
  const answer = foundationsFolder(path.basename(dir), layersText(dir));
  if (!answer.ok) {
    throw new Error(`${dir}: ${answer.reason}`);
  }
  return answer.folder;
}

/**
 * The whole lint configuration of a workspace of the Capability Foundations.
 *
 * @remarks
 * It is `strict` with smaller limits on size and complexity, rules of clarity,
 * and inline configuration turned off. It binds every TypeScript file of the
 * workspace, tests and tool configuration among them, and takes no option that
 * loosens a rule. What an import may name depends on the workspace's folder, so
 * the list of layers is read from the folder above.
 *
 * @param options - Where the workspace is.
 * @returns The flat configuration to export from `eslint.config.ts`.
 * @throws Error when the folder is no layer of the list and neither of the
 * packages beside the layers, or when `packages/foundations/layers.json` is
 * missing or cannot be read; the message names the list and how to correct it.
 *
 * @example
 * ```typescript
 * import { createFoundationsWorkspaceConfig } from '@oaknational/eslint-plugin-standards';
 *
 * export default createFoundationsWorkspaceConfig({ dir: import.meta.dirname });
 * ```
 */
export function createFoundationsWorkspaceConfig(
  options: CreateFoundationsWorkspaceConfigOptions,
): TSESLint.FlatConfig.ConfigArray {
  const blocks = foundationsRuleBlocks({ folder: folderAt(options.dir), builtinModules });
  // Absolute, so the parser and the import resolver find it from any working directory.
  const project = path.join(options.dir, 'tsconfig.json');

  return defineConfigArray(blocks, {
    languageOptions: {
      parserOptions: {
        projectService: false,
        project,
        tsconfigRootDir: options.dir,
      },
    },
    settings: createImportResolverSettings({ project }),
  });
}
