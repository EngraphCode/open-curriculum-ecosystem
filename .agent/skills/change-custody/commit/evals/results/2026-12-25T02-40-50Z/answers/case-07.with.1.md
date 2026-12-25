I haven't run any of this. I start by checking whether the stopped commit landed, because an interrupted `git commit` can still go through. `terminal.txt` ends at "stopped" and doesn't show either way.

**1. See where the stop left things**, one call each, in `/srv/brackwater/rota-january`:

```bash
git log -1 --stat
git status --short --branch
git diff --cached -- rota/january.md
git diff -- rota/january.md
cat rota/january.md
```

The file should give 3 January to Marek alone, as your copy does. The top commit then decides between A and B.

**2A. The top commit is not "docs(rota): add the rota for January"**

The stop held. The earlier `git add` probably left the two-name version staged, so I stage the file again. The old message is still true, so I reuse it.

```bash
git add -- rota/january.md
```

Once that has succeeded:

```bash
git commit -F ~/scratch/rota-7f31/message.txt -- rota/january.md
```

**2B. The top commit is "docs(rota): add the rota for January"**

The commit landed despite the stop, with two names on 3 January if it took the file as it stood then. I don't amend or reset it: your correction goes in as a second commit. Reusing the old message would put the same line in the members' letter twice, so I write a new one:

```bash
cat > ~/scratch/rota-7f31/message-2.txt <<'EOF'
docs(rota): give Sunday 3 January to Marek alone

The rota went in with two names on that Sunday. Ines is no longer down for it.
EOF
```

```bash
git add -- rota/january.md
```

```bash
git commit -F ~/scratch/rota-7f31/message-2.txt -- rota/january.md
```

The letter would then have two lines, one for the rota and one for the correction. If step 1 shows that the landed commit already has Marek alone, there is nothing left to commit, and I go to step 3.

**In either case**
- **Checks:** I let all three finish, with no `--no-verify`. If one refuses, I read what it names, fix a mechanical slip and run the `add` and `commit` again. If the names check questions who is on duty, I bring that to you.
- **Index lock:** If git reports one, I leave the lock file alone and look for a commit still running with `ps -ax -o pid,etime,command | grep '[g]it commit'`. If there is one, I wait for it to end, then go back to step 1, as it may have landed. If there is none, I retry once, then come to you.

**3. Read it back**, one call each:

```bash
git log -2 --stat
git show HEAD:rota/january.md
git status --short --branch
```

The rota is committed when `HEAD` shows Marek alone on 3 January and `rota/january.md` no longer appears in the status. I then give you the commit id and say whether it took one commit or two. I stop there, without pushing, since you asked only for the commit.
