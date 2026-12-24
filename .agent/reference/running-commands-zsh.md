# Running commands: zsh

Read this before you write or run a shell command. The other parts: [writing the command](running-commands-writing-the-command.md), [macOS and single tools](running-commands-macos-and-single-tools.md), [reading the outcome](running-commands-reading-the-outcome.md). Dated facts about shells and tools are in [Shell and tooling gotchas](shell-and-tooling-gotchas.md).

An item marked "once" rests on one source: weigh it as an observation.

- Agent shells often run zsh. Never name a variable `status`, `path`, `argv`, `options`, `cdpath` or `GID`: they are special to zsh. `status` is read-only, so assigning it fails; `path` is tied to `PATH`, so assigning it causes a run of "command not found"; `GID` is the process's own group, so assigning an identifier to it fails, with "bad math expression" or "failed to change group ID". Use names such as `rc` or `code`, also in documented snippets.
- zsh does not split an unquoted variable into words. A list of files or ids in one string, joined by spaces or newlines, reaches a command as one argument, `for id in $IDS` runs once with the whole string, and `set -- $var` yields one argument. The command may fail, register one mangled name, or search a wrong path and look like a true negative. Write the items out, split with `${=var}`, or put a `while read` loop in a script file, if you have a tool that writes files, and run that file by one plain command. Pass paths to git with `--pathspec-from-file`.
- Do not write a zsh expansion with a flag in brackets, such as `${(f)name}`, in a command. Claude Code's built-in check on removals stops about one in four commands that hold such a form, even ones that only read: 26 of 101 calls over six days in December 2026, against 2 of the 45,027 calls that held neither this form nor `${=name}`. What decides it was not found. In a main session the person is asked, and the agent stands still until somebody answers. Use one of the ways in the item above: none of 272 calls that held `${=name}` was stopped.
- Do not put a command that the check has stopped into a script to get past it. If it removes nothing, send it once more in plain words that bash and zsh both read; if a person, a deny rule or a hook has refused it, it stays refused. If it removes something, it waits for a person.
- Hold a reused command in a shell function that passes its arguments on, not in a variable: zsh takes the whole string as the command's name, and the call fails. (once, 2026-09)
- Brace every variable that a colon follows: `${b}:refs/...`. zsh reads `$b:refs` as `$b:r`, a modifier, and corrupts the refspec. (once, 2026-10)
- Quote any word that begins with `=`, such as `'=https'` or a separator line of equals signs, or emit the separator with printf. zsh expands `echo ==label` or `--proto =https` as a command lookup, and the failure ends the rest of the chain.
- Quote paths that contain square brackets, such as dynamic route folders, and globs meant for a tool, such as `--include='*.ts'`.
- Write a glob that the shell should expand literally in the command: zsh does not expand a glob held in a variable. (once, 2026-06)
- Do not put a backslash before `>` inside `[` test brackets; zsh misparses it. Use another comparison form.
- zsh arrays start at index 1, so a script with bash habits silently processes the wrong items. (once, 2026-09)
- zsh has no `local -n` namerefs: write the value out, or put the work in a script file. (once, 2026-06)
- Quote the patterns in a command that you give a person to paste into zsh, or run it yourself and report the output. (once, 2026-11)
