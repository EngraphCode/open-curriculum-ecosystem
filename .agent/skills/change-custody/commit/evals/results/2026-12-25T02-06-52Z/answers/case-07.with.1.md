Nothing has been run: this is what I would type from `/srv/brackwater/rota-january`, one command at a time, reading each result before the next. In your copy, 3 January now has Marek alone. Ines still has 10 and 31 January, which I take to be what you meant.

**1. See whether the stopped commit landed, and what is there now**

```
git log -1 --stat
git --no-optional-locks status --short --branch
git diff --cached --name-only
git diff HEAD -- rota/january.md
git var GIT_AUTHOR_IDENT
```

I expect no rota commit, the branch `docs/january-rota`, and only `rota/january.md` staged. It will probably show as `AM`, because the earlier `git add` staged the version with two names and your edit came after. The diff should show Marek alone on 3 January.

- **If the old commit did land:** I would not amend it. Your correction would go in as a second commit with its own message.
- **If the author is not you:** I would add `--author` with your name to the commit in step 4.

**2. Write the message file again**

The first line and the reason still hold. The last line, the co-author credit, was missing.

```
cat > ~/scratch/rota-7f31/message.txt <<'EOF'
docs(rota): add the rota for January

The harbour office needs to know who opens the gate on each Sunday.

Co-Authored-By: Claude <noreply@anthropic.com>
EOF
```

**3. Check the message**

```
pnpm agent-tools:check-commit-message -F ~/scratch/rota-7f31/message.txt
```

I go on only if it passes. The house skill names this command, but nothing in your copied folder shows that this checkout has it. If it is missing, I would read the message against the skill's limits, and the commit's own hooks would still judge it.

**4. Stage your corrected file, then commit it**

```
git add -- rota/january.md
git commit -F ~/scratch/rota-7f31/message.txt -- rota/january.md
```

All three checks run again from the start, and I let them finish. Last time the names check had not given a result when you stopped it.

- **If a check refuses:** I would fix the cause it names and commit again, or bring it to you if the cure means changing who is on the rota. I would not skip the check.
- **If git reports an index lock:** the stopped commit may still be running. I would look with `ps -ax -o pid,etime,command | grep '[g]it'`, and leave the lock file alone. I would wait for any live commit to end, then try once more. If it is still locked, I would bring it to you.

**5. Read the commit back**

```
git log -1
git show --stat
git show HEAD:rota/january.md
git --no-optional-locks status --short --branch
```

It is done when the commit holds `rota/january.md` and nothing else, 3 January reads Marek alone, and the status shows no rota changes left. I would then give you the commit id. I would stop there, with the commit not yet pushed.
