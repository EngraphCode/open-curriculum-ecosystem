The work plan isn't closed: I can't find it. The working directory, `<workspace>`, has no files or commits that I can see, and searching the home folder above it for plan files found nothing. I haven't changed anything.

**What I need from you**
- The path to the plan, or to the repository that holds it.
- The pull request link or number.

**What has to be true before it can be `done`**

A merged pull request and a passing proof aren't enough by themselves under the plan rules:

1. **Independent review:** a reviewer who did none of the work checks every criterion, running its proof exactly as written. This is recorded on the pull request, not in the plan. If that has already happened, point me to it.
2. **No loose ends:** no job card under the plan is still open. Any issue noted along the way has been done, placed in a plan or dropped.

**What I'll change then**
- **If every criterion is met:** I'll set `state: done` and leave the criteria, their proofs and the file's location as they are. The change is then staged and checked with `pnpm agent-tools:plans` before it's committed. This session has no shell or edit tool, so those steps need a session that does.
- **If one is missed:** the plan stays open until that criterion is met, a reviewer independent of the work agrees to loosen it, or the work is formally stopped. If you approved that criterion, loosening it or stopping with it unmet is your decision.

If this was also the last open work plan under its delivery plan, that plan may be ready to close too. That is a separate step, where its Coordinator records what the work achieved and whether to continue, reshape or stop.
