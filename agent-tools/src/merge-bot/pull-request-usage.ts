/**
 * The usage text of `merge-bot pull-request`. Split from
 * `pull-request-args.ts` at the size gate, the seam `merge-args.ts` records
 * for the merge action: the grammar is data (`pull-request-request.ts`) and
 * a parser, what it says to a reader is this file.
 */

export const PULL_REQUEST_USAGE = `merge-bot pull-request <verb> [flags] [--json]
  The bot's writes on a pull request's conversation, and its workflow
  dispatch, each as the BOT under one installation token minted for the
  invocation at the scope that verb needs: the platform record itself says
  an agent did this, never the signed-in human. Replaces the
  token=$(mint) && GH_TOKEN=$token gh … shell idiom, which a worktree's Bash
  guard refuses and which cannot fail fast. Every body or reason file is
  read from disk and sent verbatim; an empty file refuses. The repository is
  the bot identity's (.github/merge-bot.json at the clone's primary
  checkout).

  open --branch <name> --title <text> --body-file <path>
    Opens a DRAFT pull request from <branch> into the repository's default
    branch. Refuses (exit 3) when the remote does not hold the branch or
    when an open pull request already has that head. It never refuses on
    how much is open: the work-in-progress limit gates the start of work,
    and done work gets its pull request. All three flags are REQUIRED.
    --branch is a git branch name in ASCII letters, digits and . _ / -.
    The done line prints how many lanes were already open and the authors
    counted, so a count of zero where work is open shows a login that
    matches nobody. A lane is an open pull request whose head is not a
    coordination/ branch and whose author is in laneAuthors of the
    clone's .github/merge-bot.json, or, with none stated, is git's
    user.name or the clone's own bot (<appSlug>[bot]). Other people's
    pull requests are not counted. After the open it adds the labels
    this clone states in pullRequestLabels of its .github/merge-bot.json,
    if it states any, and only then prints the new number, the URL and
    the labels now on the pull request. If the labelling fails the pull
    request still exists: nothing is printed to stdout, exit is 1, and
    stderr names it.
  comment --pr <n> --body-file <path>
    Posts the file as an issue comment on the pull request's conversation.
    Refuses (exit 3) a file that opens with the local review head (its
    first non-blank line, after any byte-order mark, trimmed): local-review
    posts a local review.
  reply --pr <n> --comment <id> --body-file <path>
    Posts the file as a reply on the review thread the review comment <id>
    (a positive integer) belongs to.
  resolve --pr <n> --thread <node-id>
    Resolves the review thread with that GraphQL node id. Refuses when the
    thread is not on that pull request, or is already resolved.
  ready --pr <n>
    Marks the draft pull request ready for review. Refuses when it is not a
    draft, or is not open.
  request-review --pr <n>
    Asks GitHub's Copilot reviewer for a review of the pull request, so the
    request stands under the bot and not under a person's sign-in. Copilot
    is the only reviewer it asks. Refuses (exit 3) when a Copilot review is
    already pending, or when GitHub declines the request (GitHub's reason
    is printed).
  close --pr <n> --reason-file <path>
    Posts the file as an issue comment, then closes the pull request.
    Refuses before either write when it is not open, or when the file
    opens with the local review head.
  local-review --pr <n> --reviewer <name> --commit <full-id> --file <path>
    Posts a reviewer's report, from a review run off GitHub, as one comment
    the merge tool reads as a local review leg: a first line "Local review
    (agent comment)", the reviewer, "**Reviewed commit:**" with the full sha
    given as --commit, then the report whole. --commit is the commit the
    reviewer read, all forty hex digits, noted when the reading began and
    never taken from HEAD when posting: a mend committed since was not
    read. Commit what the reviewer is to read before the review starts: no
    commit id is true of uncommitted work. Of an earlier commit of the pull
    request the review is posted as that, the done line naming the head
    too; an approval counts only if its content is the same; a change
    request blocks either way.
    Each run posts one comment; the latest by each reviewer speaks. A review
    bound to the head settles a pull request no reviewer on GitHub is asked
    for or reviewing (merge-bot merge), once no review run is live and the
    runs were read in full. A reviewer
    whose latest bound review is CHANGES REQUESTED blocks the merge, and a
    push does not end the block: a later review of the head by the same
    reviewer does. The report ENDS with its one verdict line, from column
    zero: "**Verdict**: APPROVED", "**Verdict**: APPROVED WITH SUGGESTIONS"
    or "**Verdict**: CHANGES REQUESTED"; a reviewer whose template ends
    with a Status line is briefed to end with this line instead.
    --reviewer is a lowercase slug: the kind of agent that wrote the report
    (the type it was started as, such as code-expert or implementer), never
    another's. Any other agent of that kind adds a number (code-expert-2),
    since the later review under a name speaks for that name. Whoever of
    that kind re-reads an earlier review's findings, a fresh agent
    included, keeps that review's name, number included: only that name
    ends its change request.
    Refuses (exit 3), posting nothing, naming what it found: an empty
    report; the home directory, the checkout's absolute root or a
    machine-local path (named by kind); an @ (write a scoped package or a
    doc tag without the sign); a carriage return, a Unicode line or
    paragraph separator, a zero-width character or an HTML comment opener;
    no verdict line last, or a value outside the set; another line with
    the word "verdict" and a member of the set; a comment that would
    not read back as a review of that commit; a pull request that
    is not open, or does not hold the commit. Where GitHub's listing of
    the commits is cut short (it gives 250 at most) and the commit is
    neither in it nor the head, exit is 1 and nothing is posted. What it
    shows is that a report for the commit exists unaltered, posted by
    the bot, not that the reviewer ran or read that commit. Before
    posting, read the report for anything else private: it is posted whole.
  dispatch-workflow --workflow <file-name>
    Dispatches the workflow at .github/workflows/<file-name> on the
    repository's default branch, under a token minted at the
    workflow-dispatch scope (open mints pull-request-work; comment, reply,
    resolve, ready, request-review, close and local-review mint
    pull-request-conversation).
    Refuses (exit 3) a name that is not a plain *.yml or *.yaml basename.

  --pr is a positive integer in every verb that takes it.
  --json puts EXACTLY the outcome object on stdout; diagnostics go to stderr.
  Exit map: 0 done, 1 operational failure (GitHub answered a status other
  than the one expected, the status and its message in the error; or the
  mint, a file read or the network failed), 2 usage, 3 typed refusal.

  Example:
    pnpm agent-tools merge-bot pull-request comment --pr 42 --body-file ./reply.md
`;
