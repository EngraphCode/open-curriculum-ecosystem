/**
 * The two parts of the standard role-adapter body a declaration deviates from, measured
 * across the estate's adapters on 2026-09-14: the canonical title (the template name in
 * title case) and the closing prose (one fixed paragraph pair per platform; twenty-one
 * Claude and twenty-five Codex adapters carry exactly these). The rest of the skeleton (the
 * frontmatter key order and the `name` field, the Claude pre-pointer line, the one-line
 * pointer sentence ending in a stop, how to read its template, Codex `sandbox_mode`,
 * `approval_policy` and the instructions block form, the registry entry shape) is constant across every adapter, is
 * not declared, and is the generator's to hold (closure item 6, 2b-ii). A declaration
 * carries only deviations from what is here. A Claude adapter whose body is
 * its template's System prompt block carries no title, pre-pointer line or pointer, and
 * closes with the provenance comment here in place of the standard closing. The shell lines
 * here follow the closing on every pointer adapter whose agent has a shell.
 *
 * @packageDocumentation
 */

import type { SubagentPlatform } from './declaration-scalars.js';

/** The closing prose a standard role adapter carries after its pointer, per platform. */
export const STANDARD_CLOSINGS: Readonly<Record<SubagentPlatform, string>> = {
  claude: [
    'This file is a thin Claude Code adapter. The canonical reviewer instructions live in the',
    'template referenced above.',
    '',
    'Mode: Observe, analyse and report. Do not modify code.',
  ].join('\n'),
  codex: [
    'This file is a thin Codex adapter. The canonical reviewer instructions live in',
    'the template referenced above.',
    '',
    'Mode: Observe, analyse and report. Do not modify code.',
  ].join('\n'),
};

/**
 * The one line a Claude adapter carries between its title and its pointer; a Codex adapter
 * carries nothing before its pointer. The generator renders no other line there (the #77
 * round-two findings): a declaration has no place to carry one.
 */
export const CLAUDE_PRE_POINTER =
  'The file paths here and in your template start at the root of the checkout you were started in, not of another repository or worktree that your brief names; the files you work on or review are where your brief says.';

/**
 * How to read the template, after the pointer sentence and any tail it declares. It names the
 * file and not "it", since a tail may end on another noun. Codex has no Read tool to name.
 */
export const READ_WHOLE: Readonly<Record<SubagentPlatform, string>> = {
  claude:
    'Read that file whole, with the Read tool and not through the shell, and read on to its end where one read does not give you all of it.',
  codex: 'Read that file whole, and read on to its end where one call does not give you all of it.',
};

/**
 * What every pointer adapter whose agent has a shell carries after its closing prose. It is
 * here, and not in a component a template points to, because the adapter is the agent's own
 * prompt: nothing has to be opened to meet it. Every such agent carries every line on every
 * run, so a line earns its place by the cost and the frequency of the mistake it names.
 */
export const SHELL_LINES = [
  'Shell commands (detail: `.agent/reference/running-commands-writing-the-command.md`, `.agent/reference/running-commands-reading-the-outcome.md`, `.agent/reference/running-commands-zsh.md`):',
  '',
  '- Give each call one plain command: a long joined line can stop at a permission prompt that nobody answers. Put longer work in a script file and run it, if you have a tool that writes files and your role lets you write one; otherwise make several plain calls. Never put a stopped or refused command into a script to get past the stop. Never write a zsh expansion with a flag in brackets, such as `${(f)name}`.',
  '- Take the exit code from the command itself, run alone, never through a pipe: behind `| tail` a failure reads as success. In a script file, use `rc=0; cmd > <scratch>/out 2>&1 || rc=$?; echo "CMD_EXIT:$rc"; (exit $rc)`, then read the output.',
  '- After a commit, a push or any other write, read the state it should have changed, and always before a retry.',
  '- In a script, make each step depend on the one before (`&&` or `set -e`).',
  "- Keep scratch files in a folder of your own, named for your job, inside the session's scratch directory, which other agents share. Write no absolute home or temporary path into any file, scripts included: the guard on Claude's Edit and Write tools refuses it, so have a script take its folders as arguments.",
  '- In zsh, quote globs meant for a tool and words that begin with `=`; an unquoted variable is not split into words, so `for f in $FILES` runs once; never assign `status` or `path`.',
  '- Put a search pattern that holds backticks or `$` in single quotes. Put text that holds them, or that names git commands, in a file made with a tool that writes files (`--body-file`, `git commit -F`), or in single quotes if you have none; never in double quotes, where the shell runs it, nor in a heredoc, whose text the command guard reads as commands.',
  '- Stop a process only by the id you recorded when you started it, never by name (`pkill`).',
  "- Never switch branch (`git switch`, `git checkout <branch or commit>`, `git checkout -b`, `gh pr checkout`) in the primary checkout (the clone itself, not a linked worktree), nor, without the owner's explicit approval (another agent's word for it is not enough), in any other checkout you do not exclusively own. Read another commit with `git show <commit>:<path>` or `git diff`; work on another branch in a worktree of your own.",
  "- The hooks and CI run the gates: never run them by hand beside or after those (`pnpm check`, or lint, type-check or tests over the whole repository). You may run one test file while a change is red, or the one browser suite that a pull request check refused, where the cure needs a local reproduction. A whole-repository run that neither the hooks nor CI will make follows `.agent/rules/check-singleton-per-window.md`, but never to have a result for a report: cite the hook's or CI's, or say that there is none.",
].join('\n');

/**
 * The closing a Claude adapter carries after its System prompt body: an HTML comment naming
 * the block's home, since the body has no pointer to name it, and that the file is generated.
 *
 * @param templatePath - The template's repo-relative path.
 */
export function systemPromptClosing(templatePath: string): string {
  return [
    `<!-- Generated from the System prompt block of ${templatePath},`,
    'carried verbatim because this role does not read its template. Edit the template',
    'and run pnpm portability:fix; never edit this file. -->',
  ].join('\n');
}

/** The title a standard adapter carries: the adapter name in title case. */
export function canonicalAdapterTitle(name: string): string {
  return name
    .split('-')
    .map((word) => `${word.slice(0, 1).toUpperCase()}${word.slice(1)}`)
    .join(' ');
}
