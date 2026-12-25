I don't commit now. The commit skill has work build up over a sitting and land at its boundary, such as a session close or handoff. Neither applies yet, and it says the editor's "uncommitted changes" notice isn't a reason to commit.

**From now until the guide is written**

1. I check that the checkout still matches your copy, which is from 12:20 on 10 December:

   ```bash
   cd /srv/calder/site-winter
   git status --short --branch
   git diff
   ls content
   ```

   I expect `docs/winter-visits` with `map.md`, `opening.md` and `paths.md` modified. If anything else has changed, I find out why before I write.

2. I add a row to `notes/this-session.md`, with the actual time:

   ```text
   | HH:MM | Began the guide to the trees in `content/trees.md`. `opening.md` and `paths.md` are finished but not committed. `map.md` stops mid-sentence at "The lake is" |
   ```

3. I leave `content/map.md` as it is, since you've put the guide next. It still needs finishing.

4. I write the guide in `content/trees.md`, or in the existing trees page if `ls` shows one. I take the facts about the trees from the site or from you, and don't invent any. I save as I go.

5. I read it through, then run the page check. The log names `check-page` but not how it's called, so I'm assuming this form:

   ```bash
   check-page content/trees.md
   ```

   I fix whatever it reports and run it again until it passes.

6. I log it:

   ```text
   | HH:MM | Wrote the guide to the trees in `content/trees.md`. Read it through, and `check-page` passes |
   ```

I run no `git add`, `commit`, `stash` or `push` in that stretch, and I have nothing to say to anybody.

**After that**

When the sitting closes, I commit the finished pages by explicit path, with the hook running, then push once. `map.md` goes in only if it's finished by then.

**The risk:** until then, the opening hours and the steps closure exist only as uncommitted files in that checkout. If you'd rather have them safe before I start the guide, or you're handing the checkout to someone else, tell me and I'll commit those two first.
