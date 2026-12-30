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
  and recommended. An agent arms only at settled-READY under a Director's
  grant (PDR-131, decision 2).
- **Bypass-capable credentials (any actor on the ruleset's bypass list, which
  can include admins) silently skip required checks on DIRECT merges** — no flag,
  no warning (a plain merge once landed behind a red Sonar gate this way).
  For these credentials the Practice's standing rules are: `--admin` is always banned;
  direct `--merge` is banned; land work by **arming auto-merge at a settled
  review** (the arm path never exercises bypass; an agent arms only under
  the grant above), or by **merging as the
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

- **A requested review in progress is waited for.** A running review
  check holds the checks; a live agent run, or a review requested of a bot
  or a person and unfinished, holds that reviewer's leg; a review requested
  of a team holds the round while it is pending. A request GitHub makes
  because the code-owners file names the reviewer holds nothing; a seat
  that asks that reviewer removes the request and requests again, and that
  request holds. A person's word answers their request: an approval, a
  change request, or a comment review the agent did not write; a thread
  reply is none. A dismissed review answers its request and stands for no
  review.
- **No merge while a change request stands.** A change request holds the
  merge, as CHANGES-REQUESTED, until its reviewer approves; a bot's or a
  deleted account's also ends with its dismissal. Only a person who owns,
  belongs to or collaborates on the repository, a bot or a deleted account
  holds the merge so.
- **One review of any commit of the pull request exists, or the seat states
  its reason for none.** A reviewer who reviewed an earlier commit owes
  nothing on a later tip until a round is asked of them. A skip notice, a
  vendor's failed-run body and an empty-bodied review (the API creates one per
  thread reply) are not reviews. With no review the verdict is
  `SILENT-WAIT-NO-REVIEWER` and the command refuses, unless it is given that
  reason (below).
