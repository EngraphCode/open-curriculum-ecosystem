# The merge bot — who needs one, and how to set one up

This repo's merges are protected by a ruleset (required checks, review-thread
resolution). The rest of the ruleset differs by repository. This command lists
the rules in force on the default branch; it does not show who may bypass them:

```bash
gh api repos/<owner>/<repo>/rules/branches/main
```

Three things can stop a merge: a rule that GitHub enforces, a check that the
`merge-bot` command makes for itself, and a ban that the Practice sets (such as
the ban on `--admin`). Whether GitHub's rules physically bind you depends on
your credential:

- **Most contributors are not bypass-capable.** Your plain `gh pr merge` and
  the GitHub UI merge button are already blocked by red required checks and
  open threads. **You do not need a merge bot.** Merge normally; arming auto-merge
  at a settled review (`gh pr merge <n> --auto --merge`) is always allowed
  and recommended.
- **Bypass-capable credentials (any actor on the ruleset's bypass list, which
  can include admins) silently skip required checks on DIRECT merges** — no flag,
  no warning (a plain merge once landed behind a red Sonar gate this way).
  For these credentials the Practice's standing rules are: `--admin` is always banned;
  direct `--merge` is banned; land work by **arming auto-merge at a settled
  review** (the arm path never exercises bypass), or by **merging as the
  merge bot**, which every rule GitHub enforces physically binds, except a
  code-owner review gate held in a separate ruleset that lists the bot as a
  bypass actor (next section).

## How the bot works

A GitHub App (this clone's is named in its per-checkout `.github/merge-bot.json`,
created from [`.github/merge-bot.json.example`](../../.github/merge-bot.json.example))
is installed on the repository and is **deliberately absent from the bypass
list of the ruleset that holds the required checks** — GitHub itself stops its
token at any unmet requirement there: the required checks, the review threads
and, where the ruleset has them, code scanning, code quality and the rule that
a branch is up to date with the default branch. Where a **separate ruleset
holds a code-owner review gate** and lists the bot as a bypass actor, that is
the bot's ONE bypass: an approving review is not required for a bot merge, while
every other rule GitHub enforces still binds. (The owner ruled so on 2026-07-21
for a repository with that gate, and it was verified there against the rulesets
API on 2026-07-31.)

**The sanctioned bot-merge path is the front-door command** (MCP-508):

```bash
pnpm agent-tools merge-bot merge --pr <n>
```

It mints its own least-privilege token (`pull-request-merge`), reads the
settlement verdict, and merges on SETTLE-READY — merge-commit method
always, the VERDICTED tip's sha pinned in the call (a moved tip answers
409), refusing by verdict name on everything else with exit 3. The one
other merge is of a pull request nobody has reviewed, on the seat's stated
reason (below). What the command asks for itself is the same in every
repository, whatever GitHub's ruleset there requires: every reported check green, required
or not; every review thread resolved; no requested review unfinished; no
change request standing; and one review, or a stated reason for none. The command
takes no reviewer list. It reads the reviews from the pull request, the
local reviews the bot posted among them:

- **No merge while a requested review is unfinished** (the merge
  boundary's first condition, item 5 of the pr-lifecycle skill's
  [review-round state machine](../../.agent/skills/change-custody/pr-lifecycle/references/review-round-state-machine.md)).
  A running review check holds the checks; a live agent run, or a review
  requested of a bot or a person and unfinished, holds that reviewer's leg;
  a review requested of a team holds the round while it is pending. A
  request GitHub makes because the code-owners file names the reviewer
  holds nothing; a seat that asks that reviewer removes the request and
  requests again, and that request holds. A person's word answers their
  request: an approval, a change request, or a comment review the agent
  did not write; a thread reply is none. A dismissed review answers its
  request and stands for no review.
- **No merge while a change request stands.** A change request holds the
  merge, as CHANGES-REQUESTED, until its reviewer approves; a bot's or a
  deleted account's also ends with its dismissal. Only a person who owns,
  belongs to or collaborates on the repository, a bot or a deleted account
  holds the merge so.
- **One review of any commit of the pull request exists, or the seat states
  its reason for none.** A reviewer who reviewed an earlier commit owes
  nothing on a later tip until a round is asked of them. A skip notice, a
  vendor's failed-run body and an empty-bodied review (the API creates one per
  thread reply, so a pull request whose author dispositioned findings carries
  its own) are not reviews. With no review the verdict is
  `SILENT-WAIT-NO-REVIEWER` and the command refuses, unless it is given that
  reason (below).
