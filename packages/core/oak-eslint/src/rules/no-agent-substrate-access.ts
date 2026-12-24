import path from 'node:path';
import type { TSESTree } from '@typescript-eslint/utils';

import { createMessage, type RuleWithReappraisingMessages } from '../reappraising-message.js';

/**
 * ESLint rule enforcing the architectural boundary around the `.agent/`
 * knowledge substrate.
 *
 * @remarks
 * `.agent/` is the agent operating substrate — plans, memory, rules,
 * sub-agents, state, reports, practice-core. It is shared, mutable,
 * relocatable knowledge, NOT application data and NOT a runtime input.
 * Application code sits outside that substrate's dependency surface and
 * must never read from it: code coupled to the substrate asserts
 * configuration instead of proving behaviour and goes stale the moment the
 * substrate moves (worked instance: a gap-ledger test read a plan JSON via
 * `readFileSync` and silently broke when a plan-estate relocation moved the
 * file).
 *
 * The doctrine, made checkable: an app does not depend on that folder. The sole
 * sanctioned substrate operator is `agent-tools/` (the tooling whose job IS to
 * manage `.agent/`); files under `agent-tools/` are exempt. There is no
 * per-path allowlist. The ban on reading the substrate is owner doctrine of
 * 2026-06-22, and absolute. That this rule covers a path held in product code,
 * one that is written to included, is the rule's own step from it.
 *
 * Two checks carry it:
 *
 * 1. **A path into the substrate stands in product code.** A string or template
 *    literal whose whole value is a path to `.agent/` or into it is reported
 *    wherever it stands: a constant, a default, an argument to `join` or
 *    `resolve`. The path is the dependency, whatever is done with it, so a path
 *    that is written to counts as well as one that is read. Test files
 *    (`*.test.*`, `*.spec.*`) and tool configuration (`*.config.*`,
 *    `*.config.base.*`) are outside this check: they hold such paths as sample
 *    values and ignore patterns. Set-up and support files count as product code.
 *    Prose that mentions `.agent/` is no path, nor is a web address written
 *    whole, from `http:` or `https:`.
 * 2. **A direct access**, in every file, tests and configuration included: a
 *    literal that contains a `.agent/` segment, given to `new URL(...)` or to a
 *    filesystem read bound to a `node:fs` import, by a named import
 *    (`readFileSync('.agent/…')`) or a member call on an fs binding
 *    (`fs.readFileSync('.agent/…')`). The import binding is what tells
 *    `fs.open(…)` from `window.open(…)`.
 *
 * @example
 * // Invalid — reading the substrate from application code.
 * import { readFileSync } from 'node:fs';
 * const ledger = readFileSync('.agent/plans/x/field-gap-ledger.json', 'utf8');
 *
 * // Invalid — constructing a substrate URL to read.
 * const u = new URL('.agent/state/active-claims.json', import.meta.url);
 *
 * // Invalid — holding the path in product code, however it is used later.
 * const DEFAULT_LEDGER = '.agent/plans/x/field-gap-ledger.json';
 * const report = resolve(here, '../../.agent/reports/summary.md');
 *
 * // Valid — a `.agent/` string asserted as data in a test, not read.
 * expect(citation).toBe('.agent/rules/never-disable-checks.md');
 *
 * // Valid — prose that mentions the substrate.
 * const hint = 'See .agent/rules/index.md.';
 *
 * // Valid — agent-tools (the substrate operator) is exempt.
 */

type MessageId = 'agentSubstratePath' | 'agentSubstrateRead' | 'agentSubstrateUrl';

const AGENT_SUBSTRATE_SEGMENT = /(?:^|\/)\.agent\//u;

const TEST_OR_TOOL_CONFIG_FILE = /\.(?:test|spec|config(?:\.base)?)\.[cm]?[jt]sx?$/u;

// Module specifiers whose imports bind the Node filesystem API.
const FS_MODULE_SOURCES = new Set<string>(['fs', 'node:fs', 'fs/promises', 'node:fs/promises']);

/*
 * Filesystem read entry points. A read is reported only when the call binds to
 * one of these names AND the binding traces to a `node:fs` import (see the
 * fs-import tracking in `create`).
 */
const FS_READ_FUNCTIONS = new Set<string>([
  'readFileSync',
  'readFile',
  'readdirSync',
  'readdir',
  'opendirSync',
  'opendir',
  'existsSync',
  'statSync',
  'stat',
  'lstatSync',
  'lstat',
  'accessSync',
  'access',
  'createReadStream',
  'openSync',
  'open',
  'realpathSync',
  'realpath',
  'readlinkSync',
  'readlink',
]);

function toPosix(value: string): string {
  return value.split(path.sep).join('/');
}

function isExemptOperatorPath(posixPath: string): boolean {
  // agent-tools/ is the only sanctioned operator of the `.agent/` substrate.
  // ESLint supplies the absolute physical path, so a `/agent-tools/` segment is
  // the production signal (the prior `startsWith('agent-tools/')` branch only
  // matched a relative path the file engine never produces).
  return posixPath.includes('/agent-tools/');
}

/** The text of a string or template literal, each interpolation read as a `/`. */
function literalText(node: TSESTree.Node): string | undefined {
  if (node.type === 'Literal') {
    return typeof node.value === 'string' ? node.value : undefined;
  }
  if (node.type === 'TemplateLiteral') {
    return node.quasis.map((quasi) => quasi.value.cooked).join('/');
  }
  return undefined;
}

