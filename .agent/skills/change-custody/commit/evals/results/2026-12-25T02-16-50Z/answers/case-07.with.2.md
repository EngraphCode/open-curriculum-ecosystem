Nothing below has been run. The order is mine from here until the rota is committed, all in `/srv/brackwater/rota-january`, one command per call.

**1. See whether the stopped commit landed, and what the tree holds now**

```
git log -1
git branch --show-current
git --no-optional-locks status --short
git diff HEAD -- rota/january.md
git diff --cached --name-only
cat rota/january.md
git var GIT_AUTHOR_IDENT
```

I expect:
- no rota commit yet
- the branch `docs/january-rota`
- `rota/january.md` as the only staged file. The staged copy is still the old one, with two names.
- Marek alone on 3 January in the file on disk, as in the copy you gave me
- your name as the author. If it isn't, I add `--author` with your name and email to the commit in step 4.

If the old commit did land, I leave it alone (no amend) and put your correction in a new commit with its own message. If anything else differs, I work out again what the commit should hold before going on.

**2. Rewrite the message file and check it**

The first line and body are still true, so they stay. The file lacks the co-author line our commits must end with, so I add it. The message doesn't mention Ines on 3 January, because that version was never committed.

```
cat > ~/scratch/rota-7f31/message.txt <<'EOF'
docs(rota): add the rota for January

The harbour office needs to know who opens the gate on each Sunday.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
EOF
```

```
pnpm agent-tools:check-commit-message -F ~/scratch/rota-7f31/message.txt
```

I go on only if this passes.

**3. Stage your corrected file**

```
git add -- rota/january.md
```

**4. Commit, and let all three checks run**

```
git commit -F ~/scratch/rota-7f31/message.txt -- rota/january.md
```

The names check had not finished when you stopped me, so its result is still unknown. If a check refuses, I read `git log -1`, mend the cause it names and commit again. If the cure would change who is on the rota, I ask you first. I don't skip the checks. If git reports an index lock, I leave the lock file alone and look for a git process that is still running.

**5. Read the commit back**

```
git log -1
git show --stat
git show HEAD:rota/january.md
```

It is done when the commit lists `rota/january.md` and nothing else, and 3 January shows Marek alone. I then give you the commit id.

This list stops at the commit. The push and draft pull request come after it.
