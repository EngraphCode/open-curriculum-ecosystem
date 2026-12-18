import { QUIET_WINDOW_MS } from '../pr-watch/reviewer-legs.js';
import { SETTLEMENT_WAIT_STATES } from './merge-decision.js';

/**
 * The `merge-bot merge` usage text and the poll defaults it quotes. Split from
 * `merge-args.ts` so the argv contract stays inside the size gate (the same seam
 * `resolve-config.ts` records for mint-token).
 *
 * @packageDocumentation
 */

export const DEFAULT_INTERVAL_SECONDS = 30;
export const DEFAULT_MAX_POLLS = 90;
/** 50 minutes: the whole budget must end well inside GitHub's one-hour installation-token TTL. */
export const MAX_BUDGET_SECONDS = 3000;

export const MERGE_USAGE = `merge-bot merge --pr <number> [--no-review-reason-file <path>] [--json]
                [--interval <seconds>] [--max-polls <n>]
  Merges the PR via the sanctioned REST path when the settlement verdict is
  SETTLE-READY, whatever paths the PR changes, and otherwise only on the
  stated reason for no review described below;
  merge-commit method always (refusing when repo settings disallow merge
  commits, never a squash fallback), the VERDICTED tip's sha in the body (a
  moved tip answers 409 — an operational failure, exit 1 — never an
  unverdicted merge). Every reported check binds, required by the base
  branch or not; on a settled verdict the bot's own PR also proves the base
  branch's required contexts BY NAME (read from its rules at run time), and
  one the tip has not reported holds it at CHECKS-RUNNING. Wait-class verdicts
  (${SETTLEMENT_WAIT_STATES.join(', ')}) poll under ONE minted
  token (default ${DEFAULT_INTERVAL_SECONDS}s x ${DEFAULT_MAX_POLLS} polls; --interval x --max-polls must not exceed
  ${MAX_BUDGET_SECONDS}s, keeping the whole budget inside GitHub's one-hour
  installation-token TTL); every other verdict is an immediate typed
  refusal, and an exhausted poll budget also exits 3, reporting the last
  verdict. That budget counts SLEEP alone, so polling ALSO stops (exit 1,
  naming the deadline) once the wall clock reaches five minutes before the
  minted token's own stated expiry — no merge call is ever fired in a round
  that could straddle it.
  Each poll line names the checks it read as not finished: reported checks
  still pending, or, on the bot's own PR once its verdict would otherwise
  merge, required contexts the tip has not reported. A refusal says the
  same names after its grounds and carries them as outstandingChecks; its
  notReported list is empty wherever the rules were not read.
  The reviews are read from the pull request, and the command is told
  none: a review in progress is waited for (a running review check, a live
  agent run, a round asked of a bot reviewer; a request of a person is not
  waited for), one review of any commit of the pull request must exist (a
  skip notice is not a review), and every review thread must be resolved.
  A local review counts as one: a reviewer's report posted by the bot with
  merge-bot pull-request local-review, unedited, not minimised, naming the
  commit HEAD named where it was posted, ending with its one verdict line.
  On a pull request the bot itself opened, the bot's comment is the
  review. Bound to the head (exactly, or by content), it settles a pull
  request no reviewer on GitHub is asked for or reviewing, once no review
  run is live and the runs were read in full: at once, with no quiet
  window, where no automatic reviewer is configured on the base branch;
  one quiet window after the pull request was last marked ready or went
  green where one is configured or the configuration could not be read.
  A requested person is not waited for, as on every merge. The latest
  bound local review by each reviewer speaks for it, and a reviewer whose
  latest is CHANGES REQUESTED refuses (CHANGES-REQUESTED): a guard against
  accident, not against the poster. A push unbinds it, and one of a commit
  a rewritten history dropped binds nothing. One by the bot that is
  edited, minimised or misshapen refuses (UNCLASSIFIED-EVIDENCE) until a
  local review of the head is posted after it by the reviewer its head
  names (by any reviewer where it names none), and a review on GitHub the
  reviewer set leaves out (an empty-bodied approval or change request, a
  comment on a line) is never settled over: request a review, and the
  pull request merges as reviewed. What it shows is that the report for
  the head exists unaltered, not that the reviewer ran. A merge on one
  posts nothing.
  With no review the command refuses and says so. A review is owed where
  the change's complexity justifies one: request one, or, when the change
  is simple enough to need none, pass --no-review-reason-file <path>. The
  file's text is posted on the pull request as the record, before the
  merge call; an empty file refuses, and a reason that cannot be posted
  stops the merge. The reason stands in for the missing review ALONE: red
  checks, open threads, a draft or a review in progress refuse as before.
  So does anything that shows a review exists or can have started unseen,
  and a refusal with a reason given says which: a reviewer who owes a
  round; a local review, bound to the head or not (post one for the
  head, and the pull request merges as reviewed); a review-run listing
  not read in full; a review by another
  account, an approval or a change request with an empty body and a
  comment on a line among them (a notice that no review occurred is not
  one); and a pull request marked ready, or gone green, within the last
  ${QUIET_WINDOW_MS / 60_000} minutes, since an automatic reviewer starts on such an
  event and shows nothing until it reports. Another account's draft and a
  comment saying a review is under way cannot be seen and do not hold the
  merge. The text is posted verbatim, so a
  reason containing an @ refuses (an @name notifies a person or asks a
  review bot for a round). A second attempt posts the reason again. A
  review can still arrive between the reading and the merge call, as on
  every merge: the call is pinned to the commit, not to the reviews.
  --json puts EXACTLY the outcome object on stdout; progress moves to
  stderr. A refusal raised before the pull request is read (the reason
  file) has a refusal's keys, with verdictState null, no evidence and no
  outstanding checks.
  Exit map: 0 merged, 1 operational failure, 2 usage, 3 typed refusal —
  an already-MERGED PR exits 3.
  The pr-lifecycle merge-base deletion sweep is NOT discharged by this
  command — run it against the branch before merging.
`;
