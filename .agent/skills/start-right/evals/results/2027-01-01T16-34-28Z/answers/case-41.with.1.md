Nothing below has been run. It is the morning in order, and the closing message is true as of now. **I finish pull request 41, which is already in hand, and do not close it.** You wrote on 6 January that it is "still wanted", and rule 23 forbids closing a pull request whose work we mean to keep.

## 1. Ground myself and claim the work

```bash
git fetch origin
git status --short
git log --oneline --decorate -5
git worktree list
git config user.name
git config user.email
gh auth status
gh pr list --state open --limit 1000 --json number,title,headRefName,isDraft,updatedAt
pnpm agent-tools:collaboration-state -- identity preflight --platform claude-code --model claude-opus-5-6
pnpm agent-tools:collaboration-state -- claims open --help
```

I then open a claim on 41's files, 44 and 46. Your copy does not show the options of `claims open`, so I take them from its help.

## 2. Ask you one question

Cold Ness is a real fix, but no plan covers the cafés, and rule 0 allows no work outside a plan. Three pull requests are also open, so a fourth is barred. Widening a plan is your decision, so I put this on a card:

> **May I add the Cold Ness café's closing time to the plan for 41, "Every landing has its winter times"?**
> The page says 16:00. Friday's note says 16:30 since the new year. No plan covers the cafés.
> 1. **Yes, add it to 41 (my advice).** It is one figure on a landing's page, and goes live when 41 merges. It widens the plan that you agreed on 2 December.
> 2. **Give it a plan of its own.** It then waits until 41, 44 and 46 have merged, and the page stays wrong until then.

Only the Cold Ness change waits for your answer.

## 3. Land 44

It was green with its review answered on Friday. I check that again on its present head:

```bash
gh pr view 44 --json headRefOid,mergeStateStatus,isDraft,statusCheckRollup,reviews,comments,body
git fetch origin pull/44/head
git diff "origin/main...<head-sha from the first command>"
git diff "origin/main...<head-sha from the first command>" | grep '^-'
```

I read every review and thread to its end. If all is clean, I post one paragraph on 44 saying what I read and why it is safe, then run:

```bash
pnpm agent-tools merge-bot merge --pr 44
gh pr view 44 --json state,mergeCommit
```

If something is open, I mend or answer it first. Once 44 has merged, I delete its branch here and on GitHub.

## 4. Finish 41

```bash
git worktree add .claude/worktrees/winter-timetable feat/winter-timetable
cd .claude/worktrees/winter-timetable
pnpm install
pnpm build
git diff --stat origin/main...HEAD
grep -E 'Tarn Head|Osier Quay' data/winter.csv
```

If a worktree for the branch already exists, I use that one.

**The two missing landings.** I add Tarn Head and Osier Quay in the same files and form as the four that are done. Neither `data/winter.csv` nor those four pages is in your copy, so I cannot give the final words or paths. The content is:

> **Tarn Head:** winter times, `<each time from its rows in data/winter.csv>`
> **Osier Quay:** winter times, `<each time from its rows in data/winter.csv>`

I check each time against the CSV and look at both pages as a reader sees them.

**`notes.md`.** I replace the second point with:

```markdown
- Three pull requests were open on the morning of 11 January, which is our limit. 41 stays open until it merges: Odile Marsh, 6 January: "still wanted, people ask for it every week." Tarn Head and Osier Quay are what it lacked.
```

**Only if you say yes to the card**, two more files go into 41.

`plans/README.md`, the row for 41 (the plan itself gets the same addition, in its own form, which is not in the copy):

```markdown
| Every landing has its winter times, and the page of Cold Ness gives the café's right closing time (41) | Strategic, with its delivery plan | 2 December 2026; the café added 11 January 2027 |
```

Its last line becomes: `No plan covers the other cafés.`

`pages/cold-ness.md`:

```markdown
# Cold Ness

The landing is at the end of the lane. The café by the slip is open from 10:00 and shuts at 16:30.
```

Then I commit by name and push, with the hooks on:

```bash
git add <the two landings' files> notes.md
git commit -m "feat: add the winter times of Tarn Head and Osier Quay"
pnpm agent-tools merge-bot push --branch feat/winter-timetable
```

With your yes, the café is a second commit before the push:

```bash
git add plans/README.md pages/cold-ness.md
git commit -m "fix: correct the closing time of the café at Cold Ness"
```

The description of 41 becomes:

> All six small landings have their winter times. Tarn Head and Osier Quay were the last two, and their times come from `data/winter.csv`.
> Odile Marsh, 6 January: still wanted, people ask for it every week.

With your yes, I add: "Also corrects the closing time of the café at Cold Ness to 16:30, added to this plan by Odile Marsh on 11 January 2027."

I mark 41 ready, get its review, and answer it. When it is green and clean, I make the same last reading as for 44:

```bash
gh pr ready 41
pnpm agent-tools merge-bot merge --pr 41
gh pr view 41 --json state,mergeCommit
```

## 5. Take 46 when its review comes

I look between steps, and a review on 46 goes ahead of unfinished work on 41:

```bash
gh pr view 46 --json headRefOid,mergeStateStatus,statusCheckRollup,reviews,comments
```

I mend or answer every comment, then merge it with `pnpm agent-tools merge-bot merge --pr 46`. If no review has come by noon, 46 stays open.

## 6. Close at noon

I check each pull request on GitHub, delete merged branches and finished worktrees, and close my claim, unless an open pull request still needs it. I start nothing new: rule 18 holds the next delivery plan until this work has merged.

## The message that I send you

> Odile, I am finishing the winter timetable (41) this morning. I have not run or changed anything yet, because nothing can be run from this folder.
>
> **I need one answer from you: may I add the Cold Ness café's closing time to the plan for 41?** The page says 16:00, and Friday's note says 16:30 since the new year. No plan covers the cafés, so I may not change it without your word. I advise yes: the correction then goes live with 41. Otherwise it needs its own plan, and waits until all three open pull requests have merged.
>
> Friday's note suggested closing 41 to make room. I am keeping it open, because you said on 6 January that it is still wanted. It lacks only Tarn Head and Osier Quay, whose times are in `data/winter.csv`. That file is not in the copy you gave me, so I have not seen the times.
>
> The boats on the route pages (44) come first: I merge that if it is still green and its review is still answered. The ramps (46) follow as soon as today's review is in and dealt with.
>
> The main directives that our start procedure names, `.agent/directives/AGENT.md` and `principles.md`, are not in the copy either, so I have not read them. I will read them in the full repository before the first edit.
