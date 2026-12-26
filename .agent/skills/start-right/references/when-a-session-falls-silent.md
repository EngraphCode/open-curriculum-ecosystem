# Start right: when another session falls silent

Part of [the `start-right` skill](../SKILL-CANONICAL.md). Read this before you say, act as if or tell anybody that another session is gone. A false report frees claims that are in use, two sessions then work on one tree, and the next true report is not believed.

1. **Look first:** at its worktree if it is on this computer, then at its recent commits, pull requests and unanswered messages. Look for commits of the last fifteen minutes by its name or session prefix in the messages, never with `--author`: the author is the person. Any sign of life means a question to it, and no report.
2. **Rule out a silence that was announced:** a handover between coordinators, a run of commits, a wait for reviewers, a pause by the human engineer.
3. **When every session falls silent at once, suspect the computer first:** its sleep, a restart, the clock or the message store. On a Mac, `sysctl kern.sleeptime kern.waketime kern.boottime` shows the first two. Announce nobody's end. Under heavy load, silence is reported too often.
4. **Ask it once.** Ten minutes of silence allow the question and settle nothing. Wait four minutes at most for the answer. Only then announce that it is gone.

- **Heartbeats with nothing else for two intervals, and no reply,** are treated the same way, a coordinator's too: one that owes an answer shows that it lives by a ruling or a reply, within a few hours, and not by its heartbeat. Every session also looks at the coordinator's watcher each time it reads the messages, and not only when it suspects something.
- **Let a tool work out the length of a silence,** UTC to UTC: `comms peer-liveness`, or `date -u` against the time of the last message. Read the replies from the stored messages. "Retired" in a tool's output is an age and not a finding.

## Its claims and its work

- A claim that has a handover record goes to the session that the record names. Where it names none, the coordinator gives it out; only where there is no coordinator do you take it up, after reading the record. Where the record says that the human engineer paused that session, the claim stays with it. A claim without a record goes to the coordinator. One kept for a named successor waits for it, or until the time that it is kept for ends.
- Where a session has gone silent past its own rhythm, declare a time, what will be done then, and that the work stays that session's. Then do it, without touching its worktree, branch or claim.

## Where the silent one is the one that routes

- **A Coordinator:** tell the Lead, else another Coordinator, who tells the human engineer. With neither, tell the human engineer.
- **The Lead:** the human engineer is told once, a quarter of an hour after a second message to the Lead, by a session with nothing else to do. It is one push notification, a statement and no question. With no such tool, write it on the pull request, and say there that no push was sent.
