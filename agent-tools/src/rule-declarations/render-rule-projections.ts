/**
 * Render the projections of rule declarations: the rules index and the two adapter
 * surfaces. Each projection is a pure function of the declarations, so `portability:fix`
 * writes what `portability:check` recomputes and neither is ever edited by hand
 * (`compute-dont-hope`).
 *
 * The shapes follow each platform's documented contract (read 2026-09-13):
 *
 * - Claude Code, a rule without globs: a line of the one list, `.claude/rules/_every-session.md`.
 *   The platform puts a heading of its own above each file it loads, so a file for each of
 *   these rules would cost every session and every started agent a heading a rule.
 * - Claude Code, a rule with globs (`.claude/rules/<rule>.md`): path-scoped by a `paths`
 *   LIST above a plain pointer, in a code span. Never an `@`
 *   import: measured on 2026-09-14 (two headless runs from a detached worktree, one a control
 *   that read no file), an `@` import inside a path-scoped rule expands at launch, so every
 *   scoped rule's canonical body would load at start, the opposite of what scoping is for;
 *   the plain pointer is read on demand when the scope matches, as the platform documents.
 * - `.agents/rules/<rule>.md`: a plain pointer for every rule.
 * - `RULES_INDEX.md`: the discoverability index for platforms that load nothing else, one
 *   compact row per rule in name order, the trigger token in a code span so a glob inside it
 *   never reads as markdown emphasis.
 *
 * The two adapter directories and the index are wholly generated outputs: nothing else lives
 * on them, so a regular file there that no declaration renders is stale and `--fix` removes
 * it; a link, directory or special entry there is refused, never removed
 * (`validators/portability/rule-projection-fs.ts`).
 *
 * @packageDocumentation
 */

import { stringify } from 'yaml';

import { FRONTMATTER_FENCE_LINE } from './frontmatter-lines.js';
import type { RuleDeclaration } from './rule-declaration.js';
import { compareRuleNames } from './rule-name.js';

/** One generated file: its repo-relative path and full text. */
export interface RuleProjection {
  readonly path: string;
  readonly text: string;
}

/** The index file's first line; the rest of its prose is fixed below. */
export const RULES_INDEX_HEADING = '# Rules Index';

/** Repo-relative path of the rules index. */
export const RULES_INDEX_PATH = 'RULES_INDEX.md';

/**
 * Repo-relative path of the list of the rules that every Claude Code session loads. No rule
 * can have this name: a rule's name begins with a letter or a digit (`rule-name.ts`).
 */
const CLAUDE_RULES_LIST_PATH = '.claude/rules/_every-session.md';

const RULES_INDEX_PROSE = [
  'Canonical, platform-independent enumeration of the repository rules — the',
  'discoverability surface for agents and humans, and the project-doc resolution',
  'path for platforms (such as Codex) that do not auto-load `.agent/rules/`.',
  '',
  'Before substantive work, read and apply every _relevant_ canonical rule below:',
  'every `core` row (always loaded; its trigger cell is an em dash) plus every',
  "`situational` row whose trigger matches the session's work — a situational rule",
  "loads at its trigger's moment. A trigger is `surface:<name or glob>` (a file",
  "surface; the rule's own frontmatter `globs` name the patterns, and the Claude",
  'adapter scopes by them), `tool:<name>` (a tool call or command class),',
  '`session:<shape>` (a session shape known at bootstrap) or `ceremony:<step>` (a',
  'named workflow step), with an optional gloss after ` — `. Treat the rules as',
  'behavioural modifiers for the session; follow any pointer a rule makes before',
  "acting in the affected area. This file is generated from the rules' frontmatter",
  'by `pnpm portability:fix` and recomputed by `pnpm portability:check`; never edit',
  'it by hand.',
  '',
  '| Rule | Classification | Trigger / Loading Signal |',
  '| ---- | -------------- | ------------------------ |',
];

const NO_TRIGGER = '—';
const FENCE = `${FRONTMATTER_FENCE_LINE}\n`;

function pointer(declaration: RuleDeclaration): string {
  return `Read and follow \`.agent/rules/${declaration.name}.md\`.\n`;
}

function globsOf(declaration: RuleDeclaration): readonly string[] {
  return declaration.classification === 'core' ? [] : declaration.globs;
}

function inNameOrder(declarations: readonly RuleDeclaration[]): readonly RuleDeclaration[] {
  return [...declarations].sort((left, right) => compareRuleNames(left.name, right.name));
}

/**
 * Render the Claude Code rule files: one list of every rule without globs, then a file for
 * each rule with globs.
 *
 * @param declarations - The declarations, in any order; the list is rendered in name order.
 * @returns The files, path-keyed, the list first.
 */
export function renderClaudeRules(
  declarations: readonly RuleDeclaration[],
): readonly RuleProjection[] {
  const listed = inNameOrder(declarations)
    .filter((declaration) => globsOf(declaration).length === 0)
    .map((declaration) => `- \`.agent/rules/${declaration.name}.md\``);
  const scoped = declarations
    .filter((declaration) => globsOf(declaration).length > 0)
    .map((declaration) => ({
      path: `.claude/rules/${declaration.name}.md`,
      text: renderScopedClaudeRule(declaration),
    }));
  const text = `${['Read and follow each of these:', '', ...listed].join('\n')}\n`;
  return [{ path: CLAUDE_RULES_LIST_PATH, text }, ...scoped];
}

function renderScopedClaudeRule(declaration: RuleDeclaration): string {
  const paths = [...globsOf(declaration)];
  return `${FENCE}${stringify({ paths }, { lineWidth: 0 })}${FENCE}\n${pointer(declaration)}`;
}

/**
 * Render the `.agents/` rule adapter for a declaration: always a plain pointer.
 *
 * @param declaration - The rule declaration.
 * @returns The adapter file text.
 */
export function renderAgentsRuleAdapter(declaration: RuleDeclaration): string {
  return pointer(declaration);
}

/**
 * Render the rules index for a set of declarations.
 *
 * @param declarations - The declarations, in any order; rows are rendered in name order.
 * @returns The full `RULES_INDEX.md` text.
 */
export function renderRulesIndex(declarations: readonly RuleDeclaration[]): string {
  const rows = inNameOrder(declarations).map(
    (declaration) =>
      `| \`.agent/rules/${declaration.name}.md\` | ${declaration.classification} | ${
        declaration.classification === 'core' ? NO_TRIGGER : `\`${declaration.trigger}\``
      } |`,
  );
  return `${[RULES_INDEX_HEADING, '', ...RULES_INDEX_PROSE, ...rows].join('\n')}\n`;
}

/**
 * Render every projection of a set of declarations, path-keyed: the index first, then the
 * Claude rule files, then each rule's `.agents` adapter.
 *
 * @param declarations - The declarations.
 * @returns The projections in a stable order.
 */
export function renderRuleProjections(
  declarations: readonly RuleDeclaration[],
): readonly RuleProjection[] {
  const agents = declarations.map((declaration) => ({
    path: `.agents/rules/${declaration.name}.md`,
    text: renderAgentsRuleAdapter(declaration),
  }));
  return [
    { path: RULES_INDEX_PATH, text: renderRulesIndex(declarations) },
    ...renderClaudeRules(declarations),
    ...agents,
  ];
}
