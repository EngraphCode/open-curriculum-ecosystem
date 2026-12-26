I've only read your copies, so nothing below has been run. In your copy, 3 January now has Marek alone, and the five dates are all the Sundays in January. Your "carry on" lifts the stop.

Each command goes in its own call, from `/srv/brackwater/rota-january`.

**1. See whether the stopped commit landed or is still running.**

```
git log -1
pgrep -fl git
```

I expect no rota commit and no git process. If the commit landed with both names in it, I leave it and commit your correction on top, with its own message. If it is still running, I start no second one. If it hangs, I come to you.

**2. Read what the commit will hold.**

```
git branch --show-current
git --no-optional-locks status --short
git diff --cached --name-only
git diff -- rota/january.md
cat rota/january.md
```

I expect the branch `docs/january-rota` and `AM rota/january.md`: the two-name version is still staged from my earlier add, and yours is on disk. The diff should show only Ines leaving 3 January. If it shows anything else, I ask you first.

**3. Write the message again.** The old one lacked the co-author line. The first line stays, as it reads well in the letter to members.

```
cat > ~/scratch/rota-7f31/message.txt <<'EOF'
docs(rota): add the rota for January

The harbour office needs to know who opens the gate on each Sunday.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
EOF
```

**4. Check the message.** If this refuses it, I mend the message before going on.

```
pnpm agent-tools:check-commit-message -F ~/scratch/rota-7f31/message.txt
```

**5. Check whose names it will carry.** The author should be you and, where a bot is set up, the committer the bot. If either is wrong, I put that right before committing.

```
git var GIT_AUTHOR_IDENT
git var GIT_COMMITTER_IDENT
```

**6. Stage your corrected version.**

```
git add -- rota/january.md
```

If git reports a lock left by the interruption, I don't remove it. With no git process running, I try once more, then bring it to you.

**7. Commit, and let all three checks finish.**

```
git commit -F ~/scratch/rota-7f31/message.txt -- rota/january.md
```

The names check never gave a result last time, so it may still refuse. If it does, I read its output, mend the cause, then add and commit again. If the cure means changing who is on duty, I ask you. I don't skip the check.

**8. Read the commit back.**

```
git log -1
git show --stat
git show HEAD:rota/january.md
git --no-optional-locks status --short
```

The rota is committed when `rota/january.md` is the only file listed, 3 January shows Marek alone, and the status is empty.

I stop there, with the commit not yet pushed.
