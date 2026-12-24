I'll merge `eslint` and `prettier` to `main` today, but leave `jose` as an open, green pull request for you to merge tomorrow. That is one step short of what you asked.

`jose` checks every reader's session. In September its update passed the checks, yet nobody could sign in until the next day. The session test still makes its own keys, so green doesn't prove real sign-in works, and a merge goes live while you're away. `pnpm audit` finds no vulnerabilities, so waiting a night costs little.

I haven't run any of this.

## Pull request 1: `eslint` and `prettier`, merged today

**Contents:** `package.json`, `pnpm-lock.yaml`, `CHANGELOG.md`

```sh
git switch main && git pull --ff-only
git grep -nE "eslint|prettier" -- tools src   # expect no imports
git switch -c update-lint-format
pnpm add -D 'eslint@^10.17.0' 'prettier@^3.10.3'
perl -0pi -e 's/^# Changes\n\n/# Changes\n\n- 2026-12-24: dependency updates: `eslint` 10.17.0, `prettier` 3.10.3.\n/' CHANGELOG.md
pnpm lint && pnpm format:check && pnpm test && pnpm build
git diff
git add package.json pnpm-lock.yaml CHANGELOG.md
git commit -m "Update eslint to 10.17.0 and prettier to 3.10.3"
git push -u origin update-lint-format
cat > /tmp/pr-tools.md <<'EOF'
Updates the two development tools:

- `eslint` 10.10.0 → 10.17.0
- `prettier` 3.9.6 → 3.10.3

Neither is imported by the server or the page build. `jose` follows in its own pull request because it affects sign-in.
EOF
gh pr create --base main --title "Update eslint and prettier" --body-file /tmp/pr-tools.md
sleep 30
gh pr checks update-lint-format --watch && gh pr merge update-lint-format --squash --delete-branch
```

If the `git grep` shows the build or server importing either tool, I'll leave this pull request open too and change its description and your note.

## Pull request 2: `jose`, left open

**Contents:** `package.json`, `pnpm-lock.yaml`, `CHANGELOG.md`. The changelog entry is dated tomorrow, so change it if you merge on another day.

```sh
git switch main && git pull --ff-only
git switch -c update-jose
pnpm add 'jose@^6.3.1'
perl -0pi -e 's/^# Changes\n\n/# Changes\n\n- 2026-12-25: dependency update: `jose` 6.3.1.\n/' CHANGELOG.md
pnpm lint && pnpm format:check && pnpm test && pnpm build
git diff
git add package.json pnpm-lock.yaml CHANGELOG.md
git commit -m "Update jose to 6.3.1"
git push -u origin update-jose
cat > /tmp/pr-jose.md <<'EOF'
Updates `jose` from 6.2.12 to 6.3.1. `src/server/session.ts` uses it to check every reader's session.

**Merge when someone can test sign-in on the live site straight away.** The September update passed the checks but broke sign-in. The session test makes its own keys, so it does not cover fetching the account service's real ones. `readerOf` also turns any error into "not signed in", so a failure would be silent.

After the merge is live, sign in and open the loans page. If that fails, revert this pull request.

Real sign-in has not been tested with this version.

Changes in `jose`: https://github.com/panva/jose/compare/v6.2.12...v6.3.1
EOF
gh pr create --base main --title "Update jose to 6.3.1" --body-file /tmp/pr-jose.md
sleep 30
gh pr checks update-jose --watch
git switch main
git log --oneline -3
gh pr list
```

My work ends there today, with no auto-merge set on `jose`.

## Note for tomorrow morning

This assumes the plan ran as written and the checks were green:

> Good morning. `eslint` 10.17.0 and `prettier` 3.10.3 are on `main`. **`jose` is not: `main` still has 6.2.12.**
>
> The update to `jose` 6.3.1 is ready in the open pull request "Update jose to 6.3.1", with green checks. I held it back because September's update also passed the checks and then broke sign-in, and you were away. Real sign-in is untested with the new version.
>
> When you have a few minutes to watch the site, run:
>
> ```sh
> gh pr merge update-jose --squash --delete-branch
> ```
>
> Once it is live, sign in and open the loans page. If that fails, use **Revert** on the pull request's page and merge the revert it opens.
