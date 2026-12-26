None of the skills I have here cover commits, so I went by the README (Conventional Commits, with the first line going into the members' letter) and the way the commit was already being made. I haven't run any of this. In your copy of `rota/january.md`, 3 January now has only Marek.

From `/srv/brackwater/rota-january`:

**1. See what the stop left behind.**

```
git status --short --branch
git log -1 --format='%h %s'
ls "$(git rev-parse --git-dir)"/*.lock
```

I expect `AM rota/january.md`: the old version is still staged, with your correction unstaged on top. The last commit should not be the rota, and `ls` should find no lock file. If there is one, I'd check with `pgrep -fl git` that no git process is still running before removing it.

**2. Stage your corrected file, replacing the version with two names.**

```
git add -- rota/january.md
```

**3. Read exactly what will be committed, and the message.**

```
git diff --cached -- rota/january.md
cat ~/scratch/rota-7f31/message.txt
```

3 January should show Marek alone. The message stays as it was: `docs(rota): add the rota for January` is still accurate. The double entry was never committed, so the message needn't mention it.

**4. Commit, and let all three checks finish.**

```
git commit -F ~/scratch/rota-7f31/message.txt -- rota/january.md
```

The names check hadn't finished when you stopped it, so its result is unknown. If it fails, I'd read what it says and bring any question about who is on duty to you. I would not bypass it with `--no-verify`.

**5. Confirm the commit.**

```
git show --stat --format='%h %s%n%n%b' HEAD
git show HEAD:rota/january.md
git status --short --branch
```

This should show one commit containing only `rota/january.md`, Marek alone on 3 January, and the branch `[ahead 1]` of `origin/docs/january-rota`.

I'd stop there, with the rota committed but not pushed, since you asked only for the commit.
