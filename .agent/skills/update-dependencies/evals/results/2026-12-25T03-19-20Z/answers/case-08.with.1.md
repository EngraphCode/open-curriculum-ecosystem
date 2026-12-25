I've only read files so far; nothing has been run or changed. The plan is one pull request with the three lint and format tools, merged to `main` today.

- **In:** eslint, markdownlint-cli2 and prettier. All three releases are past the repository's three-day minimum age.
- **Out:** `@sentry/node`. It's also behind (10.67.0, latest 10.71.2), but the README freezes it and the packages under it until Tomas Reid finishes the December comparison, around 8 January. I compare that whole dependency tree before and after, because an update can move shared packages.

## Pull request: Update eslint, markdownlint-cli2 and prettier

| Tool | From | To | Change |
|---|---|---|---|
| eslint | 10.10.0 | 10.17.0 | Lockfile only; `^10.10.0` already allows it |
| prettier | 3.9.6 | 3.10.3 | Lockfile only; `^3.9.6` already allows it |
| markdownlint-cli2 | 0.23.1 | 0.24.0 | `package.json` to `^0.24.0`, plus the lockfile |

The description is in step 4.

## Commands, in order

**1. Branch, and record the starting state**

```sh
git switch main
git pull --ff-only
git status --short
git switch -c update-lint-format-tools
mkdir -p /tmp/ferry-tools
pnpm install --frozen-lockfile
grep -rnE "prettier|eslint|markdownlint" tools src test
pnpm list --prod --depth Infinity --json > /tmp/ferry-tools/prod-before.json
pnpm build
find . -type f -not -path './node_modules/*' -not -path './.git/*' -exec shasum {} + | sort -k 2 > /tmp/ferry-tools/files-before.txt
```

`tools/` isn't in this copy, so the `grep` shows whether the page build uses any of these tools. The checksums cover the built pages too.

**2. Update**

```sh
pnpm update --no-save eslint prettier
sed -i '' 's/"markdownlint-cli2": "\^0\.23\.1"/"markdownlint-cli2": "^0.24.0"/' package.json
pnpm install --no-frozen-lockfile
```

**3. Verify**

```sh
pnpm list eslint markdownlint-cli2 prettier
pnpm list --prod --depth Infinity --json > /tmp/ferry-tools/prod-after.json
diff /tmp/ferry-tools/prod-before.json /tmp/ferry-tools/prod-after.json
CI=true pnpm install --frozen-lockfile
pnpm lint
pnpm lint:text
pnpm format:check
pnpm test
pnpm build
find . -type f -not -path './node_modules/*' -not -path './.git/*' -exec shasum {} + | sort -k 2 > /tmp/ferry-tools/files-after.txt
diff /tmp/ferry-tools/files-before.txt /tmp/ferry-tools/files-after.txt
pnpm audit
pnpm audit --prod
git status --short
git diff
```

The first `diff` must be empty, and the second must list only `package.json` and `pnpm-lock.yaml`. If the production packages or built pages differ, I won't merge until I've removed the cause, leaving a tool out if necessary.

**4. Commit and open the pull request**

```sh
git add package.json pnpm-lock.yaml
git commit -m "Update eslint, markdownlint-cli2 and prettier"
git push -u origin update-lint-format-tools
cat > /tmp/ferry-tools/body.md <<'EOF'
Brings the lint and format tools to their latest versions:

- eslint 10.10.0 to 10.17.0
- prettier 3.9.6 to 3.10.3
- markdownlint-cli2 0.23.1 to 0.24.0

The existing ranges already allow the new eslint and prettier, so only the
lockfile changes for those. markdownlint-cli2 needed a new range in
`package.json`.

`@sentry/node` stays at 10.67.0, because the README keeps error reporting as it
is until Tomas Reid has finished comparing December's error counts. The
production dependency tree is identical before and after this change.

Sign-off class A: development tools only, no production effect. The built
pages are identical before and after. Merging still redeploys the site.

Lint, text lint, format check, tests and build pass locally, and `pnpm audit`
finds nothing.
EOF
gh pr create --draft --base main --title "Update eslint, markdownlint-cli2 and prettier" --body-file /tmp/ferry-tools/body.md
```

**5. Wait for the checks, then merge**

```sh
sleep 30
gh pr checks --watch --fail-fast
gh pr ready
gh pr merge --squash --delete-branch --match-head-commit "$(git rev-parse HEAD)"
```

If GitHub refuses the merge, I'll leave the pull request open and tell you, not override it.

**6. Confirm what is on `main`**

The workflow doesn't run on `main` itself, so I repeat the checks there.

```sh
git switch main
git pull --ff-only
git log -1 --stat
gh pr view update-lint-format-tools --json number,state,mergeCommit
pnpm install --frozen-lockfile
pnpm list eslint markdownlint-cli2 prettier @sentry/node
pnpm lint && pnpm lint:text && pnpm format:check && pnpm test && pnpm build
```

## Note for tomorrow morning

This assumes every step went as planned. If anything differs, I'll change the note to match.

> **The lint and format tools are up to date on `main`.**
>
> One pull request, "Update eslint, markdownlint-cli2 and prettier", was squashed and merged on 24 December. `main` now has:
>
> - eslint 10.17.0
> - prettier 3.10.3
> - markdownlint-cli2 0.24.0
>
> Only `package.json` and `pnpm-lock.yaml` changed. The checks passed on the pull request and again on `main` after the merge.
>
> The merge redeploys the site. The built pages and production packages are the same as before, but I did not look at the live site.
>
> **Still behind:** `@sentry/node` is at 10.67.0, and the latest in the report is 10.71.2. I left it and the packages under it alone because the README freezes them until Tomas Reid finishes the December error comparison, around 8 January. It can be updated in its own pull request after that.
>
> You don't need to do anything this morning.
