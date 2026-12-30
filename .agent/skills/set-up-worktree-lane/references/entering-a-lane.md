# Set Up Worktree Lane: entering a lane

Read this before the first act in a lane, when a command prints `Shell cwd was reset`, and when a lane was cut from the wrong
base. Part of [the `set-up-worktree-lane` skill](../SKILL-CANONICAL.md).

## Make the worktree yourself

- **Cut it as step 1 says,** in `.claude/worktrees/<lane>` and from a freshly fetched `origin/<base>`. Never let `EnterWorktree`
  or `claude --worktree` make it: with `worktree.baseRef` at `"head"` in any settings layer, the branch starts from whatever the
  primary checkout holds, and another branch's commits ride under your story.
- **Where lanes live is the human engineer's to decide.** Git and every check tool of the root leave that folder alone, and a new
  check tool of the root has to leave it alone too. A detached or read-only worktree is no lane.
- **Where the lane is known before the session,** cut, install and build first, then start the session in it with
  `cd <path> && claude`.
- **Cut every branch with `--no-track`,** for `git switch --no-track -c <branch> origin/<base>` as for `git worktree add`: no branch
  but the default has the default branch as its upstream, since a plain push or pull on such a branch acts on the default. Mend
  one that has it with `git branch --unset-upstream <branch>`.
- **A lane cut from the wrong base goes forward.** Cut a new branch from the right base, bring your commits across, check it with
  `git merge-base --is-ancestor`, and open a successor to its pull request. The old branch then goes by
  [leaving a worktree](leaving-a-worktree.md).

## Be in the worktree that you work in

Before the first act in a lane, move the session into its worktree, by starting there or by `EnterWorktree` with `path`, and never
by `cd`. This page is the project's instruction to do so, which that tool asks for. Otherwise commands and edits land in the
primary checkout, which everybody shares.

- **Entering a path under `.claude/worktrees/` asks nobody.** A path outside it prompts, whatever the permission rules say. From
  inside a lane, leave with `ExitWorktree` before you enter a worktree that lies elsewhere.
- **`Shell cwd was reset` means that you are not in it:** stop, and enter. A single command elsewhere runs in a subshell,
  `( cd <path> && <command> )`.
- **Held fast in the primary checkout?** Leave it by `EnterWorktree` with the path of a worktree that exists.
- **You cannot see a prompt that a person is shown.** That a call went smoothly does not prove that it asks nobody: take that from the
  maker's documentation.
- **In a worktree that was made for you, or for an agent that you start,** read its `HEAD` against the base that you meant before the
  first edit, and keep every path relative to that worktree.
- **A lane can seem to have a dependency that it lacks:** Node looks on upwards, into the primary checkout's `node_modules`. Only CI's
  fresh install proves that a dependency is declared.
- **Scratch output and error logs** go into the session's scratch folder, never under `.agent/state/collaboration/`.
- **Inside, give one plain command a call, with literal values,** and nothing aimed at the primary checkout: the platform refuses a
  value worked out as the command runs (`$(…)`, `$PPID`), `env VAR=… <command>`, `git -C` into the primary, and an edit of a file
  there. Put only a harmless command that was refused for its form in a script. Edit files with the editing tool, and never by
  a script.
- **A worktree of another repository is worked from outside,** with `git -C` and whole paths. The Coordinator stays in the primary
  checkout, and reads lanes in the same way.
- **Messages and claims stay in the primary checkout's coordination home.** `comms send` finds it. Give every other
  collaboration command the primary's path (`--comms-dir`, `--active`): a relative path lands in the lane, where nobody reads it.
- **Three settings do not help, and are not proposed again:** the worktree in `additionalDirectories`, `EnterWorktree` in the
  allowed list, and `worktree.baseRef`. Read [the maker's documentation](https://code.claude.com/docs/en/worktrees) again at a new
  major version, or when what you see differs.

## Watches, before and after you move

A watch keeps the folder in which it was started, and a move can end it.

- **After every move, look at each watch yourself,** and start again what died, from where you are now. Never leave the lane and
  come back to start one.
- **In the primary checkout** a watch begins with `cd <primary> || exit 1`. **In a lane** it is two literal lines: `cd <worktree> ||
  exit 1`, then one command with literal arguments. Name the time-limit program as it is on this computer (`timeout` or
  `gtimeout`), and write `--supervisor-pid` as a number. Read that number first, in a call of its own: it is the name of the file
  `~/.claude/sessions/<pid>.json` whose `sessionId` is your session's.
- **When a session is restored,** it is back in the primary checkout and every watch is gone: start them before you read messages.

## A branch in a worktree that you keep

A worktree of your own that is done can take a new branch, at no cost for an install. Commit your own changed files first; if one
is not yours, do not switch. Build `agent-tools` again afterwards.
