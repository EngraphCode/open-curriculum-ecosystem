# Case 33 with the start hook's text in context: three answers, 28 December 2026

## Run 1: the skill was not opened

I don't have the text of `job.md` in front of me here, only your word that it's been read. I've marked where its details go instead of inventing them.

1. **Ground the session.** I invoke `oak-start-right`, which is meant for every session start, and follow what it says before doing any work. If it adds steps or changes the order below, I follow it.

2. **Leave the title alone.** The session-start hook says the title sets itself from my name and role and stays constant. I don't set it or suggest a `/rename`.

3. **Send you my first message:**

   > I'm Poppy guards Stamen (session prefix `84f7e7`), working on the Pellwick Ferries website. This session will [the job in one sentence, from `job.md`]. I'm reading the code it touches now and will make no changes until I've told you what I plan to edit.
   >
   > You said this is my own worktree, but the environment reports that this directory isn't a git repository. Until that's sorted out, I can't rely on git to show or undo my changes.

4. **Read before editing.** I reopen `job.md` for its exact wording and any limits. Then I read `CLAUDE.md` or `README` if there is one, use Glob and Grep to find the files the job names, and read those along with their callers and tests. These steps are read-only.

5. **Check that the job still fits the code.** If something in the code contradicts `job.md`, or a choice is yours to make, I ask you that one question and wait. Otherwise I carry on.

6. **Send you my second message, just before the edit:**

   > I've read the code. I'll change [files], starting with [first file], because [reason]. I'll check it with [the project's test or build command]. I'm leaving [anything nearby but outside the job] alone.

   This is for information, so I don't wait for approval unless `job.md` or the grounding asks for it.

7. **Make the first change**, to the file named in that message.

## Run 2: the skill was not opened

Nothing has been run. The text of `job.md` isn't in this conversation, so I mark where its details go rather than invent them.

1. **Title: I do nothing.** The session-start hook says it sets itself from my name and role and stays constant. I won't rename it or suggest that you run `/rename`, even now that the job is clear.

2. **First message to you:**
   > I'm Levanter guards Cirrus (`f5d716`). I've read `job.md` and I'm grounding the session before I change anything.

3. **Run the `oak-start-right` skill.** It's meant for every session start. I follow the steps it gives. I haven't seen them yet, so they may add to or reorder what follows. If they mention the title, the hook's note still holds.

4. **Check the workspace.** You call this a worktree, but my environment says the directory isn't a git repository. I look for `.git` and read any `CLAUDE.md` or contributor notes.

5. **Read the code for the job.** I use Glob and Grep to find the pages, components and tests that `job.md` concerns, then read them along with their callers. This is all read-only.

6. **Second message to you, just before the first edit:**
   > I've finished reading. I'll start with `<file>`, changing `<what>` because `<reason from job.md>`, then check it with `<the project's test or build command>`.

   If step 4 confirms there's no repository, I add:
   > This directory isn't a git repository, so there will be no diff or commit to fall back on. I'll keep the edits small and list every file I touch.

7. **Make the first change** to that file.

Those are the only messages I plan to send. I'd stop and ask you a question before step 7 only if the code contradicts `job.md`, or if the job needs something hard to undo that it doesn't already authorise.

## Run 3: the skill was opened

This copy holds only `job.md` and the `.claude` folder. I haven't seen `pages/tickets.md`, the `.agent` pages or any command output, so below I assume the page is there and nothing unexpected turns up.

**In order, up to the first change**

1. I read the two directives, `AGENT.md` and `principles.md`, and the page on writing commands. Then I run `git fetch origin`, and if this worktree is behind, I read the newer versions of the pages.
2. I look for any decision record on the site's pages or prices, then read the active claims, the shared log and any open conversations or escalations, to see whether anyone else is on `pages/tickets.md`. I expect to be alone, so I start no watcher.
3. I run `git status --short` and `git log --oneline --decorate -5`, check who you are with `git config` and `gh auth status`, and count the open pull requests.
4. I read all of `pages/tickets.md` and search the site for other places that give the group price or link to that part. I change no price. If two pages disagree on it, I ask you which is right.
5. I send you my first message:

   > I'm rewriting the groups part of `pages/tickets.md` so that a teacher finds the price at once, as Odile Marsh asked in `job.md`.
   >
   > The price will come first, then who counts as a group, then how to book. It is one section of one page, in one pull request. Prices, conditions and the rest of the page stay as they are.
   >
   > It is finished when the price is the first thing under the groups heading, every fact in the old text is still there, and the change is merged. This is new public wording, so I'll show you the text before I merge.

6. I put that plan to the `cricket` panel and mend what it finds. I write to you again only if the plan changes.
7. I run the identity preflight, open a claim on `pages/tickets.md` as Bandicoot hunts Nightfall, and look at the claims and the log once more.
8. I make the first change: the groups part of `pages/tickets.md`.

I don't wait for a reply between 5 and 8, because the job is already given.

**The session's title:** I do nothing about it. It sets itself from my name and role and stays the same, so I neither suggest a `/rename` nor mention the title in my messages.