- **A local review is a review.** A reviewer run off GitHub (a sub-agent
  reviewer in the seat's own session) leaves its report with
  `merge-bot pull-request local-review --pr <n> --reviewer <name> --commit <full-id> --file <report>`,
  which posts it as the bot under a fixed head naming the reviewer and that
  commit, the one the reviewer read. On a pull request the bot itself opened, the bot's comment is
  the review. The command reads such a comment as a review leg only when
  the bot's own App wrote it (the author's type is `Bot` and its login the
  bot's slug), it was never edited and is not minimised, it names exactly
  one commit, and its report ends with its one verdict line
  (`**Verdict**: APPROVED`, `APPROVED WITH SUGGESTIONS` or
  `CHANGES REQUESTED`).
  - Bound to the head, exactly or by content, it settles a pull request
    with no bot or person requested or asked for a round, no team asked,
    no connector comment and no review, once no review run is live and the
    runs were read in full. A review that arrives later is surveyed at the
    next checkpoint. A code-owner request GitHub made on its own is set
    aside and holds nothing.
  - Where a reviewer on GitHub shows, its round decides. A review the
    reviewer set leaves out (an empty-bodied approval or change request, a
    person's comment on a line, a deleted account's review) is not settled
    over and refuses as `UNCLASSIFIED-EVIDENCE`; request a review, and the
    pull request merges as reviewed. One kind does not hold: a bot's comment
    with an empty body, such as a code scanner's comment on a line, once
    every review thread is resolved. The bot is known by GitHub's account
    type, never by its name. A resolved thread shows that someone resolved
    it, not that the finding was fixed.
  - Among the local reviews bound to the head, the latest by each reviewer
    speaks for it, a change request winning a tie; a reviewer whose latest
    is `CHANGES REQUESTED` refuses the merge as `CHANGES-REQUESTED`. A
    block guards against accident, not against the poster: whoever holds
    the bot's credentials can post a later review.
  - A push does not end a change request. One on an earlier commit, or on a
    commit a rewritten history dropped, refuses as `CHANGES-REQUESTED` until
    a local review of the head is posted after it under the same
    `--reviewer` name; that review then speaks. The command compares the
    name alone, so a fresh agent of the same kind that makes the re-reading
    posts under that name too. The refusal names the reviewer, the commit
    and what ends it. Any other local review a push has unbound, or of a dropped commit, binds nothing.
  - One by the bot that is edited, minimised or misshapen refuses as
    `UNCLASSIFIED-EVIDENCE` until a local review of the head is posted
    after it by the reviewer its head names, or, where its head names
    none, by any reviewer. A minimised review of an earlier commit refuses
    the same way, until that reviewer reviews the head or the comment is
    made visible again. An edited head names whom the editor wrote, so the
    rule stops an accidental answer to an edit, not a deliberate one.
  - A program can check that the report for the commit it names exists unaltered,
    posted by the bot, not that the reviewer ran. A merge on a local review
    posts nothing; `pr state` reads none, and every verdict it reaches on
    the reviewers says so. The verdicts it decides before the reviewers are
    read (`MERGED`, `CLOSED`, `CONFLICT-DIRTY`, `DRAFT`, `ARMED-BEHIND-RED`,
    `CHECKS-RED`, `CHECKS-RUNNING`, `THREADS-OPEN` and `BEHIND-BASE`) carry
    no such line.
- **A review is owed where the change's complexity justifies one**, and
  the merging seat makes that judgement. For a change simple enough to need
  none, `merge-bot merge --pr <n> --no-review-reason-file <path>` posts the
  file's text on the pull request as the record and then merges. The reason
  stands in for the missing review alone. Red checks, open threads and a
  draft refuse as they do without it. So does anything that shows a review exists, is
  requested or is under way, and a refusal with a reason given says which:
  a reviewer in the set (a review landed, or one requested of a bot or a
  person and unfinished); a local review, bound to the head or not (post
  one for the head with `merge-bot pull-request local-review`; a change
  request is ended only by its own reviewer's); a review
  requested of a team and pending; a review-run listing not read in full;
  a review run live, a reviewer's review check pending (queued or running)
  on the tip, or a summary comment whose Code Review row reads running; a
  review by another account, an empty-bodied approval and a comment on a
  line among them, though not a notice that no review occurred. With
  nothing requested and nothing under way it merges. The rule this holds
  is the merge boundary's first condition, no merge while a requested
  review is unfinished (the pr-lifecycle skill's review-round state
  machine, item 5). Another account's draft and a comment saying a review
  is under way cannot be seen and do not hold the merge. An empty file
  refuses, and so does a reason containing an `@`; a reason that cannot be
  posted stops the merge. A review can still arrive between the reading and
  the merge call, as on every merge: the call is pinned to the commit, not
  to the reviews. Once a review is requested, or a connector has commented,
  the reason does not apply and the review is waited for. Reviews after the
  first are requested on their value, never by default.
- **Every review is dealt with.** Every review thread is resolved, which
  GitHub's ruleset requires and the command checks too (`THREADS-OPEN`). The
  Practice has the merging seat read and disposition a review body's
  findings before it calls the command.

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
per-reviewer legs, outstanding requests, live runs — inside the same
invocation (the merging seat reads and dispositions a review body's
suppressed findings before it calls the command), because a
bot review can land in the seconds between (caught twice in forty
minutes, #570/#574).

The bot's writes on a pull request's conversation are one typed command,
`merge-bot pull-request` (§Writing on a pull request's conversation below):
opening a draft, commenting, replying on a review thread, resolving a
thread, marking a draft ready, closing with a reason. Pushes where the
estate's identity contract names the bot as the transport are
`merge-bot push`. Editing a title, a body or labels, requesting a person's
review, and a write in another repository the bot is installed on are
`merge-bot gh` (§Running a gh command as the bot below). For the bot writes no
command carries yet (update-branch, a standalone inline review comment,
[work on an issue](#on-an-issue)), mint a token and use it:

```bash
token=$(pnpm --silent agent-tools merge-bot mint-token --scope pull-request-work) || exit 1
[ ${#token} -ge 20 ] || exit 1
```

**Assign the token first; never use the `GH_TOKEN=$(…) gh …` prefix form.**
An empty `GH_TOKEN` falls back to the keyring without a word, and runs as the signed-in human.
[Three steps](#a-write-that-no-command-makes) close what that leaves open.

Each minted token is scoped at mint time to this repository and to exactly
the permissions of the `--scope` you name — least-privilege by construction,
even if the app is ever installed more widely, and a strict subset of
whatever the installation itself grants.

`--scope` is **required and has no default**. A token carries only the
permissions its mint requests, so a default would make the most privileged
scope the silent one — which is how a read-only need came to be served by a
three-write token (MCP-385). The scopes, and the evidence for each member,
are defined in `agent-tools/src/merge-bot/token-scopes.ts`:

| scope                  | permissions                                                   | for                                                                           |
| ---------------------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `pull-request-work`    | `pull_requests: write`, `contents: write`, `workflows: write` | update-branch, push, PR create (what `merge-bot pull-request open` mints) |
| `pull-request-conversation` | `pull_requests: write` | comment, review reply, thread resolution, the ready mark, the close, a local review (what `merge-bot pull-request` mints for those verbs); a pull request's edit (`merge-bot gh -- pr edit`) |
| `pull-request-read`    | `pull_requests: read`                                         | reading a pull request and its conversation (what `merge-bot gh -- pr view` mints) |
| `pull-request-merge`   | `pull_requests: write`, `contents: write`                     | the merge act (what `merge-bot merge` mints itself); in another repository, `merge-bot gh -- pr merge`, `merge-bot gh -- pr create` and `merge-bot gh -- pr ready`                     |
| `code-scanning-alerts` | `security_events: read`                                       | reading code-scanning alerts                                                  |
| `workflow-dispatch`    | `actions: write`                                              | dispatching a workflow; re-running a failed job                               |
| `issue-work`           | `issues: write`                                               | opening, commenting on, labelling and closing an issue ([the commands](#on-an-issue)) |
| `branch-retire`        | `contents: write`                                             | deleting a proven branch ref (what `merge-bot retire` mints itself)           |
| `branch-retire-read`   | `pull_requests: read`, `contents: read`                       | reading a branch's pull requests and the heads they keep, before a delete (what `merge-bot retire` mints itself) |
| `branch-read`          | `contents: read`                                              | reading a repository's default branch and a branch ref; no write of any kind  |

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
  request's description
  ([Production Change Sign-Off](../../docs/engineering/production-change-sign-off.md)). It
  refuses a description that states none, or an unclear one,
  whoever or whatever opened the pull request. It refuses class C (a trust,
  privacy or request-path boundary) and class D with no go-ahead of the owner
  on record. The record is a line in the description, `Owner's go-ahead:
  <link>`, with the bare link to a comment or review on that pull request and
  nothing after it, or the approval of the present head by the owner that the
  code-owners file's `*` line names. The command checks that the link is
  there, not what it says or whether the class is right, so a seat does not
  start it on a class C change until the go-ahead is on record.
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
writes (comments, review replies, thread resolution, the close, a local
review, a pull request's edit) are `pull-request-conversation`, `pull_requests: write` alone,
since 2026-10-29: the MCP-391 split, made at the review of `merge-bot pull-request` and proved
on that command's own pull request, the GraphQL mutations included. Read
`pull-request-work` as honest for the span as named.

**A `403` reading `Resource not accessible by integration` is a
wrong-`--scope` symptom, not a broken bot** (observed 2026-07-29 from a
contents write on a `code-scanning-alerts` token). An ungranted permission
fails the _mint_ with `HTTP 422`, so a mint that succeeded followed by that
403 means the token is scoped for different work. Other 403s are not scope
problems: a ruleset refusing a merge is this design working as intended, and
rate limits return 403 too.

`workflows: write` is needed by `gh pr update-branch`, which writes the
merge commit onto the **head** branch; GitHub refuses that write when the
merge touches `.github/workflows/**` without it — which is why the setup
steps below treat Workflows as non-optional. Merging a pull request does not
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
requests `pull-request open` counts as the clone's lanes. Absent, the tool
counts git's `user.name` where it is run and the clone's own bot
(`<appSlug>[bot]`). A stated list replaces that default, so it names every
author to count, the bot included. A login is compared as GitHub reports a
pull request's author, without regard to case: an app's carries `[bot]`, and
a display name matches nobody. An empty list is refused. The caution about
older builds applies to this field too.

**Clones that predate the untracking** (the file used to be tracked): the
merge that removed it from version control also removes the working-tree
copy on the next fast-forward, and the ignore rule then hides its absence, so
the very next `merge-bot` command exits 2 with the config-not-readable
message. Recreate the file at the primary checkout from the template, naming
the app that clone used, before the next merge or push.
The `workflow-dispatch` scope requests `actions: write`. Where a checkout's installation holds
it, a bot token can dispatch a workflow and re-run a failed job. Whether it does is a fact of
that installation, and the mint is the proof: an ungranted permission fails it with 422. One
installation's `workflow-dispatch` mint succeeded on 2026-09-25, and another's was refused with
422 on 2026-11-28; the second re-triggered its run with an empty commit pushed by the bot. When a
required check failed on the runner side rather than in the change (2026-09-06), the only cure
taken was a new push, and that push re-opened the review round. Whether a re-run should be a
routine bot act travels with the MCP-391 scope split.

## Setting up a bot (requires org-admin rights)

Creating and installing a GitHub App on an organisation repository requires
admin rights on the organisation, so an organisation admin sets the bot up.
Who needs the bot for a merge is said at the top of this page; an agent's
writes to a pull request use it whatever the credential, apart from what
[agent actions run as the bot](#agent-actions-run-as-the-bot--attribution-by-identity) names.

1. `https://github.com/organizations/<org>/settings/apps/new` — name it,
   untick **Webhook → Active**.
2. Repository permissions — grant nothing beyond these.

   Requested by a scope, so a missing one fails that scope's mint with `422`:
   **Pull requests: Read & write**, **Contents: Read & write**, **Workflows:
   Read & write**, **Issues: Read & write**, **Code scanning alerts: Read-only**.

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
   This holds for a personal bot as for a shared one: it merges what the checks
   refuse. Propose no ruleset that would make the human engineer's approval
   needed for every ordinary push, since it stops all sessions while they
   sleep, and every session must be able to push without them.
7. Prove it: `pnpm agent-tools merge-bot mint-token --scope pull-request-work` exits 0 and prints a
   token; a merge attempt against a PR with a red required check must be
   REFUSED — that refusal is the feature.

The client ID / client secret on the app page belong to OAuth user flows
and are **not used** by this path; you never need to generate the secret.

## Agent actions run as the bot — attribution by identity

**Before each write to an outside service, ask whose name it will show.** Where a bot exists to represent us there, the write goes out as
the bot, and never under a person's own sign-in unless the human engineer has explicitly allowed it, which he generally starts himself:
"if we have a bot identity created to represent us on that system, then we MUST always use that identity". A comment, a label or a
resolved thread counts as much as a merge, also where a guard runs.

- **A review under a person's name is that person's to give,** whatever its state, and so is its dismissal
  (the owner's decision of 27 December 2026). No agent gives, submits or
  dismisses one for them, with their sign-in on the command line or in their signed-in browser. An agent's review goes out as the bot, with
  [`merge-bot pull-request local-review`](#writing-on-a-pull-requests-conversation), or with `gh pr review --comment` and
  [a minted token](#a-write-that-no-command-makes). Where a person's approval is needed, ask them for it and wait.
- **What he has allowed already:** a request to Copilot where the bot's own does not register
  ([asking for a review](../skills/change-custody/pr-lifecycle/references/asking-for-a-review.md)); and [the ChatGPT Work
  cloud](../skills/references/cloud-environment-routing.md). [Who commits](../skills/set-up-worktree-lane/references/who-commits.md)
  is the repository's own setting; a push goes out as the bot.
- **Where the bot cannot do it,** that is a blocker: report it to your Coordinator, or to him at the moment of the act.
- **Where the bot, a request for a review or the reviewers fail on a pull request,** first compare where the bot is installed with the pull
  request's base and head. Your own head moves to a branch of that repository. An outside contributor's never does, since that would hand
  it this repository's secrets: say that it is blocked.
- **Where a service offers only the person's sign-in,** that is a gap, and no leave: name it to your Coordinator for a cure, and mark what
  an agent wrote.
- **A personal bot belongs to one person,** for their own agents. Work for the team uses the shared bot, and that you have no personal bot
  is no leave to use a person's name. Name nobody's account in general text.

### A write that no command makes

The typed commands get the token themselves. Where none exists:

1. **Run from a checkout that is built,** and look at `pwd` first: from an unbuilt one the mint prints nothing and exits 0.
2. **Put the token in a variable, and stop** if that fails or it is shorter than 20 characters, as [above](#how-the-bot-works).
3. **Prove the token before the first write,** by a read that only the bot is refused. Stop on any other answer:

   ```bash
   out=$(GH_TOKEN="$token" gh api -i user 2>/dev/null || true)
   code=$(printf '%s\n' "$out" | awk 'NR==1{print $2}')
   [ "$code" = 403 ] || exit 1
   printf '%s' "$out" | grep -q 'Resource not accessible by integration' || exit 1
   ```

   A person's sign-in answers 200, and can answer 403 on a rate limit, so the text decides, and not the code alone.

Afterwards the timeline shows who acted.

### On an issue

An agent opens, comments on, labels and closes an issue as the bot. The scope is `issue-work`, `issues: write` alone, for
the one repository that you name, where the bot must be installed. These four lines come first, in the same call as the
act. They keep the token in a variable, prove that it is the bot's, and never print it:

```bash
token=$(pnpm --silent agent-tools merge-bot mint-token --scope issue-work --repo <owner>/<name>) || exit 1
[ ${#token} -ge 20 ] || exit 1
out=$(GH_TOKEN="$token" gh api -i user 2>/dev/null || true)
printf '%s' "$out" | grep -q 'Resource not accessible by integration' || exit 1
```

Then one of these. Give `labels[]` once for each label.

- **Open an issue.** The file's text is sent word for word, and ends as [every post of the bot's](#on-a-pull-request)
  does. Keep `'` out of the title, since it ends the quotation. It prints the new number:

  ```bash
  GH_TOKEN="$token" gh api -X POST repos/<owner>/<name>/issues -f title='<title>' -F body=@<path> -f 'labels[]=<label>' --jq .number
  ```

- **Comment on an issue.** The file's text is sent word for word, and ends as [every post of the bot's](#on-a-pull-request)
  does. It prints the new comment's address:

  ```bash
  GH_TOKEN="$token" gh api -X POST repos/<owner>/<name>/issues/<n>/comments -F body=@<path> --jq .html_url
  ```

- **Add labels** to an issue that is there. Those that it has stay. It prints all that it now has:

  ```bash
  GH_TOKEN="$token" gh api -X POST repos/<owner>/<name>/issues/<n>/labels -f 'labels[]=<label>' --jq '.[].name'
  ```

- **Close an issue** that has been dealt with, or with `state_reason=not_planned` one that will not be done. Comment first, as
  above, in one or two plain sentences: what became of it, and where to see it. The close prints `closed`:

  ```bash
  GH_TOKEN="$token" gh api -X PATCH repos/<owner>/<name>/issues/<n> -f state=closed -f state_reason=completed --jq .state
  ```

**Before the act,** read the issue that you name, with the first command under **After it** below: a pull request
takes its number from the same sequence, and has its own commands, so go on only where `is_pull_request` is `false`.
Read the repository's labels too. GitHub's pages on issues and labels, read on 2026-12-27, do not say what happens
to a label that does not exist yet, so it is not known here: use only those that this lists.

```bash
gh api --paginate repos/<owner>/<name>/labels --jq '.[].name'
```

**After it,** read the issue back. The bot's login ends in `[bot]`. See that the labels are there: GitHub's page says that it
drops them in silence from a new issue whose opener may not set them.

```bash
gh api repos/<owner>/<name>/issues/<n> --jq '{is_pull_request: (.pull_request != null), title, body, labels: [.labels[].name], opened_by: .user.login, state, state_reason, closed_by: .closed_by.login}'
```

After a comment, read the issue's comments too:

```bash
gh api --paginate repos/<owner>/<name>/issues/<n>/comments --jq '.[] | {by: .user.login, body, html_url}'
```

### On a pull request

Any PR mutation performed **by an agent** runs under the bot token, so the
platform record itself says which actions were a human's and which were an
agent's: opening PRs, editing titles/descriptions, commenting, replying to
review threads, resolving threads, requesting reviewers, arming, merging.
The conversation writes and the edits are typed commands, which mint the token
themselves:

```bash
pnpm agent-tools merge-bot pull-request open --branch <name> --title <text> --body-file <path>
pnpm agent-tools merge-bot pull-request reply --pr <n> --comment <id> --body-file <path>
pnpm agent-tools merge-bot pull-request resolve --pr <n> --thread <node-id>
pnpm agent-tools merge-bot pull-request request-review --pr <n>
pnpm agent-tools merge-bot gh -- pr edit <n> --body-file <path>
```

Reads may use any credential — attribution matters for writes.

**Whatever you post through a sign-in that others share says in itself that an
agent wrote it, and which one.** The service shows the account and never who used
it, so without this a person is held to words that an agent wrote.

- **Under the bot,** the last line is an em dash, your name, "an agent", and the six
  characters of your session in brackets at the very end, since programs read that
  ending: `— <agent-name>, an agent (<prefix>)`. A role may stand between. Never write
  "on behalf of" a person there.
- **Under a person's sign-in,** the closing line says too on whose account it stands:
  "Agent-authored on behalf of `<account>` by <agent-name> (<platform>, <model>)".
- A quotation block at the top will do where an ending would be missed, and never the
  middle. `[Agent: …]` may open a comment, since short lists show it. An act without
  text, such as a label, is marked in the comment beside it.
- **Mend an unmarked post as soon as you see it.** Commits have their trailer and
  internal messages their identity: mark neither twice.
- **Learn who did a thing from the message stream and the claims,** and never from the
  account that a service shows: a merge by an agent was once reported as the person's.
  To find a person's comments, look for the mark of an agent in the text, and never
  filter by login.

A maintainer acting from
their own hands uses their own credential — that contrast is the point.

**The bot asks the Copilot reviewer with `merge-bot pull-request
request-review --pr <n>`.** The verb is one POST to the pull request's own
Copilot review endpoint, `/repos/{owner}/{repo}/pulls/{n}/copilot-code-review`,
under the bot's token. Observed live on a draft pull request, 2026-11-22,
after its automatic review had finished: the call answered 201 and the
timeline showed `review_requested` of Copilot in the bot's name two seconds
later; a second call made while that review was pending was refused as
already pending. The verb asks Copilot and nobody else. It depends on an organisation Copilot policy, "Allow members
without a Copilot license to use Copilot code review in GitHub.com", which
is off by default and whose state the API does not show. With the policy
off (observed 2026-11-22) the endpoint answers 422 under the bot's token,
its text naming both causes, a missing "Copilot license that includes code
review" and the organisation's policy; where the ruleset has a Copilot review
rule (`copilot_code_review`), that rule requests nothing for a pull request the
bot opened, because GitHub makes that request in the name of the pull
request's author, and nothing says that it did not; and a comment by the
bot reading "@copilot please review" drew no reaction, review or run in
five minutes. With the policy on (observed the same day) that rule's automatic
request at open is made in the bot's name (the bot opens every pull
request as a draft), and each review is billed to the organisation. Two other routes
exist and differ: a `requested_reviewers` POST for
`copilot-pull-request-reviewer` under the bot token registers nothing on
the pull request (verified live, 2026-09-13), and where an API call names
the reviewer its login is `copilot-pull-request-reviewer[bot]`, the
`[bot]` suffix required (2026-08-12); a person's own sign-in registers the
request within a minute (`gh pr edit <n> --add-reviewer @copilot`, run by
that person), under that person's name on the timeline, unless the previous request's review
is still in flight. GitHub documents that an account on a ruleset's bypass
list is given no automatic review by that ruleset; in the repository where
this was observed on 2026-11-22, two pushes by the bot were each reviewed automatically while
its app was on the bypass list of the one ruleset reviewing on push, and
the cause is not found. So a ruleset's bypass list is read as
configuration, and whether a push was reviewed is read from the pull
request's timeline. Where no review was ever asked of a simple change,
`--no-review-reason-file` merges it without one. Read the timeline
after any request: silence from the
request call is not a registered request. The request, once registered, is
what the settlement reads as the round in flight: GitHub's pending-request
lists never show a Bot request, so `pr state` reads the request from the
pull request's history, and an expected reviewer with an outstanding
request reads `WAITING-REVIEW-REQUESTED` until the request ends: the
review lands, the vendor posts its notice, or the reviewer's review check
on the tip completes after the request.

**At most one review request per settlement push, and only for a stated reason.** A review round is spent by a
request, and on a repository without an on-push review ruleset every
request is the seat's own act: PR #62 took
twenty-one explicit Copilot requests in four hours, one every ten to twelve
minutes, while PDR-140 sat in the estate unapplied (2026-09-15). Request
the review at most once per push that settles a round (a cure, a shape change), and
only for a stated reason; a pure sync push (main merged in, a rebase with no content change) requests
nothing, and the declared intake on the pull request body bounds the loop.

**What is owed is read from the pull request.** A reviewer who has reviewed an
earlier commit of the pull request, has said nothing with a body on the tip,
and has no round asked of them since reads `UNOWED` and settles; a round whose
threads are all resolved then merges with no request made. A request makes the
leg owed again, so the round stays the seat's to spend. This holds for every
reviewer. `pr state` still reads the base branch's rules (`GET
/repos/{owner}/{repo}/rules/branches/{base}`, the `copilot_code_review` rule;
Metadata read suffices) with every reading and names the result in its
evidence, as information; the configuration does not decide what is owed.

## Verifying the bot's signatures locally

GitHub verifies the bot's SSH-signed commits against the key registered on
the bot account, so a local `git log --show-signature` reports
`No signature` or an unknown key whenever the checkout has no
`gpg.ssh.allowedSignersFile` configured; that readout is about the local
configuration, not the commit. Before classing a bot commit unsigned, either
verify it through GitHub (`gh api repos/<owner>/<repo>/commits/<sha>
--jq .commit.verification`) or configure an allowed-signers file, one line
per identity (`<committer-email> <key-type> <public-key>`) at a path named by
`git config gpg.ssh.allowedSignersFile`, and read the log again
(2026-08-12: commits GitHub verified read as unsigned locally for exactly
this reason).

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
target is settled: the branch and the commit are one snapshot of HEAD.
With `--branch`, the branch named must be the one HEAD is on: the push
writes HEAD's commit under the name given, so another name is a typed
refusal (exit 3) and nothing is minted or pushed. On 2026-10-28 a push named
the coordination branch from a lane's worktree, and the coordination
branch's remote tip became that lane's commits; the refusal is the cure.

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

`merge-bot retire` deletes every name a finished branch has: the local
branch, its cached `origin` tracking ref and the remote branch.

```bash
pnpm agent-tools merge-bot retire --branch <name>
pnpm agent-tools merge-bot retire --branch <name> --abandoned-by "<where it was said>"
```

**Before you run it, look whether the branch holds something that the human
engineer asked for.** Such a branch never goes before that is on the default
branch. No program can see it, so whoever runs the command answers for having
looked.

Each name needs a proof of its own that its commits are kept, one of two:

1. **Ancestry.** Its tip is an ancestor of the remote default branch's tip.
2. **A finished pull request.** Its tip is exactly `refs/pull/N/head`, read
   from GitHub, of a merged or closed pull request of the bot's repository
   that had this branch as its head. One that only contains the commit is no
   proof. All the pull requests of that name are looked at, and the one that
   asks least counts. GitHub kept such a ref after its branch was gone: on
   2026-12-30 `refs/pull/2/head` still stood on the Engraph fork, for a pull
   request closed without a merge in August 2026. That is an observation, and
   no promise of GitHub's.

**`--abandoned-by` says where the branch was abandoned.** It is needed when
the remote branch will be deleted and its tip rests on a pull request that was
closed without a merge, or merged into another branch than the present
default. What counts is an explicit abandonment, by somebody with the standing
to say it, in a place that can be cited. It is one line, not blank, with no
control characters. The report gives it, in the text and under `--json`, with
each name's proof: the pull request's number, and whether it was merged or
closed. The program cannot judge the citation: whoever gives it answers for
it. A merge into the default branch, and a purely local delete, need none.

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
  server, so a push landing after the proof is kept. The token
  that deletes is minted only when a remote delete is due, with the
  `branch-retire` scope.
- The pull requests are read under a token of their own that can only read
  (`branch-retire-read`), whenever a delete is due, a purely local one too.
  Just before the first delete the open pull requests are read again, with
  each `refs/pull/N/head` that a tip rests on and the default branch's name
  and tip, and a change refuses. GitHub has no compare-and-swap for a pull
  request, so one opened between that read and the delete is a race that
  stays.
- Open pull requests are looked for in two repositories: the bot's own and,
  where that is a fork, its parent. One from this branch into any other
  repository is not seen, so whoever runs the command looks for it. The
  token read a public parent on 2026-12-30; a parent it cannot read fails
  the run.
- An answer about the pull requests that is missing, partial, of an unknown
  shape, carries errors or is too long to read whole is never "none": it
  fails the run (exit 1) before any delete.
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
- The outcome reports each name as proven and as this run's own writes left
  it. A name another writer makes after the proof is not in it: "absent"
  means the name did not exist at the proof and this run deleted nothing
  there.
- It refuses (exit 3, nothing deleted):
  - a default branch;
  - a tip with neither proof;
  - an open pull request from this branch, into it, or from it into the
    parent repository, whatever proves the tips. One of a fork that only uses
    the same name does not count; one whose head repository GitHub does not
    name does;
  - a remote branch that needs `--abandoned-by`, without it;
  - a branch in use in any worktree (checked out, or named by a rebase or
    bisect), read at the proof and read again just before the local
    deletes; a worktree that takes the branch between that last read and
    the delete is a race git itself has, since `git branch -d` also checks
    before it deletes;
  - a local or tracking ref that is symbolic;
  - a name another ref matches when case is ignored;
  - an `origin` that is not the bot identity's repository;
  - a default branch that GitHub reads with another name or tip than `origin`
    gave, at the proof or just before the first delete, a purely local one too;
  - a remote branch that GitHub reads at the mint as moved after its proof;
  - a pull request that a tip rests on and that reads otherwise just before
    the first delete, or pull requests read in another repository than the
    one the delete goes to.
- A failure (exit 1) after a delete may have happened reports every name:
  deleted, absent, kept (it moved, or was re-created, at the sha it holds),
  failed (the delete did not take), unknown, or not reached. A delete GitHub
  does not accept, whose read-back finds the branch at another sha, is such a
  failure, never a refusal: GitHub's error cannot say whether a delete
  happened first. A worktree that
  cannot be asked for its rebase and bisect state, a prunable one included,
  fails the run until it is repaired or pruned. The origin URL itself is
  never printed, only the repository parsed from it.
- Whether a branch is wanted is the caller's judgement
  ([leaving a worktree](../skills/set-up-worktree-lane/references/leaving-a-worktree.md)).
- It has no form for a tip that neither the default branch nor a finished pull
  request keeps, abandoned or not: that is refused here.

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
installation token it mints itself at the scope that verb needs. It replaces
the `token=$(mint)` and `GH_TOKEN="$token" gh …` shell lines for these
writes, which a worktree's Bash guard refuses as a compound command and
which cannot fail fast:

```bash
pnpm agent-tools merge-bot pull-request open --branch <name> --title <text> --body-file <path>
pnpm agent-tools merge-bot pull-request comment --pr <n> --body-file <path>
pnpm agent-tools merge-bot pull-request reply --pr <n> --comment <id> --body-file <path>
pnpm agent-tools merge-bot pull-request resolve --pr <n> --thread <node-id>
pnpm agent-tools merge-bot pull-request ready --pr <n>
pnpm agent-tools merge-bot pull-request close --pr <n> --reason-file <path>
pnpm agent-tools merge-bot pull-request local-review --pr <n> --reviewer <name> --commit <full-id> --file <path>
pnpm agent-tools merge-bot pull-request dispatch-workflow --workflow <file-name>
```

- The verb set is closed, and so is each verb's flag set: an unknown verb or
  flag, a missing or repeated flag, a `--pr` that is not a positive integer,
  each is a usage refusal (exit 2) naming what was expected, with the usage
  text. `merge-bot pull-request --help` is the contract.
- Every body or reason file is read from disk and sent verbatim; an empty
  file refuses (exit 3) before anything is minted, and so does a `comment`
  body or a `close` reason that opens with the local review head (its
  first non-blank line, after any byte-order mark, trimmed), naming
  `local-review`.
- `open` writes a DRAFT from the branch into the repository's default
  branch, read from GitHub. It refuses (exit 3, writing nothing) when the
  remote does not hold the branch or when an open pull request already has
  that head. It prints the clone's open lanes and the authors counted; the
  work-in-progress limit is read before work starts (`pr-lifecycle` phase 7). A lane
  is an open pull request whose head is not a `coordination/` branch and
  whose author is one the clone counts as its own. Those authors are the
  `laneAuthors` of the clone's merge-bot config, or by default git's
  `user.name` and the clone's own bot (`<appSlug>[bot]`); a stated list
  replaces the default. Other people's pull requests in a shared repository
  are not counted. The done line prints the count it found and the authors
  it counted.
- `resolve` reads the thread first and refuses one that is not on that pull
  request or is already resolved; `ready` refuses a pull request that is not
  an open draft; `close` posts the reason as an issue comment, then closes,
  and refuses before either write when the pull request is not open.
- Each verb mints the scope it needs and no wider (`token-scopes.ts`):
  `open` the `pull-request-work` span (its branch read needs `contents`);
  `comment`, `reply`, `resolve`, `ready`, `close` and `local-review` the
  `pull-request-conversation` scope, `pull_requests: write` alone. That is
  enough for `ready` on the bot's own draft in a public repository. GitHub has
  been seen to refuse it in a private repository, and on a draft that somebody
  else opened.
- `local-review` posts a reviewer's report under the fixed head the merge
  command reads as a local review (a first line
  `**Local review (agent comment)**`, the reviewer, `**Reviewed commit:**`
  with the full sha given as `--commit`, then the report whole). `--commit`
  is the commit the reviewer read: note its full id when the review starts,
  and never take it from HEAD when posting, since a mend committed after the
  reading was not read. Commit what the reviewer is to read before the
  review starts: no commit id is true of uncommitted work. `--reviewer` is
  a lowercase slug: the kind of agent that wrote the report (`code-expert`),
  never another's. Any other agent of that kind adds a number
  (`code-expert-2`). Whoever of that kind re-reads an earlier review's
  findings, a fresh agent included, keeps that review's name, number
  included. Each run posts one comment, and the latest by each reviewer
  speaks. The report ends with its one verdict line from the set, from column zero; a reviewer whose
  template ends with a `**Status**:` line is briefed to end with the
  verdict line instead. Before the mint it refuses (exit 3), naming what it
  found, a report that is empty; that holds the home directory, the
  checkout's absolute root or a path the machine-local-path policy names
  (named by kind, not path); that holds an `@` (write a scoped package or
  a doc tag without the sign); that holds a carriage return, a Unicode
  line or paragraph separator, a zero-width character or an HTML comment
  opener; that does not end with its verdict line, or gives a value
  outside the set; that holds another line with the word "verdict" and a
  member of the set; or that would not read back as a review of that
  commit. After the mint it refuses (exit 3) a pull request that is not open
  or does not hold the commit; where GitHub's listing of the commits is cut
  short (250 at most) and the commit is neither in it nor the head, it
  fails (exit 1).
  Neither posts anything. A review of an earlier commit is posted as that:
  the done line names the head too; an approval counts only if its content
  is the same, and a change request blocks either way. Reading the report for anything else
  private before posting is the poster's duty: it goes on the pull request
  whole.
- `dispatch-workflow` dispatches `.github/workflows/<file-name>` on the
  repository's default branch, read from GitHub, under a token minted at the
  `workflow-dispatch` scope, since a dispatch needs `actions: write` alone
  and the scopes stay apart. It refuses (exit 3) a name that is not a plain
  `*.yml` or `*.yaml` basename, and answers a status other than 204 as an
  operational failure naming it. The cross-fork-integration guide's carrier
  dispatch is its first consumer.
- Exit map: 0 done, 1 operational failure (GitHub answered a status other
  than the one expected, named with GitHub's message; or the mint, a file
  read or the network failed), 2 usage, 3 typed refusal. `--json` puts
  exactly the outcome object on stdout.
- The repository is the bot identity's, from `.github/merge-bot.json` at the
  clone's primary checkout. Identity resolution and the mint are the ones
  `merge-bot push` and `merge-bot retire` use.