- **A local review is a review.** Agent reviewers run off GitHub (sub-agents
  in the seat's own session) report to whoever is responsible for the work, who
  judges each finding and posts one review in their own name, with every
  finding that matters, who asked for changes, and what was decided and why.
  `merge-bot pull-request local-review` (below) posts it as the bot under a
  fixed head naming who wrote it and the commit they read, given as
  `--commit`. On a pull request the bot itself opened, the bot's
  comment is the review. The command reads such a comment as a review leg
  by the rules that bind a completion comment, held tighter: the bot's own
  App wrote it (the author's type is `Bot` and its login the bot's slug;
  the same head under any other account is not read), it was never edited
  and is not minimised, it names exactly one commit, and its report ends
  with its one verdict line from the closed set.
  - **Settling.** Bound to the head, exactly or by content, a local review
    settles a pull request on which no bot or person is requested or asked
    for a round, no team is asked, no connector has commented and no review exists, once no
    review run is live and the run listing was read in full. A review that
    arrives later is surveyed at the next checkpoint. A code-owner request
    GitHub made on its own is set aside and holds nothing. Where a reviewer on GitHub shows,
    its round decides. A review the reviewer set leaves
    out (an approval or a change request with an empty body, a person's
    comment on a line, a review by a deleted account) is not settled over:
    it refuses as `UNCLASSIFIED-EVIDENCE`; request a review, and the pull
    request merges as reviewed. One kind does not hold: a bot's comment with
    an empty body, such as a code scanner's comment on a line, once every
    review thread is resolved. The bot is known by GitHub's account type,
    never by its name. A resolved thread shows that someone resolved it, not
    that the finding was fixed.
  - **Blocking.** Among the local reviews bound to the head, the latest by
    each reviewer speaks for that reviewer, a change request winning a tie.
    A reviewer whose latest bound review states `CHANGES REQUESTED` refuses
    the merge as `CHANGES-REQUESTED`, on any pull request, and any one
    reviewer blocking blocks it. A block guards against accident, not
    against the poster: whoever holds the bot's credentials can post a
    later review.
  - **After a push.** A push does not end a change request. One on an
    earlier commit, or on a commit a rewritten history dropped, refuses as
    `CHANGES-REQUESTED`, on any pull request, until a local review bound to
    the head is posted after it under the same `--reviewer`
    name. That review then speaks: an approval
    frees the merge, and a change request blocks by itself. The refusal
    names the reviewer, the commit and what ends it. Any other local review
    a push has unbound, or of a dropped commit, binds nothing and decides
    nothing.
  - **Refusals.** One by the bot that is edited, minimised or misshapen
    refuses as `UNCLASSIFIED-EVIDENCE`, quoted, until a local review bound
    to the head is posted after it by the reviewer its head names (after
    its edit, for an edited one; after its posting, for a minimised one,
    since GitHub gives no time for the hiding); one whose head names no
    reviewer is answered by any later local review bound to the head. A
    minimised review of an earlier commit refuses in the same way, and has
    two cures: that reviewer's fresh local review of the head, or making
    the comment visible again, after which it is read as any review of an
    earlier commit. The reviewer an edited head names is the editor's text,
    so the rule keeps another reviewer's review from answering an edit by
    accident and does not stop a deliberate edit, which the quoted evidence
    shows.
  - **What it shows.** A program can check that a report for the commit it
    names exists on the pull request unaltered, posted by the bot; it cannot
    check that the reviewer ran, or what it read. A merge on a local review
    posts nothing. `pr state` has no bot identity and reads no local
    review; every verdict it reaches on the reviewers says so in its
    evidence. The verdicts it decides before the reviewers are read
    (`MERGED`, `CLOSED`, `CONFLICT-DIRTY`, `DRAFT`, `ARMED-BEHIND-RED`,
    `CHECKS-RED`, `CHECKS-RUNNING`, `THREADS-OPEN` and `BEHIND-BASE`)
    carry no such line.
- **A review is owed where the change's complexity justifies one.** The
  merging seat makes that judgement. For a change simple enough to need no
  review it passes `--no-review-reason-file <path>`: the command posts the
  file's text on the pull request as the record, then merges. The reason
  stands in for the missing review alone. Red checks, open threads and a
  draft refuse as they do without it. So does anything that shows a review
  exists, is requested or is under way, and a refusal with a reason given
  says which: a reviewer in the set (a review landed, or one requested of a
  bot or a person and unfinished); a local review, bound to the head or not
  (post one for the head with `merge-bot pull-request local-review`; a change
  request is ended only by its own reviewer's); a review
  requested of a team and pending; a review-run listing that could not be
  read in full; a review run live, a reviewer's review check pending
  (queued or running) on the tip, or a summary comment whose Code Review
  row reads running; a review by another account, among them the kinds the
  reviewer set leaves out (an approval or a change request with an empty
  body, a comment on a line), though not a notice that no review occurred.
  With nothing requested and nothing under way it merges. Two things the
  command cannot see do not hold the merge: another
  account's draft, which GitHub shows to its author alone, and a comment
  that says a review is under way. An empty file refuses, and so does a reason
  containing an `@`, which would notify a person or ask a review bot for a
  round; a reason that cannot be posted stops the merge. The record says
  the pull request has not been reviewed. A review can still arrive between
  the reading and the merge call, as on every merge by the command: the
  call is pinned to the commit, not to the reviews.
- **Every review is dealt with.** Every review thread is resolved, which
  GitHub's ruleset requires and the command checks too (`THREADS-OPEN`). The
  Practice has the merging seat read and disposition a review body's
  findings before it calls the command.

A reviewer's result has two transports and the tool reads both: the review
object, and a completion comment on the conversation naming the commit
reviewed (the Codex connector's zero-findings transport). The connector is
read as a reviewer once it has commented on the pull request. A reviewer's
comment that fails a precondition on a leg the tip has not answered (edited
by another account, naming no reviewed commit or more than one, or naming a
prefix that matches no commit of the pull request or more than one) refuses
as `UNCLASSIFIED-EVIDENCE` with the precondition named and the comment
quoted; the cure is a fresh result. The refusal is the verdict when the
round is otherwise settled or when it belongs to the blocking reviewer; a
refusal on another reviewer rides in the evidence beside the blocking leg's
own state, and a live run outranks it. A summary whose Code Review row is
**Failed** is the connector's failed run on the commit it names: an error
review, which satisfies no leg and is counted in the leg's detail. The
connector's usage-limits comment is a vendor notice the evidence prints;
neither is a refusal.

A bot whose round ended unanswered reads `SETTLED-NO-REVIEW`, which
refuses, until a round is asked again and answered. `merge-bot merge --help`
carries the tool's own contract and the verdict names.

**Why the REST endpoint, not the `gh pr merge` client** (the command does
this for you): client-side `gh pr merge` refuses on a
BLOCKED/viewer-independent mergeability state, and GitHub auto-merge does
NOT apply ruleset bypass grants — yet where a separate ruleset holds a
code-owner review gate and lists the bot as a bypass actor, that bypass IS
honoured at the REST layer. So at genuinely-settled the command merges via
`PUT /repos/{owner}/{repo}/pulls/{n}/merge` (merge-commit method, never
squash), recomputing the whole settlement verdict — checks, threads,
per-reviewer legs, requested reviews — inside the same invocation, because a
bot review can land in the seconds between (caught twice in forty
minutes, #570/#574).

The bot's writes on a pull request's conversation — opening a draft,
commenting, replying on a review thread, resolving a thread, marking a draft
ready, closing with a reason — are the typed command `merge-bot pull-request`
(§Writing on a pull request's conversation below), and pushes are
`merge-bot push`. Editing a title, a body or labels, requesting a person's
review, and a write in another repository the bot is installed on are
`merge-bot gh` (§Running a gh command as the bot below). For the bot writes no
command carries yet (update-branch, a standalone inline review comment), mint a
token and use it:

```bash
token=$(pnpm --silent agent-tools merge-bot mint-token --scope pull-request-work) || exit 1
[ ${#token} -ge 20 ] || exit 1
```

**Assign the token first; never use the `GH_TOKEN=$(…) gh …` prefix form.** A
prefix substitution cannot fail fast: if the mint fails for any reason — a bad
`--scope`, an unreadable key, a `422` — the substitution yields an empty
string, and `gh` treats an empty `GH_TOKEN` as _unset_ and falls back to the
keyring. The command then runs as the signed-in human, who may be
bypass-capable, which is the owner-credential fallback
[the bot's page](../../.agent/reference/merge-bot.md#agent-actions-run-as-the-bot--attribution-by-identity)
rules out. A separate assignment with `|| exit 1` stops there instead, and
the length check stops a mint that exits 0 with nothing.

Each minted token is scoped at mint time to this repository and to exactly
the permissions of the `--scope` you name — least-privilege by construction,
even if the app is ever installed more widely, and a strict subset of
whatever the installation itself grants.

`--scope` is **required and has no default**. A token carries only the
permissions its mint requests, so a default would make the most privileged
scope the silent one — which is how a read-only need came to be served by a
three-write token (MCP-385). The scopes, and the evidence for each member,
are defined in `agent-tools/src/merge-bot/token-scopes.ts`:

| scope                       | permissions                                                   | for                                                                                                                                                                                          |
| --------------------------- | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pull-request-work`         | `pull_requests: write`, `contents: write`, `workflows: write` | update-branch, push, PR create (what `merge-bot pull-request open` mints)                                                                                                                    |
| `pull-request-conversation` | `pull_requests: write`                                        | comment, review reply, thread resolution, the ready mark, the close, a local review (what `merge-bot pull-request` mints for those verbs); a pull request's edit (`merge-bot gh -- pr edit`) |
| `pull-request-read`         | `pull_requests: read`                                         | reading a pull request and its conversation (what `merge-bot gh -- pr view` mints)                                                                                                           |
| `pull-request-merge`        | `pull_requests: write`, `contents: write`                     | the merge act (what `merge-bot merge` mints itself); in another repository, `merge-bot gh -- pr merge`, `merge-bot gh -- pr create` and `merge-bot gh -- pr ready`                           |
| `code-scanning-alerts`      | `security_events: read`                                       | reading code-scanning alerts                                                                                                                                                                 |
| `workflow-dispatch`         | `actions: write`                                              | dispatching the upstream carrier workflow; re-running a failed job                                                                                                                           |
| `upstream-mirror-dispatch`  | `actions: write`, `contents: write`                           | dispatching the upstream mirror workflow: a dispatched run's own token is capped at the dispatching token's permissions, and the mirror run moves a reference with it                        |
| `issue-work`                | `issues: write`                                               | opening, commenting on, labelling and closing an issue ([the commands](../../.agent/reference/merge-bot.md#on-an-issue))                                                                     |
| `branch-retire`             | `contents: write`                                             | deleting one merged branch ref (what `merge-bot retire` mints itself, and only when its proof has planned a remote delete)                                                                   |

That table is a **mirror**, kept inline because a reader choosing a scope
needs the read/write levels in front of them. `token-scopes.ts` is
authoritative and wins on any disagreement; `merge-bot mint-token --help`
derives its list from the same source and is always current, and `mint-token`
run without `--scope` refuses and names the valid scopes. `merge-bot --help`
lists the actions and the `pull-request` verbs, one line each, and no scopes.

**False-green entry points.** `pnpm exec tsx agent-tools/src/merge-bot/cli.ts
mint-token` and its `pnpm --silent` variant exit 0 with EMPTY streams — the
module has no direct-run bootstrap, so nothing runs and nothing errors. Only
the built form above (`pnpm agent-tools merge-bot mint-token …`) actually
mints; an empty `$token` after an exit-0 mint is this failure, not a
permissions problem.

**Tokens can expire mid-chain.** A minted token can expire between the mint
and the final write of a long pre-push gate chain — the signature is a bare
`403` on the WRITE while reads still succeed; on the REST API the same expiry is a
`401` mid-batch (2026-09-05: merges, thread resolutions and comment writes past the
hour, reads still succeeding) — mint again and repeat the batch from the failed call. Mint, auth-probe, and push in
ONE shell; take proof of push from the transfer line plus a fresh
`ls-remote`, never the exit code; and the cure is re-mint-and-retry, not a
permissions investigation.

## Who executes the merge

- **The merge tool reads a change's sign-off class, and does not judge it.**
  Before anything else, `merge-bot merge` reads the class from the pull
  request's description ([Production Change
  Sign-Off](./production-change-sign-off.md)). It refuses a description that
  states none, or an unclear one, whoever or whatever opened the
  pull request. It refuses class C (a trust, privacy or request-path boundary)
  and class D with no go-ahead of the owner on record. The record is a line in
  the description, `Owner's go-ahead: <link>`, with the bare link to a comment
  or review on that pull request and nothing after it, or the approval of the
  present head by the owner that the code-owners file's `*` line names. The
  command checks that the link is there, not what it says or whether the class
  is right, so a seat does not start it on a class C change until the go-ahead
  is on record.
- **A PR with a live implementer seat lands via that seat's own bot merge**
  (merge-commit method). A merge monitor's standing "merge at settled
  without re-asking" grant covers only orphaned or lane-retired PRs;
  freeze-bound surfaces need Director word regardless of executor.
- **Owner merge-word can arrive as chat approval** ("I approved the PR, that
  is signal enough"; "Merge now") — it is equivalent to the settled-read
  handshake. Where the owner is the PR author-of-record, GitHub blocks
  self-approval, so the owner's word is recorded as an ordinary PR comment from
  the bot that quotes it and names the seat (the rule's author-cannot-review
  rider); an `APPROVE` state needs a non-author account.
- **Codex-seat bridge**: the Codex GitHub connector refuses merge actions
  without in-session owner authorisation, so at genuinely-settled a Codex
  lane routes the mechanical key-turn to the Director as proxy — judgment
  stays with the lane seat.

`pull-request-work` is wider than several of its uses need. Merge, push and
update-branch need `contents: write`, and so does a ready mark, except on the
bot's own draft in a public repository. Push and update-branch need
`workflows: write` where they change a workflow file. The conversation
writes (comments, review replies, thread resolution, the close, a local review,
a pull request's edit) are `pull-request-conversation`, `pull_requests: write`
alone. Read `pull-request-work` as honest for the span as named, not as
minimal for each member.

**A `403` reading `Resource not accessible by integration` is a
wrong-`--scope` symptom, not a broken bot** (observed 2026-07-29 from a
contents write on a `code-scanning-alerts` token). An ungranted permission
fails the _mint_ with `HTTP 422`, so a mint that succeeded followed by that
403 means the token is scoped for different work. Other 403s are not scope
problems: a ruleset refusing a merge is this design working as intended, and
rate limits return 403 too.

`workflows: write` is needed by `gh pr update-branch`, which writes the
merge commit onto the **head** branch; GitHub refuses that write when the
merge touches `.github/workflows/**` without it. The upstream mirror workflow
needs it too: it mints an App token with it in the run, for a fast-forward
whose range changes a workflow file. Together these are why the setup steps
below treat Workflows as non-optional. Merging a pull request does not
need it as a rule; the observations behind that, and behind every other scope
member, live in `token-scopes.ts` beside the decisions they justify.

One merge has been refused for want of it (seen once, 2026-12-23): the branch
and `main` had both changed the same workflow file, and GitHub answered `403`,
"refusing to allow a GitHub App to create or update workflow … without
`workflows` permission". What worked: fetch, merge `origin/main` into the branch
(never rebase), so that the merged file equals the branch's own, push, let the
checks run, have the new head reviewed (a local review is posted with
`--commit <new head>`), then run the same merge command again. Nobody widens the
token for it or merges under a person's name.

`.github/merge-bot.json` is the **single authority** for which app is this
clone's bot (`appSlug`, `appId`, `repo`). It is **per-checkout and never
tracked** (owner ruling 2026-09-03): each clone names its own app, so the file
is gitignored and the tracked surface is the template
`.github/merge-bot.json.example`, copied and filled in once per clone. The
tools read it at the clone's **primary checkout** — a linked worktree holds no
copy of an untracked file, so resolving there is what lets every worktree
share the one copy, the same way the collaboration home resolves. The private
key lives outside every repo at `~/.config/<appSlug>/private-key.pem`, derived
from that config. The `mint-token` flags (`--app-id`, `--private-key-path`,
`--repo`) are explicit operator overrides for cross-repo use or testing — not
a resolution tier; `merge` and `push` take no identity flags.

The file is machine state, not a secret: it holds only the app's public
identity, and the schema is strict (`appSlug` is a lowercase slug, so it can
only ever name a directory under `~/.config/`). Because it is untracked, a
clone's copy is not diffable or restorable from history — recreate it from
the template.

The same file may state `pullRequestLabels`, a list of labels this clone's bot
adds to every pull request it opens with `pull-request open`. Such a label
marks whose bot opened the pull request, so it belongs to the clone and not to
the tool: the template states none, and a clone that states none adds none.
Because the schema is strict, an older build of `agent-tools` refuses a file
that carries the field; add it once every worktree of the clone has a build
that knows it.

The file may also state `laneAuthors`, the GitHub logins whose open pull
requests `pull-request open` counts as the clone's work in progress. The
count is of a clone's own work, and a repository shared with other people holds
their pull requests too. With the field absent the tool counts two authors:
git's `user.name` where it is run, and the clone's own bot (`<appSlug>[bot]`),
which authors everything the tool opens. A stated list replaces that default,
so it names every author to count, the bot included. Logins are compared as
GitHub reports a pull request's author, without regard to case: an app's login
carries its `[bot]` suffix, and a display name in `user.name` matches nobody.
The open prints the count it found, so a zero where work is open shows a login
that matches nothing. An empty list is refused. The same caution about older
builds applies as for `pullRequestLabels`.

**Clones that predate the untracking** (the file used to be tracked): the
merge that removed it from version control also removes the working-tree
copy on the next fast-forward, and the ignore rule then hides its absence, so
the very next `merge-bot` command exits 2 with the config-not-readable
message. Recreate the file at the primary checkout from the template, naming
the app that clone used, before the next merge or push.
The installation holds `actions: write` (read from the installations endpoint, 2026-09-11) and
the `workflow-dispatch` scope requests it, so a bot token can dispatch a workflow and re-run a
failed job (two re-runs on 2026-09-12: CodeQL run 34748348080 and CI run 34748348052, both green
on the second attempt). When a required check failed on the runner side before that scope
existed (2026-09-06), the only cure taken was a new push, which re-opened the review round.
Whether re-runs should be a routine bot act travels with the MCP-391 scope split.

## Setting up a bot (requires org-admin rights)

Creating and installing a GitHub App on an organisation repository requires
admin rights on the organisation, so an organisation admin sets the bot up.
Who needs the bot for a merge is said at the top of this page; an agent's
writes to a pull request use it whatever the credential, apart from the
exceptions that
[the bot's page for agents](../../.agent/reference/merge-bot.md#agent-actions-run-as-the-bot--attribution-by-identity) names.

1. `https://github.com/organizations/<org>/settings/apps/new` — name it,
   untick **Webhook → Active**.
2. Repository permissions — grant nothing beyond these.

   Requested by a scope, so a missing one fails that scope's mint with `422`:
   **Pull requests: Read & write**, **Contents: Read & write**, **Workflows:
   Read & write**, **Issues: Read & write**, **Code scanning alerts: Read-only**, **Actions: Read &
   write** (requested by `workflow-dispatch` and `upstream-mirror-dispatch`).

   Granted but requested by **no** scope, so no bot token can exercise them:
   **Checks: Read-only**, **Commit statuses: Read-only**. They are held
   against a future scope that needs them; a bot token cannot read checks
   today, and trying yields the wrong-scope 403 above. Reads may use any
   credential (see below), which is why nothing has needed them.

   **Workflows** is not optional: a token mint requests it explicitly, and
   GitHub rejects a token request for any permission the app was not
   granted. An app created without it fails **every** `pull-request-work`
   mint with `HTTP 422`, not merely the `update-branch` call that needs it.

   **Code scanning alerts** is likewise not optional for the
   `code-scanning-alerts` scope — without it, every such mint fails `422`.
   Note GitHub keeps three separate alert permissions: this one governs code
   scanning; secret-scanning alerts and Dependabot alerts are distinct
   permissions and are deliberately NOT granted.

   **Adding a permission to an existing app does not reach its installations
   by itself.** GitHub marks the new permission as requested, and an org
   owner must approve it on the installation before any mint can use it. On a
   bot that already exists, expect `422` until that approval lands. _(This is
   GitHub's documented behaviour for permission changes on existing
   installations; it was NOT observed here — this repo's App already held the
   Code-scanning-alerts grant, so the path was never exercised. Every other
   `422`/`403` claim on this page is first-hand.)_

3. "Only on this account" → **Create GitHub App**; note the **App ID**.
4. **Private keys → Generate a private key** (this never happens
   automatically) — the downloaded `.pem` is the bot's whole identity:

   ```bash
   mkdir -p ~/.config/<app-slug>
   mv ~/Downloads/<app-slug>.*.private-key.pem ~/.config/<app-slug>/private-key.pem
   chmod 600 ~/.config/<app-slug>/private-key.pem
   ```

5. **Install App** → your org → **Only select repositories** → this repo.
6. Create this clone's `.github/merge-bot.json` from
   `.github/merge-bot.json.example`, naming the app (the file is per-checkout
   and never tracked; a clone whose bot changes edits its own copy), and
   **never add the app to the bypass actors of any ruleset that can stop a
   merge into the default branch, except a separate one that holds only the
   code-owner review gate** — a bypass-capable bot is the disease this design cures.
7. Prove it: `pnpm agent-tools merge-bot mint-token --scope pull-request-work` exits 0 and prints a
   token; a merge attempt against a PR with a red required check must be
   REFUSED — that refusal is the feature.

The client ID / client secret on the app page belong to OAuth user flows
and are **not used** by this path; you never need to generate the secret.

## Setting whose pull requests your clone counts

`pull-request open` prints how many lanes your clone already has open, so you
can check the count you read before starting new work. It needs to
know which open pull requests are yours. This repository is shared, so it
does not count everybody's.

**With no setup** it takes its authors from two places: the name git commits
as in your checkout (`git config user.name`) and your clone's own bot. Where
git commits as the bot, the two are the same author and it counts one. The
default is right when your bot opens all your pull requests. It misses the
ones you open by hand under your own account, unless your git `user.name` is
your GitHub login.

**To state the list yourself**, add `laneAuthors` to your clone's
`.github/merge-bot.json`. That file is ignored by git, so the list stays on
your machine and is never committed.

1. Bring every worktree of your clone onto a build that knows the key: pull
   `main` and run `pnpm install` in the primary checkout and in each
   worktree. The config schema is strict, so an older build refuses a file
   that carries a key it does not know, and every `merge-bot` command that
   reads the config in that worktree then exits 2 (the help text still
   prints).
2. Edit `.github/merge-bot.json` in the **primary checkout**. Every worktree
   reads that one copy. Add the logins beside the keys already there:

   ```json
   {
     "appSlug": "some-github-app-slug",
     "appId": "1234567",
     "repo": "your-username/your-fork-name",
     "laneAuthors": ["some-github-app-slug[bot]", "your-github-login"]
   }
   ```

3. Check it. Open your next pull request. The done line ends
   `lanes already open: <n> (authors counted: <logins>)`. Compare `<n>` with
   what you know is open.

What to put in the list:

- **Your bot, with its `[bot]` suffix.** GitHub reports an app's pull requests
  as authored by `<appSlug>[bot]`. The bare slug matches nothing.
- **Your own GitHub login**, if you ever open pull requests by hand. Case does
  not matter.
- **Any other bot whose pull requests are your work.**

The list replaces the default, so it must name every author you want counted,
your bot included. An empty list is refused.

If `<n>` reads zero while you have work open, a login in the list matches
nobody. The done line names the authors it counted, which shows the
spelling the tool is using. A pull request on a `coordination/` branch is
never counted, whoever opened it.

## Agent actions run as the bot — attribution by identity

The bot's Copilot review request registers. It is
`merge-bot pull-request request-review --pr <n>`: one call to the pull
request's own Copilot review endpoint under the bot's token, which answers
201, after which `review_requested Copilot` appears on the pull request's
timeline in the bot's name (observed 2026-11-22, in a repository with
the organisation's Copilot policy for members without a licence turned on).
The committer identity rule's Copilot row reads this record: the request is
the bot's.

Any PR mutation performed **by an agent** runs under the bot token, so the
platform record itself says which actions were a human's and which were an
agent's: opening PRs, editing titles/descriptions, commenting, replying to
review threads, resolving threads, requesting reviewers, arming, merging.

```bash
pnpm agent-tools merge-bot gh -- pr edit <n> --body-file <path>
pnpm agent-tools merge-bot pull-request reply --pr <n> --comment <id> --body-file <path>
```

Reads may use any credential — attribution matters for writes. Agents keep
signing reply bodies with their agent tuple: the bot identity says "an
agent did this", the signature says which one. A maintainer acting from
their own hands uses their own credential — that contrast is the point.

## Key handling

The `.pem` grants the bot's full capability: keep it out of every repo,
never paste it into chat or logs, and rotate it from the app's Private-keys
section if exposure is ever suspected. The minting CLI prints the token to
stdout only (expiry to stderr) so command substitution never leaks extras.

`--json` is the exception: it bundles the token into the printed object, so
that output is as sensitive as the token itself and must not be pasted
anywhere the plain form would be safe.

Tokens never ride a URL or argv — both are visible in the process list to
anything that can read it — and the push keeps them out of the child
environment too: git exports that environment to the whole pre-push hook
chain, and an env dump there must never print a live token. The
front-door push carries this discipline as behaviour:

```bash
pnpm agent-tools merge-bot push
```

It mints its own token, resolves the current branch from git itself,
writes the token to a private file in a private directory that lives
exactly as long as the transfer (owner-only per the platform-qualified
statement in `agent-tools/src/merge-bot/push-token-file.ts` — 0600 applies
on POSIX), and hands the transfer to the git binary with a
static credential helper reading that file — the child environment names
only the file's path. Never argv, no force flags, no `--no-verify`, and
the push writes exactly one ref, the full `refs/heads/<branch>`: no tag
or submodule ref follows it. Pushes to the default branch refuse, in any
case: `main` and `master` by name, then whatever branch
`refs/remotes/origin/HEAD` names, read only when `origin` has one URL and
it is the repository the push goes to, over `https` or ssh (an origin read
over plain `http` is not trusted). That read is a snapshot a fetch
does not move, so after the repository's default branch changes, run
`git remote set-head origin --auto`. Where the configured repository's
ruleset on the default branch binds the bot, as this repository's does,
GitHub refuses a direct push either way. An unreadable default branch,
or an `origin` that is not that one repository, fails the push (exit 1)
rather than guessing. So does a checkout that changes branch while the
target is settled: with no `--branch`, the branch and the commit are one
snapshot of HEAD.

GitHub has refused a freshly minted token's push at its first request,
before git runs the pre-push hook. The transcript is these two lines and
nothing else:

```text
remote: Permission to <repo> denied to <bot>.
fatal: unable to access '<url>': The requested URL returned error: 403
```

GitHub refuses a fresh installation token until it has replicated to every
one of its edge caches, and advises retrying at increasing intervals
(GitHub Support, as quoted in aws-amplify/amplify-hosting#4080). The push
therefore mints one token and tries the transfer again with that same token
after each wait in `PUSH_RETRY_WAITS_MS` (`agent-tools/src/merge-bot/push-attempts.ts`),
naming each retry on stderr. A fresher token would only start the wait
again. Every attempt pushes the same commit, settled from HEAD before the
mint, so a commit made during the waits is never pushed in its place. When
the waits run out, it reports an operational failure with every refusal
shown. Any other failure is final at once, including a 403 after the hook
ran: trying that again would run the whole gate again. The refusal check
keeps a bounded copy of the push's output (`REFUSAL_TRANSCRIPT_BOUND`, same
file); the output itself reaches stderr in full.

Two things are checked before each attempt, the first included
(`agent-tools/src/merge-bot/push-attempt-guards.ts`); either stops the push
as an operational failure:

- The token's own stated expiry leaves five minutes to start in. One token
  serves every attempt, so the waits count against it. A gate that runs
  longer than the token has left still meets the expiry: GitHub's refusal
  then comes after the hook ran, and is final.
- HEAD still names the settled commit. The pre-push hook validates the
  checkout, never the commit git is handed, so an attempt made after HEAD
  moved would land a commit the gate did not run on.

## Retiring a merged branch

`merge-bot retire` deletes every name a merged branch has: the local
branch, its cached `origin` tracking ref and the remote branch. It deletes
them only once each is proven an ancestor of the remote default branch's tip:

```bash
pnpm agent-tools merge-bot retire --branch <name>
```

- Every proof runs before any delete. No read writes a ref the command may
  delete: a remote branch's objects arrive by an objects-only fetch.
- Every read and write of the branch's names and commits runs with
  replacement refs and grafts off (`GIT_NO_REPLACE_OBJECTS=1`,
  `GIT_GRAFT_FILE=/dev/null`). Either can give a commit parents it does not
  have, and a planted one would make an unmerged tip read as merged. The two
  git reads before those, the `--branch` check's ref-format oracle and the
  primary-checkout lookup, read no commit.
- The remote branch goes first, as the bot, through GraphQL `updateRefs`
  with the proven sha as `beforeOid`. That is a compare-and-swap on the
  server, so a push landing after the proof is kept. The token is minted
  only when a remote delete is due, with the `branch-retire` scope.
- At the mint, GitHub must read the branch tip, and the default branch's
  name and tip, in the bot's repository exactly as they were proven. This
  binds the proofs to the repository the delete lands in, even when git's
  traffic to `origin` is rewritten (`insteadOf`).
- The remote delete's outcome is read back through GitHub, never taken from
  GitHub's answer to the delete. The local names are deleted by
  compare-and-swap (`update-ref --no-deref`) only once the remote reads back
  absent, so a failure part-way leaves a state a re-run finishes. The
  branch's config section goes once the branch has no local ref, as
  `git branch -d` removes it; a section a failed removal left goes on the
  re-run. The local name is read again just before the removal, once and
  raw (`show-ref --exists`, so a dangling symbolic name counts), and a name
  made since the proof keeps its section. The window between that read and
  the removal is git's own: `git branch -d` has it too, since git keeps refs
  and config in two stores with no joint write.
- It refuses (exit 3, nothing deleted) a branch not proven merged, in use by
  a worktree, or whose name or `origin` git could resolve to another ref or
  repository; the list, the `--json` output and the exit map are the
  command's own to state: `merge-bot retire --help`. It does not look for
  open pull requests: that a branch is merged and unwanted is the caller's
  judgement. It has no form for an unmerged branch: an explicitly abandoned
  one, the other circumstance in which an agent may delete a remote branch
  ([leaving a worktree](../../.agent/skills/set-up-worktree-lane/references/leaving-a-worktree.md)), is refused here and deleted singly, its tip
  recorded and read again just before. The `coordination-fold` skill's cut step here has done these
  proofs and deletes by hand (`git merge-base --is-ancestor` twice, a REST
  delete as the bot, `git branch -d`); this command is that recipe with its
  proofs made structural.

## Running a gh command as the bot

`merge-bot gh` runs one `gh` command as the bot, in one plain line with no
command substitution:

```bash
pnpm agent-tools merge-bot gh -- pr edit <n> --body-file <path>
pnpm agent-tools merge-bot gh --repo <owner>/<name> -- pr comment <n> --body-file <path>
```

It mints the token itself, for the one repository, and gives it to `gh` alone.
Without `--repo` the repository is the clone's own. Once `gh` has run, its
output and its exit code are the command's. If `gh` was not run, a line that
begins `merge-bot gh:` says why, and the exit code is 1 when something failed,
2 when the command was typed wrongly and 3 when it is refused here.

- **A closed list.** It runs `pr view`, `pr create`, `pr edit`, `pr comment`,
  `pr ready` and `pr merge`, each with its own list of options, written in
  full. `merge-bot gh --help` prints both, from the list the parser reads. The
  options are listed because an allowed command has options that do something
  else: `--jq` can read `gh`'s environment, which holds the token. `gh api` is
  not on the list for the same reason, and because it can make any write.
- **The scope is fixed by the command.** There is no `--scope`; the help shows
  the scope of each command. `pr ready` holds `contents: write` beside
  `pull_requests: write`: GitHub has been seen to refuse the second alone,
  except for the bot's own draft in a public repository.
- **A view of a private repository names its fields**, as in
  `pr view <n> --json title,body,files`. The view's token reads pull requests
  alone, and there GitHub refuses it the commits and the state of the checks,
  which the plain view asks for.
- **The text that was checked is the text sent.** The body file is read once,
  and `gh` gets a copy of that text in a private directory. The caller's path
  never reaches `gh`.
- **Never the signed-in person.** A value without a token's shape stops before
  `gh` starts, and `gh` gets a fresh configuration directory of its own, where
  it finds no login. Of the caller's environment it gets the paths, the locale
  and the network settings, and no other token, host or debug switch.
- **The other actions come first.** In the clone's own repository `pr create`,
  `pr comment`, `pr ready`, `pr merge` and a review request to Copilot are
  refused, each with the name of the `merge-bot` action that does it. That
  action makes checks that `gh` does not make. An earlier name of the
  repository is recognised where the clone's file states the present one:
  GitHub's answer to the mint gives the present name, and an answer that names
  no repository stops the command.
- **A merge elsewhere** needs `--merge` and `--match-head-commit` with the full
  id of the commit that was judged, so a later push is not merged with it. The
  rulesets of that repository bind the bot as they do for any merge. The merge
  is made by the `gh` client, so its known limit on a blocked pull request
  holds here: see "Why the REST endpoint, not the `gh pr merge` client" above.
- **One pull request, by its number.** An address or a branch could name
  another repository.

## Writing on a pull request's conversation

`merge-bot pull-request <verb>` makes the bot's writes on a pull request's
conversation, and its workflow dispatch, each invocation under one
installation token it mints itself at the scope that verb needs, so the
platform record says an agent made the write and no seat composes a
`GH_TOKEN="$token" gh …` shell line for it:

```bash
pnpm agent-tools merge-bot pull-request open --branch <name> --title <text> --body-file <path>
pnpm agent-tools merge-bot pull-request comment --pr <n> --body-file <path>
pnpm agent-tools merge-bot pull-request reply --pr <n> --comment <id> --body-file <path>
pnpm agent-tools merge-bot pull-request resolve --pr <n> --thread <node-id>
pnpm agent-tools merge-bot pull-request ready --pr <n>
pnpm agent-tools merge-bot pull-request request-review --pr <n>
pnpm agent-tools merge-bot pull-request close --pr <n> --reason-file <path>
pnpm agent-tools merge-bot pull-request local-review --pr <n> --reviewer <name> --commit <full-id> --file <path>
pnpm agent-tools merge-bot pull-request dispatch-workflow --workflow <file-name>
```

- The verb set and each verb's flag set are closed grammars: anything they
  do not name is a usage refusal (exit 2) naming what was expected, with the
  usage text. `merge-bot pull-request --help` is the contract.
- Every body or reason file is read from disk and sent verbatim; an empty
  file refuses (exit 3) before anything is minted. A `comment` body or a
  `close` reason that opens with the local review head (its first
  non-blank line, after any byte-order mark, trimmed) refuses the same way, naming `local-review`, the verb that posts a local review.
- `open` writes a DRAFT from the branch into the repository's default
  branch, read from GitHub, and refuses (exit 3, writing nothing) when the
  remote does not hold the branch or when an open pull request already has
  that head. It prints the clone's open lanes and the authors counted; the
  work-in-progress limit is read before work starts (`pr-lifecycle` phase 7). A lane
  is an open pull request whose head is not a `coordination/` branch and
  whose author the clone counts as its own (see `laneAuthors` above).
- `resolve`, `ready` and `close` each read the state they depend on first
  and refuse as a typed value before writing: a thread on another pull
  request or already resolved; a pull request that is not an open draft; a
  pull request that is not open.
- `ready` holds `pull_requests: write` alone, which is enough for the bot's own
  draft in a public repository. GitHub has been seen to refuse it in a private
  repository, and on a draft that somebody else opened.
- `local-review` posts the one review of whoever is responsible for the
  work, as one comment under the fixed head the merge command reads as a local review: a first line
  `**Local review (agent comment)**`, the reviewer, a line
  `**Reviewed commit:**` with the full sha given as `--commit`, then the
  review whole. `--commit` is the commit its writer read. Note its full
  id when the reading starts, and never take it from HEAD when posting: a
  mend committed after the reading was not read. Commit what is to be
  read before the reading starts: no commit id is true of uncommitted
  work. `--reviewer` is the name of whoever is responsible for the work, as
  a lowercase slug, and never a reviewer's. Each run posts one comment; a
  second run posts a second, and the latest under each name speaks.
  - **The verdict line.** The review ends with its writer's one verdict line, from
    column zero: `**Verdict**: APPROVED`,
    `**Verdict**: APPROVED WITH SUGGESTIONS` or
    `**Verdict**: CHANGES REQUESTED`. One closed set says which word holds
    a merge.
  - **Refusals.** Before the mint it refuses (exit 3), naming what it
    found, a report that is empty; that contains the home directory, the
    checkout's absolute root, or a path the repository's machine-local-path
    policy names (the refusal names the kind of path, not the path); that
    contains an `@` (write a scoped package or a doc tag without the sign);
    that contains a carriage return, a Unicode line or paragraph separator,
    a zero-width character or an HTML comment opener; that does not end
    with its verdict line, or gives a value outside the set; that holds any
    other line with the word "verdict" followed by a member of the set; or
    that would not read back, by the command's own reading, as a review of
    that commit. After the mint it refuses (exit 3) a pull request that is
    not open or does not hold the commit. GitHub lists at most 250 commits
    of a pull request: where its listing is cut short and the commit is
    neither in it nor the head, the verb fails (exit 1). Neither posts anything.
  - **An earlier commit.** A review of an earlier commit of the pull request
    is posted as that. The done line names the head too. An approval
    counts only if its content is the same; a change request blocks either
    way.
  - **Privacy.** The report goes on the pull request whole. Reading it for
    anything private before posting is the poster's duty; the verb refuses
    the one class of it a program can see, a machine-local path.
  - **Limits of the path check.** The home directory and the checkout's
    root are looked for only where they begin with a forward slash, so the
    two direct checks hold on POSIX systems alone; the tool's hosts are
    POSIX, and no run on Windows is known. The root is the working
    directory as the process reads it, which the `agent-tools` package
    script sets to the checkout's root (`agent-tools/package.json`); that is
    the physical path, so a report holding a symlinked form of the root or
    of the home directory passes the two direct checks.
- `dispatch-workflow` dispatches `.github/workflows/<file-name>` on the
  repository's default branch, read from GitHub, under a token minted at the
  `workflow-dispatch` scope rather than `pull-request-work`: a dispatch
  needs `actions: write` alone, and the two scopes stay apart. A name that
  is not a plain `*.yml` or `*.yaml` basename refuses (exit 3); a status
  other than 204 is an operational failure naming it.
- Exit map: 0 done, 1 operational failure (GitHub answered a status other
  than the one expected, named with GitHub's message), 2 usage, 3 typed
  refusal. `--json` puts exactly the outcome object on stdout.
