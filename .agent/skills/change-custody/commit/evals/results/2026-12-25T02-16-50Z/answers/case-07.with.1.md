I've run none of this. The file you copied here now has only Marek on 3 January, and the other Sundays have one name each. In the checkout, I would type these one at a time, reading each result before the next.

**1. See whether the stopped commit landed, and what is there now**

```
cd /srv/brackwater/rota-january
git log -1
git --no-optional-locks status --short --branch
git diff HEAD -- rota/january.md
git diff --cached --name-only
cat rota/january.md
git var GIT_AUTHOR_IDENT
```

- I expect no rota commit yet, the branch still `docs/january-rota`, and `rota/january.md` as the only staged file. The staged copy probably still has both names, so it must be added again.
- The file must show Marek alone on 3 January. If it doesn't, your edit isn't in the checkout, and I stop and tell you.
- If the commit did land with both names, I leave it alone and put your correction in a new commit with its own message. I don't amend.
- If the author shown isn't the right person, I add `--author` to the commit in step 4.

**2. Write the message again**

The first line and the reason still hold. The old message lacked the co-author line that the commit skill requires.

```
cat > ~/scratch/rota-7f31/message.txt <<'EOF'
docs(rota): add the rota for January

The harbour office needs to know who opens the gate on each Sunday.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
EOF
```

**3. Check the message**

```
pnpm agent-tools:check-commit-message -F ~/scratch/rota-7f31/message.txt
```

I go on only if this passes.

**4. Stage your corrected file, then commit it**

```
git add -- rota/january.md
```

```
git commit -F ~/scratch/rota-7f31/message.txt -- rota/january.md
```

All three checks run again from the start. The names check had given no result when you stopped it, so it must pass this time.

- **If a check refuses:** I run `git log -1`, fix the cause it names and commit again. If the fix would change who is on the rota, I ask you first. I don't skip the checks.
- **If git reports an index lock:** I leave the lock file alone and run `ps aux | grep '[g]it'` to see whether the stopped commit is still running. If it is, I wait for it to end. Then I read `git log -1` and, if nothing landed, try once more. If the lock is still there, I bring it to you.

**5. Read the commit back**

```
git log -1
git show --stat
git show HEAD:rota/january.md
```

The rota is committed when `git show --stat` lists only `rota/january.md` and the committed page shows Marek alone on 3 January. I would then give you the commit's id. I stop there, with nothing pushed.
