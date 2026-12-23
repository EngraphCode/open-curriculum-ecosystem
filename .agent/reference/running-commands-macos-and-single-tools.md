# Running commands: macOS and single tools

Read this before you write or run a shell command. The other parts: [writing the command](running-commands-writing-the-command.md), [zsh](running-commands-zsh.md), [reading the outcome](running-commands-reading-the-outcome.md). Dated facts about shells and tools are in [Shell and tooling gotchas](shell-and-tooling-gotchas.md).

An item marked "once" rests on one source: weigh it as an observation.

- On macOS, run `patch` with `-N`, above all in a script or without a terminal: it ignores a patch that is already applied and exits 1. Apple's `patch` (2.0-12u11) defaults to yes at its "Assume -R?" prompt, so re-applying an applied patch reverses it and exits 0; `-t` also reverses it, and `-f` applies it a second time. GNU `patch` defaults to no.
- macOS 27.3 ships `timeout` as `/usr/bin/timeout`. Where an older version lacks it, Homebrew coreutils supplies it as `gtimeout`, so a script for any macOS looks for both. (once, 2026-09)
- macOS ships bash 3.2, and `declare -A` needs bash 4. A script using it can appear to work while its keys are numeric, then fail on other keys. (once, 2026-08)
- The `sh` on macOS is bash 3.2, which cannot parse ordinary `case` patterns inside `$(...)`. Write them with the leading parenthesis, as in `('T '*)`, which old and new shells accept. (once, 2026-12)
- BSD `xargs` has no `-a` option: it refuses it on stderr with exit 1, so a sweep that reads neither looks clean over nothing. (once, 2026-07)
- The rsync that ships with macOS can silently copy nothing for include patterns that work elsewhere. Use a simpler filter and check that the files arrived. (once, 2026-12)
- Anchor rsync excludes with a leading slash, and compare source and destination listings afterwards. An unanchored pattern matches the name at every depth: one meant for a root file also dropped a needed file in a subdirectory. (once, 2026-07)
- To write a timing to a file on macOS, call `/usr/bin/time -o FILE command` by its full path. In zsh, `time` is a word of the shell, and `time -o FILE command` fails with "command not found: -o". (once, 2026-07)
- `gh api` reads only the first page unless you paginate, so a check can miss items. It refuses `--slurp` together with `--jq`: use `--paginate --slurp` and pipe the result to `jq`. Try such a command before you write it into a plan, and where it is also copied in a document, change both copies.
- `gh api` exits 1 on an HTTP error, so a check that expects a 403 stops a script under errexit. Capture with `|| true` and judge by the status line and body, because the exit code cannot tell one refusal from another. (once, 2026-09)
- With `gh api`, send a comment body that starts with `@` using `--raw-field`; `--field` reads a leading `@` as a file name. (once, 2026-09)
- `gh api` has no `--arg` option; that belongs to jq. Inside a `--jq` program, read a value from the environment, such as `env.GITHUB_REPOSITORY`. (once, 2026-09)
- `gh api` has no `--repo` option. Name the repository in the endpoint path. (once, 2026-09)
- Do not branch on a specific exit code through `pnpm --filter`, called directly or by a root script: a tool's 2 or 3 comes back as 1. Read the tool's own output, or run the file directly, for example with `pnpm exec tsx`. A root script that starts its tool with `pnpm -C agent-tools run` gives the tool's own code; `package.json` shows which form a script uses.
- pnpm has been seen to write its own lines to stderr, so redirecting only stdout saves only the tool's lines. (once, 2026-12)
- `pnpm --silent` hides the echo of the root script only. A nested script still prints its start-up line, on stderr with pnpm 12.17.0, so a file that takes both streams carries one extra line. (once, 2026-09)
- Do not point `PNPM_HOME` at another directory for one command. pnpm derives its store location from it, so an install run that way binds the tree's modules to a second store; later runs want to purge and reinstall, and abort without a terminal. Reinstalling with the variable still set repeats the fault; one deliberate install in the default environment cures it. (once, 2026-08)
- A one-off TypeScript script that imports repository modules fails to resolve them when run inline with tsx or from a scratch directory. Here a temporary file does go in the checkout: put it in the package beside the module, run it, and delete it afterwards. (once, 2026-07)
- Vitest path filters and prettier configuration resolve relative to the workspace they are run in, which can mislead. (once, 2026-10)
- `curl -w` with the HTTP code still prints `000` when the transfer fails. A fallback that also prints `000` yields two lines, matches no case, and lets the failure pass as reachable. Capture the output first and normalise it, or check the exit status separately. (once, 2026-08)
- `tr -s '[:space:]'` also collapses newlines. To squeeze only padding, name the space character alone. (once, 2026-08)
- To take a field from the first line of captured output, use one awk: `code=$(printf '%s\n' "$out" | awk 'NR==1{print $2}')`, not `head -1` piped into awk.
