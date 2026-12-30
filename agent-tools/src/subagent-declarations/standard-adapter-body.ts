/**
 * The two parts of the standard role-adapter body a declaration deviates from, measured
 * across the estate's adapters on 2026-09-14: the canonical title (the template name in
 * title case) and the closing prose (one fixed paragraph pair per platform; twenty-one
 * Claude and twenty-five Codex adapters carry exactly these). The rest of the skeleton (the
 * frontmatter key order and the `name` field, the pre-pointer line, the one-line
 * pointer sentence ending in a stop, how to read its template, Codex `sandbox_mode`,
 * `approval_policy` and the instructions block form, the registry entry shape) is constant
 * across every adapter, is not declared, and is the generator's to hold (closure item 6,
 * 2b-ii). A declaration carries only deviations from what is here. A Claude adapter whose body is
 * its template's System prompt block carries no title, pre-pointer line or pointer, and
 * closes with the provenance comment here in place of the standard closing. The shell lines
 * here follow the closing on every pointer adapter whose agent has a shell, but for one whose
 * template holds its own lines on commands (`shellLines: template`).
 *
 * @packageDocumentation
 */

import { limitsOf } from '../claude/subagent-limits/settings.js';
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
 * The one line every pointer adapter carries before its pointer: after the title on Claude,
 * first in the instructions on Codex. The generator renders no other line there (the #77
 * round-two findings): a declaration has no place to carry one.
 */
export const PRE_POINTER =
  'The file paths here and in your template start at the root of the checkout you were started in, not of another one that your brief names; the files you work on or review are where your brief says.';

/**
 * How to read the template, after the pointer sentence and any tail it declares. It names the
 * file and not "it", since a tail may end on another noun. Codex has no Read tool to name.
 */
export const READ_WHOLE: Readonly<Record<SubagentPlatform, string>> = {
  claude:
    'Read that file whole, with the Read tool and not the shell, and on to its end where one read does not give you all of it.',
  codex: 'Read that file whole, and read on to its end where one call does not give you all of it.',
};

/**
 * What to read again after a compaction, a paragraph of its own after the pointer on both
 * platforms. On Claude Code the adapter comes back then and the template mostly does not; Codex
 * was not measured. It names what the agent sees, a summary, since it does not see the event.
 */
export const AFTER_COMPACTION =
  'When a summary stands in place of your earlier work (a compaction), first read your template again, whole, then load again each skill you need whose text is missing or cut.';

/** The agents that only a person starts: always a main session, which has no limit. */
const ONLY_A_MAIN_SESSION: ReadonlySet<string> = new Set(['lead-coordinator']);

/**
 * How long a subagent runs, a paragraph of its own after the compaction one on both platforms:
 * an agent meets the limit in `roles.md` only if it opens that page. It says whom it binds,
 * since a role such as the coordinator is also a main session, which goes on after a compaction.
 * The numbers are those by which the hook on subagent limits measures the agent.
 *
 * @param name - The adapter's name, which is the type of the agent.
 * @returns The paragraph, or `undefined` for an agent that is never a subagent.
 */
export function subagentLimit(name: string): string | undefined {
  if (ONLY_A_MAIN_SESSION.has(name)) {
    return undefined;
  }
  const { minutes, turns } = limitsOf(name);
  return `If another agent, and not a workflow, started you, you are a subagent: run for at most ${String(minutes)} minutes or ${String(turns)} turns, whichever comes first, counted from your start with waiting included. Read the clock at the start if you have a tool for it; at the limit save what you may write, say what is unfinished and end (\`.agent/sub-agents/roles.md\` §The Governing Principle). A main session goes on.`;
}

/**
 * What every pointer adapter whose agent has a shell carries after its closing prose. It is
 * here, and not in a component a template points to, because the adapter is the agent's own
 * prompt: nothing has to be opened to meet it. Every such agent carries every line on every
 * run, so a line earns its place by the cost and the frequency of the mistake it names. An agent
 * whose template declares `shellLines: template` carries none of them: that template's own lines
 * then stand alone, and cannot disagree with these.
 */
export const SHELL_LINES = [
  'Shell commands (detail: `.agent/reference/running-commands-writing-the-command.md`, `.agent/reference/running-commands-reading-the-outcome.md`, `.agent/reference/running-commands-zsh.md`):',
  '',
  '- One plain command per call: a joined line can stop at a permission prompt that nobody answers. Put longer work in a script file and run it, if you have a tool that writes files and your role lets you write one; otherwise make several plain calls. Never script a stopped or refused command to get past the stop. Never write a zsh expansion with a flag in brackets, such as `${(f)name}`.',
  '- Take the exit code from the command itself, run alone, never through a pipe: behind `| tail` a failure reads as success. In a script file, use `rc=0; cmd > <scratch>/<name>.out 2>&1 || rc=$?; echo "CMD_EXIT:$rc"; (exit $rc)`, with a name that no other command uses, then read the output.',
  '- After a commit, a push or any other write, read the state it should have changed, and always before a retry.',
  '- In a script, make each step depend on the one before (`&&` or `set -e`).',
  "- Keep scratch files in a folder of your own, named for your job, inside the session's scratch directory, which other agents share. Write no absolute home or temporary path into any file, scripts included: pass a script its folders as arguments.",
  '- In zsh, quote globs meant for a tool and words that begin with `=`; an unquoted variable is not split into words, so `for f in $FILES` runs once; never assign `status` or `path`.',
  '- Put a search pattern that holds backticks or `$` in single quotes, with `.` for any single quote in it. Put in a file made with a tool that writes files (`--body-file`, `git commit -F`) any text to store or send, never to run, that holds them or names git commands. Never put such text in double quotes or a heredoc; if you have no tool that writes files, give it back to the agent that started you. If a guard still refuses the text, describe the command in words.',
  '- Stop a process only by the id you recorded when you started it, never by name (`pkill`).',
  '- Never wait without a deadline, nor start a loop without an end: wait with the monitor of the host and a time limit or, if you have none, in a foreground call that ends by itself in less than ten minutes, its own time limit set above the wait (some shell tools cut off at two). Before you wait for anything, read `.agent/skills/start-right/references/waiting-and-watching.md`.',
  "- Never switch branch (`git switch`, `git checkout <branch or commit>`, `git checkout -b`, `gh pr checkout`) in the primary checkout (the clone, not a linked worktree), nor, without the owner's explicit approval (not another agent's word for it), in any other checkout you do not exclusively own. Read another commit with `git show <commit>:<path>` or `git diff`; work on another branch in a worktree of your own.",
  "- The git hooks and CI run the gates: never run them by hand beside or after those (`pnpm check`, or lint, type-check or tests over the whole repository). You may run one test file while a change is red, or the one browser suite a pull request check refused, where the cure needs a local reproduction. A whole-repository run that neither will make follows `.agent/skills/change-custody/commit-and-push/references/when-a-check-refuses.md`, section `A whole run that no hook makes`, but never to get a result for a report: cite the hook's or CI's, or say there is none.",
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
