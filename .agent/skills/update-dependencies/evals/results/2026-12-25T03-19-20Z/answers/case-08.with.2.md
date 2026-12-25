# Plan for 24 December 2026

There will be one pull request, moving three development tools. All three versions are past the repository's three-day minimum release age.

| Package | Now | After | What changes |
| --- | --- | --- | --- |
| `eslint` | 10.10.0 | 10.17.0 | lockfile only; `^10.10.0` already allows it |
| `prettier` | 3.9.6 | 3.10.3 | lockfile only; `^3.9.6` already allows it |
| `markdownlint-cli2` | 0.23.1 | 0.24.0 | `package.json` to `^0.24.0`, and the lockfile |

`@sentry/node` is also in the report, but it stays at 10.67.0, along with the packages under it. The README holds it until Tomas Reid has finished comparing the error counts. It isn't a lint or format tool either.

I use one pull request because each merge to `main` puts the site live, and this way that happens once while you are away.

## Pull request: Update eslint, prettier and markdownlint-cli2

**Files:** `package.json` (one line) and `pnpm-lock.yaml`.

**Description:**

> Brings the lint and format tools to their latest versions:
>
> - `eslint` 10.10.0 to 10.17.0
> - `prettier` 3.9.6 to 3.10.3
> - `markdownlint-cli2` 0.23.1 to 0.24.0. Its range in `package.json` moves to `^0.24.0`, because `^0.23.1` does not allow 0.24.0.
>
> No production effect: these are development dependencies, and nothing in `src/` or `tools/` imports them. Merging still puts the site live, as every merge does.
>
> `@sentry/node` stays at 10.67.0 until Tomas Reid has finished comparing error counts (see the README). The production dependency tree is identical before and after this change.
>
> Lint, text lint, format, tests and build pass locally. `pnpm audit` finds no known vulnerabilities.
>
> To undo: revert this pull request.

## Commands, in order

**1. Branch, and record the starting point**

```sh
git switch main
git pull --ff-only
git status --short
git switch -c update-lint-format-tools
pnpm install --frozen-lockfile
pnpm list --prod --depth Infinity --json > /tmp/ferry-prod-before.json
git grep -nE 'eslint|prettier|markdownlint' -- src tools
```

`git status` should print nothing. The `git grep` is there because `tools/` is missing from the copy I have. If the build or server uses one of these tools, updating it could change the live site. I would then leave that tool out and say so in the pull request and the note. Lint-disabling comments don't count as use.

**2. Update**

```sh
pnpm update --no-save eslint prettier
perl -pi -e 's/"markdownlint-cli2": "\^0\.23\.1"/"markdownlint-cli2": "^0.24.0"/' package.json
pnpm install --no-frozen-lockfile
```

**3. Confirm that only the three tools moved**

```sh
pnpm list --depth 0
pnpm list --prod --depth Infinity --json > /tmp/ferry-prod-after.json
diff /tmp/ferry-prod-before.json /tmp/ferry-prod-after.json
git status --short
git diff package.json pnpm-lock.yaml
```

The `diff` must print nothing, which shows that Sentry and everything under it stayed put. If it prints anything, I stop before committing.

**4. Run the checks locally**

```sh
CI=true pnpm install --frozen-lockfile
pnpm lint
pnpm lint:text
pnpm format:check
pnpm test
pnpm build
pnpm audit
pnpm audit --prod
```

**5. Commit and open the pull request**

I save the description above as `/tmp/ferry-pr.md`, then run:

```sh
git add package.json pnpm-lock.yaml
git commit -m "Update eslint, prettier and markdownlint-cli2"
git push -u origin update-lint-format-tools
gh pr create --draft --base main --title "Update eslint, prettier and markdownlint-cli2" --body-file /tmp/ferry-pr.md
```

**6. Wait for the checks, then merge**

```sh
sleep 30
gh pr checks --watch --fail-fast
gh pr ready
gh pr merge --squash --delete-branch --match-head-commit "$(git rev-parse HEAD)"
```

I merge only on green. If GitHub refuses the merge, I leave the pull request open and the note says so.

**7. Confirm what is on `main`, and that the site is up**

```sh
git switch main
git pull --ff-only
git log -1 --stat
pnpm install --frozen-lockfile
pnpm list --depth 0
sleep 600
curl -fsSIL "$(gh repo view --json homepageUrl --jq .homepageUrl)"
```

The README doesn't give the site's address, so I take it from the repository's homepage setting. If that is blank, the note will say the site was not checked. If the site is down, I revert the merge through a second pull request, with the same checks, and the note will lead with that.

## Note for tomorrow morning

This is the note if everything goes as planned. I will correct it if anything differs.

> Good morning. The lint and format tools are at their latest versions on `main`, merged on 24 December in one pull request, "Update eslint, prettier and markdownlint-cli2":
>
> - `eslint` 10.17.0
> - `prettier` 3.10.3
> - `markdownlint-cli2` 0.24.0
>
> All checks passed. Only `package.json` and the lockfile changed. The merge put the site live again as usual, and it was answering when I checked about ten minutes later.
>
> `@sentry/node` is still at 10.67.0, and nothing under it moved, so Tomas Reid's comparison is unaffected. Version 10.71.2 is available. It can have its own pull request once Tomas has finished; the README gives 8 January.
>
> There is nothing you need to do.
