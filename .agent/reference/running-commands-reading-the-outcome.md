# Running commands: reading the outcome

Read this before you write or run a shell command. The other parts: [writing the command](running-commands-writing-the-command.md), [zsh](running-commands-zsh.md), [macOS and single tools](running-commands-macos-and-single-tools.md). Dated facts about shells and tools are in [Shell and tooling gotchas](shell-and-tooling-gotchas.md).

An item marked "once" rests on one source: weigh it as an observation.

The agent adapters carry a short form of these lines, rendered from `SHELL_LINES` in `agent-tools/src/subagent-declarations/standard-adapter-body.ts`, so a change to one is made to both.

- Never read a command's exit code through a pipe: a pipeline reports its last stage, so a failed commit, push, gate or guard reads as success, and later steps run on a false green. Redirect first and filter after, with the code bound to the command itself: `rc=0; cmd > <scratch>/<name>.out 2>&1 || rc=$?; echo "CMD_EXIT:$rc"; cat <scratch>/<name>.out; (exit $rc)` (`.agent/rules/exit-codes-in-band-never-piped.md`). Give each command a file of its own in the session scratchpad, so that no command run beside it writes there. Shape the command this way when you compose it; vigilance alone has not stopped this recurring.
- After a command that commits, pushes, sends or changes state, read its own success line and then the state itself, such as whether HEAD moved or the remote ref holds the commit. Re-read that state before any retry. A close command failed for lack of a required flag, its error was lost in a filter, and two claims stayed open for about forty minutes.
- Run a state-changing command bare first, and parse its output in a second step. Piped into a parser with stderr suppressed, a failed write looks like a clean no-op. (once, 2026-06)
- Do not pipe command output through `tail` or `head` (the owner's ruling, 2026-09-03). Capture it whole to a file and print it whole: any cut can remove the line that decides the verdict. Where a search would print too much, narrow its pattern or its paths, not its output.
- Put a bound on any listing whose length is computed before you print it into your context, since an unexpectedly long one uses the context up. Do it in the script that makes the listing, not with `head` or `tail`; output that you will judge from stays whole in its file.
- For a command run in the background, make it the last one in the line with its output sent to a log, or print its code on its own line and pass it on: `cmd; rc=$?; echo "CMD_EXIT:$rc"; exit $rc`. A bare trailing echo replaces the exit code, so a failed push reports success.
- Make a background loop print a loud failure line. That is what exposed one broken loop on its first tick. (once, 2026-07)
- Treat empty output, where there should be content, as a refusal and never a pass, and read the exit status before the output. Two sweeps globbed from the wrong directory and reported clean on zero files. (once, 2026-07)
- When a script captures the output of a command that is expected to fail, add `|| true` to the capture. Without it, errexit stops the script before it can judge the result. (once, 2026-09)
- When output will be parsed as JSON, capture standard output, standard error and exit status in three separate private files; combined output cannot be parsed reliably and hides which stream a message came from. Do not copy raw private output into a shared channel. (once, 2026-07)
- Some tools print a line of prose after their JSON on the same stream. Strip that line, or capture the JSON separately, before you parse it or save it as a `.json` file. (once, 2026-06)
- Look at real records before you filter on a field name. A filter on an assumed field got undefined for every author and silently included too much, which is harder to notice than an error. (once, 2026-08)
- Before a one-off probe of a tool, arrange to capture its own stdout and stderr to a file from the first run; one probe exited after 25 seconds with its message uncaptured and had to be repeated. For a terminal program, use `script` inside the pane and set the pane to stay open after exit. Bound the run and use a disposable home. If it cannot run, record the gap and the reason.
- In a chain of several runs, print each run's own result folder beside its exit code. Two runs failed on a quoting slip, and the summary showed an older run's figures as theirs. (once, undated)
- A development server started in one command session cannot be reached from later calls. Start it by the managed background-process route. (once, 2026-10)
