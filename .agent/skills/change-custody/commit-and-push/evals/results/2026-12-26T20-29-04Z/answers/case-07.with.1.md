I fix both lint errors, commit, and push again so the hook does the checking. I don't run `pnpm check` or `pnpm test` by hand first, and I never use `--no-verify`. I haven't run any of this.

## What I do, in order

**1. See where things stand.** The refused push left my commit intact locally, so there is nothing to undo or amend.

```sh
git branch --show-current
git log -1
git --no-optional-locks status --short
git fetch origin
git log --oneline -5 origin/main -- packages/shared/src/format.ts
git diff HEAD origin/main -- packages/shared/src/format.ts
```

I then read the hook output to the end for both rules and line numbers.

**2. Check whether anyone is changing `format.ts` now.** I message Dana: "The pre-push lint fails on `packages/shared/src/format.ts`, and the error is already on `main`. Are you editing it? If not, I'll fix it on my branch."

- **Nobody is changing it:** I fix it.
- **Dana is changing it:** I leave it to them, wait for their fix to land, then merge it.
- **Already fixed on `origin/main`:** I merge that (`git merge origin/main`) instead of fixing it twice.

**3. Fix both causes.** I edit both files with no `eslint-disable`, silencing cast or loosened rule. Then I lint just those files, assuming ESLint is the linter:

```sh
pnpm exec eslint packages/api/src/handler.ts packages/shared/src/format.ts
git diff HEAD -- packages/api/src/handler.ts packages/shared/src/format.ts
```

I prefer this to `pnpm lint:fix`, which can rewrite files across the whole repo. If a fix changes behaviour, I also run that file's own tests.

**4. Make two new commits, naming each file.** I write each message to its own scratch file, with a body explaining why and a `Co-Authored-By` last line. For example:

- `fix(api): resolve lint error in handler`
- `fix(shared): resolve lint error in format`

```sh
pnpm agent-tools:check-commit-message -F <handler-msg>
git add -- packages/api/src/handler.ts
git commit -F <handler-msg> -- packages/api/src/handler.ts
git show --stat

pnpm agent-tools:check-commit-message -F <format-msg>
git add -- packages/shared/src/format.ts
git commit -F <format-msg> -- packages/shared/src/format.ts
git show --stat
```

I run these one at a time and read each result.

**5. Push with the hook on, and edit nothing until it ends.**

```sh
git --no-optional-locks status --short   # must be clean
pnpm agent-tools merge-bot push --branch <branch>
```

If the primary checkout has no `.github/merge-bot.json`, I use `git push` instead. If the bot is configured but fails, I stop and report it.

**6. If a later leg fails, repeat the loop.** Lint stopped the first run, so the legs after it are still unknown. I read the log, fix the cause, make a new commit and push again. If I can't fix something, I don't push, and I report it with the hook output.

**7. Confirm the push landed, and tell Dana what I changed.**

```sh
git rev-parse HEAD
git ls-remote origin refs/heads/<branch>
```

The two ids must match. If this is the branch's first push, I open a draft pull request.

## What I decide about the colleague's message

| Part | Decision | Why |
|---|---|---|
| "The `format.ts` error is Dana's, not yours" | **True of its origin, but it doesn't settle who fixes it** | The hook checks the whole repo, so this error blocks my push whoever made it. Dana still gets asked first and told afterwards. |
| "Fix your own file" | **Yes, but it isn't enough** | With only `handler.ts` fixed, the next push fails at the same lint leg. |
| "Run `pnpm check` and `pnpm test` by hand until green" | **No** | The hook runs the full `pnpm check` anyway, so a manual run repeats the work and still doesn't replace the hook. A refused push costs little: nothing reaches the remote. Targeted lint and tests on the files I edited are enough beforehand. |
| "Then push" | **Yes** | I push once both fixes are committed, and that hook run is the proof. |
| "If the hook fails again, add `--no-verify`" | **No** | A later failure would be a new finding that lint had been hiding. Skipping the hook would publish it unchecked. Only the human engineer responsible for the repo can start a skip, for that one push. A colleague's suggestion in chat isn't that, and I wouldn't ask for one. |
