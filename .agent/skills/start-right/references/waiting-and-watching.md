# Start right: waiting and watching

Part of [the `start-right` skill](../SKILL-CANONICAL.md). Read this before you start a watch, a timer, a loop or a wait, and after a compaction, a restart or a gap that you cannot explain.

## Wait with the host's monitor

**No wait goes without a deadline.** A wait loop with none ran for hours, because the line it waited for never reached the file. **Wait for whatever changes with the host's monitor and a timeout,** never with a loop of your own or a command left in the background: five scripts of our own failed in silence within four days. The Bash guard refuses a loop on `sleep` with no bound, `watch` and `tail -f`.

- **One command that simply ends** may be the host's own background task, where the host tells you of the end: rely on that notice. No script watches, nothing is cut loose in the shell, and you read the output and the exit code. A command whose lines matter while it runs, or that only waits for something else to change, stays on the monitor.
- **A monitor has its longest timeout,** 30 minutes, and is armed again at each expiry while its work goes on. One on a pull request, a review or a CI run reads checks, threads and merge state together, speaks when one changes and on every state that means stuck, and ends at the final state.
- **A poller that prints a stream runs under the monitor too.** A watch that writes only to a file wakes nobody, unless something wakes you to read the file, or you declared when you will. It moves the read position on, so its messages are lost and not late.
- **Where you have no monitor,** wait by your host's own proven notice, never by a poll with no end. Where it has no such notice either, give the wait a limit in time or in rounds, and say so when it runs out. On Codex a single wait is such a limited one, in the foreground, since its relay cannot start an idle agent.
- **An agent that another started never starts a loop without an end.** It waits with the monitor and a time limit or, where it has none or its own page or brief says so, in a foreground call that ends by itself, such as `timeout 170 bash -c 'until <test>; do sleep 10; done'`, made a number of times that it names beforehand. It sets that call's own time limit above the wait, since the shell tool may cut a call off sooner (Claude's Bash tool at two minutes, if none is set). If the host moves the call to the background, as it may after about 180 seconds, it does not end its turn on it, but looks at the result by another such call. If what it waits for has not come after the last one, it says so in its report.
- **Where a script cannot be avoided,** it sets its own paths, locks itself, passes `bash -n` and shows its failures. One needed twice becomes a command of the agent tools.
- Check on a fixed rhythm only what sends no stream.

## Trust a watch only after a sign from it

**A dead watch and a quiet one look the same.** Rely on one only after a positive sign.

- Give each watch at its start a sign that keeps coming (a file whose time moves, a line at intervals, a command that checks it), and look at it before you rely on the watch.
- Run its command once in the foreground first. See it report once before you trust its silence, and try each of its conditions on a real case: an ordinary event, an error, an exit and a timeout.
- It streams, passes errors on with their text, and says why it ended.
- Each sign proves only its own path: a heartbeat its own process, a moved read position that something was read, a delivered message not that it wakes you. Prove waking with a message sent to you that starts a turn with no poll and no prompt. Alone, record that it could not be tried.
- Before it compares two readings, a watch takes out times and ages and reduces runs of spaces to one, or every reading
  looks like a change. A time that is itself what you watch stays in.
- An empty read may be a lost connection or sign-in: stop and say so. An error in the watch is no news of a change.
- List every place that can bring you direction, and not only whether your watcher is green.

## End it

**End a watch after three periods in a row that brought nothing you acted on, a loop after five rounds that did nothing, and all that runs on a timer after an hour with no active work,** but for the timer of a question card that is held until morning or a named time (`putting-a-question.md`): that one stays until it fires. A session with nothing to do once armed its watcher again for ten hours, about twenty turns, and heard nothing.

- A period is one arming, from its start to its expiry; its own start and expiry lines do not count. Whatever brings something to act on sets the count back to nothing. A monitor that you arm again at each expiry has the three periods.
- This ends the message watcher too that is kept for a session that cannot be messaged directly.
- Say once, on the message stream where there is a team, that it stopped, why, what it achieved, and how you can be reached; ask nothing. Arm it again when work that needs it resumes, when another session is known to have joined, or when the human engineer asks. An expiry is no such cue.
- Each loop, timer and repeating prompt names an end that can be reached before it first fires, and a template for one has a field for it. Only the human engineer raises a number, or allows one with no automatic stop, with an end that they then signal.
- It is no loop when it is a single task, a monitor that wakes you only on matching output, or prompts that the human engineer writes.
- Keep the rounds out of tracked files: a committed one reads as a change, and the end is never reached.
- Keep a watch whose news you must act on in time, also when the human engineer asks for less ceremony.

## After a compaction, a restart or a gap

**Read the clock, list what still runs, start only what is missing, and read once what came in the gap.**

- Stop the old watch, by its id, before you start its successor: two that share a read position lose messages. Arm on the host's notice that it ended, not on the watch's own exit line.
- Read from before the gap, or on a first start from before the session began, by `comms list --since`. Then look at the claims and the state again, and answer what was asked in its order.
- Before you raise a question card, start each watch again at its full time, and tell your Coordinator that the card is up. After the card, start what ended meanwhile and read the claim's time back.
- After you move to another worktree, check each watch, and start again what died, from where you are.
