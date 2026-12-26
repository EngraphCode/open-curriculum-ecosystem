# PR Lifecycle: harvesting feedback

Part of [the `pr-lifecycle` skill](../SKILL-CANONICAL.md). Read this each time review feedback is read.

## Phase 3 — Harvest EVERY feedback surface

Read all of these right after opening, after every push, and before you call it ready.

1. **Review threads,** by GraphQL `reviewThreads`: for each, `isResolved`, `path`, every comment's body, and the commit of the review it came from (`pullRequestReview { commit { oid } }` of its first comment). `first: 100` is one page and not all of them. The REST list of comments misses the bots' line comments.
2. **Every review and every comment, whole.** The owner: "never ever filter reviews, ever. That means accepting some noise about exhausted quotas, so be it, better that than missing feedback". No filter by login, state or commit; a narrower read only right after a full one. Read every page: REST gives the oldest first.
   - **Open each review's body to its end,** its folded "suppressed" part and reviews made while it was a draft included. A finding there has no thread, so no open thread and all checks green say nothing about it. "0 new comments" can stand above it.
   - Keep the full id of the commit each review read. A review present is not a review of the head, and a row in the list is not a review until you have read its body.
3. **All checks,** with `gh pr checks`, the outside ones too. The first failure is the root: mend that and not its echoes.
   - Name the failed step (`gh run view <id> --json jobs -q '.jobs[].steps[] | select(.conclusion=="failure")'`) and read that step's log. The end of `--log-failed` can blame a later step.
   - CodeQL alerts are read with `?ref=refs/pull/N/merge`; name the ref in what you report.
   - The check rollup can show a commit status that is out of date. The commit-status API is the truth.
4. **Sonar.** When its gate fails, read the issues themselves (`search_sonar_issues_in_projects` with `pullRequest`) and each place they name. It shows a mend only after the next push. Before you act on a figure or call the tool missing, read [reading Sonar](../../../../../docs/engineering/quality-tooling-mcp-coupling.md#reading-the-service).
5. **The linked ticket's comments,** where there is a ticket: bots can write there.

A thread does not go out of date when its mend is in another file: say where the mend is, and resolve it yourself.
