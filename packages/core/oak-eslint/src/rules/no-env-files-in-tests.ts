import type { TSESTree } from '@typescript-eslint/utils';

import { createMessage, type RuleWithReappraisingMessages } from '../reappraising-message.js';
import { isProcessIdentifier, isPropertyNamed } from './process-global.js';
import { isFileThatTestsRun } from './test-files.js';

/** `dotenv`, and an application's `runtime-config`: all they offer reads `.env` files. */
const MODULES_THAT_READ = [/^dotenv(?:\/|$)/u, /(?:^|\/)runtime-config(?:\.js|\/.*)?$/u];

const ENV_RESOLUTION = '@oaknational/env-resolution';
const ENV_RESOLUTION_READER = 'resolveEnv';

const PROCESS_MODULES = new Set(['process', 'node:process']);
const PROCESS_READER = 'loadEnvFile';

/** What a file takes from a module: some of its exports by name, or the module whole. */
type Taken = readonly string[] | 'whole module';

function givesAReader(specifier: string, taken: Taken): boolean {
  if (MODULES_THAT_READ.some((name) => name.test(specifier))) return true;
  if (specifier === ENV_RESOLUTION) {
    return taken === 'whole module' || taken.includes(ENV_RESOLUTION_READER);
  }
  return (
    PROCESS_MODULES.has(specifier) && taken !== 'whole module' && taken.includes(PROCESS_READER)
  );
}

function nameOf(node: TSESTree.Identifier | TSESTree.StringLiteral): string {
  return node.type === 'Identifier' ? node.name : node.value;
}

/** What an import takes at run time, or nothing where it takes types alone. */
function takenByImport(node: TSESTree.ImportDeclaration): Taken | undefined {
  if (node.importKind === 'type') return undefined;
  if (node.specifiers.some((one) => one.type === 'ImportNamespaceSpecifier')) return 'whole module';
  const values = node.specifiers.filter(
    (one) => one.type !== 'ImportSpecifier' || one.importKind !== 'type',
  );
  if (node.specifiers.length > 0 && values.length === 0) return undefined;
  return values.map((one) => (one.type === 'ImportSpecifier' ? nameOf(one.imported) : 'default'));
}

/** What an export from another module takes at run time, or nothing where it takes types alone. */
function takenByExport(node: TSESTree.ExportNamedDeclaration): Taken | undefined {
  if (node.exportKind === 'type') return undefined;
  const values = node.specifiers.filter((one) => one.exportKind !== 'type');
  if (node.specifiers.length > 0 && values.length === 0) return undefined;
  return values.map((one) => nameOf(one.local));
}

function textOf(node: TSESTree.Node | null | undefined): string | undefined {
  return node?.type === 'Literal' && typeof node.value === 'string' ? node.value : undefined;
}

/**
 * Refuses, in every file that a test runs through, a reader of this computer's
 * `.env` files.
 *
 * @remarks
 * Refused: `dotenv`; `resolveEnv` from `@oaknational/env-resolution`; a
 * `runtime-config` module; and Node's own `process.loadEnvFile`. An import of
 * types alone is let through. The files are those of
 * {@link isFileThatTestsRun}. The runner's configuration is not one of them:
 * it reads real settings once and hands them in.
 */
export const noEnvFilesInTestsRule: RuleWithReappraisingMessages<'readsEnvFiles'> = {
  meta: {
    type: 'problem',
    docs: {
      description:
        "Refuse a reader of this computer's .env files in tests, their setup files, helpers and fixtures.",
    },
    schema: [],
    messages: {
      readsEnvFiles: createMessage({
        prohibition:
          "Tests must not read this computer's `.env` files: the result would then depend on whose computer runs them.",
        reappraisal:
          "Pass the values as literals. A check that needs real settings reads them once, in its runner's configuration, and hands them in. See .agent/rules/test-immediate-fails.md.",
      }),
    },
  },
  create(context) {
    if (!isFileThatTestsRun(context.physicalFilename)) return {};

    function check(node: TSESTree.Node, source: string | undefined, taken: Taken | undefined) {
      if (source === undefined || taken === undefined) return;
      if (givesAReader(source, taken)) context.report({ node, messageId: 'readsEnvFiles' });
    }

    return {
      ImportDeclaration(node) {
        check(node, node.source.value, takenByImport(node));
      },
      ExportNamedDeclaration(node) {
        check(node, node.source?.value, takenByExport(node));
      },
      ExportAllDeclaration(node) {
        check(node, node.source.value, node.exportKind === 'type' ? undefined : 'whole module');
      },
      ImportExpression(node) {
        check(node, textOf(node.source), 'whole module');
      },
      CallExpression(node) {
        if (!isPropertyNamed(node.callee, 'require')) return;
        check(node, textOf(node.arguments[0]), 'whole module');
      },
      MemberExpression(node) {
        if (!isProcessIdentifier(node.object)) return;
        if (!isPropertyNamed(node.property, PROCESS_READER)) return;
        context.report({ node, messageId: 'readsEnvFiles' });
      },
      VariableDeclarator(node) {
        if (node.id.type !== 'ObjectPattern' || node.init === null) return;
        if (!isProcessIdentifier(node.init)) return;
        for (const property of node.id.properties) {
          if (property.type !== 'Property') continue;
          if (!isPropertyNamed(property.key, PROCESS_READER)) continue;
          context.report({ node: property, messageId: 'readsEnvFiles' });
        }
      },
    };
  },
};