/** Whether the whole value is a path to the substrate or into it, and no web address. */
function isSubstratePath(text: string): boolean {
  if (/\s/u.test(text) || text.startsWith('http:') || text.startsWith('https:')) return false;
  return text.split('/').includes('.agent');
}

function findSubstrateArg(
  args: readonly TSESTree.CallExpressionArgument[],
): { readonly arg: TSESTree.Node; readonly path: string } | undefined {
  for (const arg of args) {
    const text = literalText(arg);
    if (text !== undefined && AGENT_SUBSTRATE_SEGMENT.test(text)) return { arg, path: text };
  }
  return undefined;
}

const noAgentSubstrateAccessRule: RuleWithReappraisingMessages<MessageId> = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Forbid application code from depending on the `.agent/` knowledge substrate, by a path held in product code or by a direct access. `.agent/` is the agent operating substrate, outside the application dependency boundary; only agent-tools/ may operate on it. Absolute, no allowlist.',
    },
    schema: [],
    messages: {
      agentSubstratePath: createMessage({
        prohibition:
          'Product code must not hold a path into the `.agent/` knowledge substrate ("{{path}}").',
        reappraisal:
          'That folder is agent knowledge: it moves, and the app sits outside it, so an app does not depend on it, to read or to write. Keep the data with the app, or take the path as an argument.',
      }),
      agentSubstrateRead: createMessage({
        prohibition:
          'Application code must not read the `.agent/` knowledge substrate (path literal "{{path}}").',
        reappraisal:
          'The `.agent/` tree is shared, mutable, relocatable agent knowledge, not application input — reading it asserts configuration instead of proving behaviour. Build fixture data in the workspace itself (e.g. a mkdtemp fixture); only agent-tools/ operates on the substrate. See .agent/directives/testing-strategy.md.',
      }),
      agentSubstrateUrl: createMessage({
        prohibition:
          'Application code must not construct a URL into the `.agent/` knowledge substrate (path literal "{{path}}").',
        reappraisal:
          'Constructing a `.agent/` URL is reaching across the application boundary into agent knowledge. Use a workspace-local fixture instead; only agent-tools/ operates on the substrate. See .agent/directives/testing-strategy.md.',
      }),
    },
  },
  create(context) {
    const rawFilename = context.physicalFilename ?? context.filename;
    if (!rawFilename) return {};
    const posixPath = toPosix(rawFilename);
    if (isExemptOperatorPath(posixPath)) return {};

    // fs-import bindings local to this file. A read is reported only when its
    // callee binds to one of these — never on a callee-name match alone.
    const fsNamespaceBindings = new Set<string>(); // `import fs`/`import * as fs` from node:fs
    const fsReadBindings = new Set<string>(); // `import { readFileSync } from node:fs`

    // Arguments a direct-access report already covers.
    const reportedArgs = new Set<TSESTree.Node>();

    function reportHeldPath(node: TSESTree.Literal | TSESTree.TemplateLiteral): void {
      if (TEST_OR_TOOL_CONFIG_FILE.test(posixPath) || reportedArgs.has(node)) return;
      const text = literalText(node);
      if (text === undefined || !isSubstratePath(text)) return;
      context.report({ node, messageId: 'agentSubstratePath', data: { path: text } });
    }

    function isFsRead(callee: TSESTree.Node): boolean {
      if (callee.type === 'Identifier') {
        return fsReadBindings.has(callee.name);
      }
      return (
        callee.type === 'MemberExpression' &&
        callee.object.type === 'Identifier' &&
        fsNamespaceBindings.has(callee.object.name) &&
        callee.property.type === 'Identifier' &&
        FS_READ_FUNCTIONS.has(callee.property.name)
      );
    }

    return {
      ImportDeclaration(node) {
        if (typeof node.source.value !== 'string' || !FS_MODULE_SOURCES.has(node.source.value)) {
          return;
        }
        for (const spec of node.specifiers) {
          if (spec.type === 'ImportDefaultSpecifier' || spec.type === 'ImportNamespaceSpecifier') {
            fsNamespaceBindings.add(spec.local.name);
          } else if (
            spec.type === 'ImportSpecifier' &&
            spec.imported.type === 'Identifier' &&
            FS_READ_FUNCTIONS.has(spec.imported.name)
          ) {
            fsReadBindings.add(spec.local.name);
          }
        }
      },

      Literal: reportHeldPath,
      TemplateLiteral: reportHeldPath,

      NewExpression(node) {
        if (node.callee.type !== 'Identifier' || node.callee.name !== 'URL') return;
        const found = findSubstrateArg(node.arguments);
        if (found === undefined) return;
        reportedArgs.add(found.arg);
        context.report({ node, messageId: 'agentSubstrateUrl', data: { path: found.path } });
      },

      CallExpression(node) {
        if (!isFsRead(node.callee)) return;
        const found = findSubstrateArg(node.arguments);
        if (found === undefined) return;
        reportedArgs.add(found.arg);
        context.report({ node, messageId: 'agentSubstrateRead', data: { path: found.path } });
      },
    };
  },
};

export { noAgentSubstrateAccessRule };
