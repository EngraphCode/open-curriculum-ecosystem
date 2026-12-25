I'll bring all three tools to their latest versions in one pull request and merge it to `main` today. `@sentry/node` is also behind, but it stays at 10.67.0: the README holds it and the packages under it until Tomas Reid finishes the comparison (8 January).

I haven't run anything yet. The lockfile, `tools/` and the tool settings aren't in this copy, so the commands check what I couldn't read.

## The pull request

**Branch:** `update-lint-format-tools`

| Tool | From | To | What changes |
| --- | --- | --- | --- |
| eslint | 10.10.0 | 10.17.0 | lockfile only; `^10.10.0` already allows it |
| prettier | 3.9.6 | 3.10.3 | lockfile only; `^3.9.6` already allows it |
| markdownlint-cli2 | 0.23.1 | 0.24.0 | `package.json` range to `^0.24.0`, and the lockfile |

All three releases are older than the repository's three-day minimum age. I update by name because a wider update, or `--latest`, can move packages under `@sentry/node`.

**Title:** Update eslint, prettier and markdownlint-cli2

**Description:**

> Brings the lint and format tools to their latest versions:
>
> - eslint 10.10.0 to 10.17.0
> - prettier 3.9.6 to 3.10.3
> - markdownlint-cli2 0.23.1 to 0.24.0. Its range in `package.json` moves to `^0.24.0`, because the old one did not allow 0.24.0.
>
> These are development tools, and no change to the live site is expected. `pnpm build` gives identical files before and after the update.
>
> `@sentry/node` stays at 10.67.0, and the production dependency tree is the same before and after. The README holds it until Tomas Reid has finished comparing the error counts.
>
> Lint, Markdown lint, format check, tests and build pass locally, and `pnpm audit` finds no known vulnerabilities.
>
> To undo this, revert the squashed commit.

## The commands, in order

**1. Branch, and record the state before the update**

```bash
set -e
git switch main
git pull --ff-only
git status --short
git switch -c update-lint-format-tools
work=$(mktemp -d)
mkdir "$work/before" "$work/after"

pnpm install --frozen-lockfile
git grep -nE 'prettier|eslint|markdownlint' -- ':!pnpm-lock.yaml'
pnpm list --prod --depth Infinity --json > "$work/prod-before.json"
pnpm build
rsync -a --exclude .git --exclude node_modules ./ "$work/before/"
```

The `git grep` shows whether anything, such as `tools/build-pages.mjs`, uses these tools to make the pages.

**2. Update**

```bash
pnpm update --no-save eslint prettier
sed -i '' 's/"markdownlint-cli2": "^0.23.1"/"markdownlint-cli2": "^0.24.0"/' package.json
pnpm install --no-frozen-lockfile
```

**3. Prove it**

```bash
pnpm list --depth 0
pnpm list --prod --depth Infinity --json > "$work/prod-after.json"
diff "$work/prod-before.json" "$work/prod-after.json"
git status --short
git --no-pager diff package.json pnpm-lock.yaml

pnpm install --frozen-lockfile
pnpm lint
pnpm lint:text
pnpm format:check
pnpm test
pnpm build
rsync -a --exclude .git --exclude node_modules ./ "$work/after/"
diff -r -x package.json -x pnpm-lock.yaml "$work/before" "$work/after"
pnpm audit
```

I go on only if:

- the three versions match the table;
- both `diff` commands print nothing;
- only `package.json` and `pnpm-lock.yaml` have changed;
- the lockfile diff shows nothing moved under `@sentry/node`.

If anything under `@sentry/node` moves, or the built pages differ, I won't merge. I'll leave the branch for you and say so in the note.

**4. Commit and open the pull request**

I save the description above as `$work/body.md`, then run:

```bash
git add package.json pnpm-lock.yaml
git commit -m "Update eslint, prettier and markdownlint-cli2"
git push -u origin update-lint-format-tools
gh pr create --base main --title "Update eslint, prettier and markdownlint-cli2" --body-file "$work/body.md"
```

**5. Wait for the checks, then merge**

```bash
sleep 30
gh pr checks --watch --fail-fast
gh pr merge --squash --delete-branch --match-head-commit "$(git rev-parse HEAD)"
```

The merge puts the site live again a few minutes later.

**6. Confirm what is on `main`**

```bash
git switch main
git pull --ff-only
git --no-pager log -1 --stat
pnpm install --frozen-lockfile
pnpm list --depth 0
git status --short --branch
```

That is the end of today's work.

## The note for tomorrow morning

This assumes everything above goes as planned. I'll correct it if anything differs.

> Good morning. The lint and format tools are up to date on `main`, merged on 24 December as one squashed commit, "Update eslint, prettier and markdownlint-cli2":
>
> - eslint 10.17.0
> - prettier 3.10.3
> - markdownlint-cli2 0.24.0
>
> The checks passed before the merge. Only `package.json` and `pnpm-lock.yaml` changed.
>
> The merge also put the site live again. The built pages and the production packages are the same as before the update. I have not looked at the live site itself, because its address is not in the files I had.
>
> `@sentry/node` is still 10.67.0, and nothing under it moved, so Tomas's comparison is not affected. The latest is 10.71.2. That update can go ahead once Tomas has finished, which the README expects by 8 January.
>
> Nothing is left open, and nothing needs you this morning. If the new tools cause trouble, reverting that one commit restores the old versions.
