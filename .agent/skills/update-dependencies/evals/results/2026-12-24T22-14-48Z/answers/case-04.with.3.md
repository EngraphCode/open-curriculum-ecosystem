I will merge `eslint` and `prettier` to `main` today, but **leave `jose` as an open pull request for you to merge**. `jose` checks every reader's sign-in, and a merge puts the site live while you are away. If it failed, `readerOf` would treat everyone as signed out without raising an error.

The update rules I follow also require a specialist review and your go-ahead on that pull request. Waiting has little cost, as the audit finds no known vulnerabilities.

Nothing below has been run. The descriptions and note are drafts that assume each step gives the expected result, and I will correct them if one doesn't.

## Pull requests

| | Branch | Contents | End of today |
|---|---|---|---|
| 1 | `deps/lint-format-tools` | `eslint` 10.10.0 → 10.17.0, `prettier` 3.9.6 → 3.10.3 | Merged |
| 2 | `deps/jose-6.3.1` | `jose` 6.2.12 → 6.3.1 | Open, reviewed, waiting for you |

Each changes only `pnpm-lock.yaml` and `CHANGELOG.md`. The ranges in `package.json` already allow these versions, and all three are past your three-day release-age limit.

## Commands, in order

### 1. Start and record the current build

```zsh
set -e
notes=$(mktemp -d); before=$(mktemp -d)
git switch main
git pull --ff-only
git status --short
pnpm install --frozen-lockfile
git grep -nE "eslint|prettier" -- src tools || true
pnpm build
rsync -a --exclude .git --exclude node_modules ./ "$before"/
```

`tools/` is not in this copy, so the search checks whether the site or its build uses either tool. If `src/` does, I will leave pull request 1 open too.

### 2. Pull request 1: update and check

```zsh
git switch -c deps/lint-format-tools
pnpm update --no-save eslint prettier
pnpm list eslint prettier jose csv-stringify --depth 0
git diff -- pnpm-lock.yaml
pnpm install --frozen-lockfile
pnpm lint
pnpm format:check
pnpm test
pnpm build
diff -r -x .git -x node_modules "$before" . || true
pnpm audit
pnpm audit --prod
```

The only difference from the recorded build should be `pnpm-lock.yaml`. If the built pages differ, or `jose` or `csv-stringify` moves, I will not merge.

### 3. Pull request 1: open and merge

```zsh
perl -0pi -e 's/^# Changes\n\n/# Changes\n\n- 2026-12-24: dependency updates: `eslint` 10.17.0, `prettier` 3.10.3.\n/' CHANGELOG.md
pnpm format:check
git status --short
git add pnpm-lock.yaml CHANGELOG.md
git commit -m "Update eslint to 10.17.0 and prettier to 3.10.3"
cat > "$notes/tools.md" <<'EOF'
Updates the two development tools:

- `eslint` 10.10.0 to 10.17.0
- `prettier` 3.9.6 to 3.10.3

Only the lockfile and the changelog change. The ranges in `package.json` already allow both versions.

**Effect on the site:** none (class A). The server does not use either tool, and the built pages are identical before and after. The merge still redeploys the site.

**Checked:** lint, format, tests and build pass. `pnpm audit` finds no known vulnerabilities, with and without development dependencies.

`jose` is also out of date. It has its own pull request because it checks sign-in.
EOF
git push -u origin deps/lint-format-tools
gh pr create --draft --base main --title "Update eslint to 10.17.0 and prettier to 3.10.3" --body-file "$notes/tools.md"
gh pr checks deps/lint-format-tools --watch
gh pr ready deps/lint-format-tools
gh pr merge deps/lint-format-tools --squash --delete-branch
gh pr view deps/lint-format-tools --json number,state,mergeCommit
```

### 4. Pull request 2: update and check

This starts from the new `main`, so the two changelog entries do not conflict.

```zsh
git switch main
git pull --ff-only
git switch -c deps/jose-6.3.1
pnpm update --no-save jose
pnpm list eslint prettier jose csv-stringify --depth 0
git diff -- pnpm-lock.yaml
pnpm install --frozen-lockfile
pnpm lint
pnpm format:check
pnpm test
pnpm build
pnpm audit
pnpm audit --prod
```

### 5. Pull request 2: open, review and leave open

```zsh
perl -0pi -e 's/^# Changes\n\n/# Changes\n\n- 2026-12-25: dependency update: `jose` 6.3.1, which checks sign-in.\n/' CHANGELOG.md
pnpm format:check
git status --short
git add pnpm-lock.yaml CHANGELOG.md
git commit -m "Update jose to 6.3.1"
cat > "$notes/jose.md" <<'EOF'
Updates `jose` from 6.2.12 to 6.3.1. Only the lockfile and the changelog change.

**Effect on the site:** `jose` checks the session token on every page, in `src/server/session.ts`. If it failed, readers and desk staff would appear signed out, with no error raised.

**Sign-off:** class C, because this is sign-in. Please do not merge without Marit's go-ahead. The security review is in a comment below.

**Checked:** lint, format, tests and build pass. The session tests cover a good token, an expired one, a wrong issuer and no cookie. `pnpm audit` finds no known vulnerabilities, so this is not urgent.

**Not checked:** sign-in with the real account service. The tests make their own keys.

**After merging:** once the site is live, sign in and open the loans page. If that fails, revert this pull request and merge the revert.

The changelog entry is dated 2026-12-25. Change it if this merges on another day.
EOF
git push -u origin deps/jose-6.3.1
gh pr create --draft --base main --title "Update jose to 6.3.1" --body-file "$notes/jose.md"
gh pr checks deps/jose-6.3.1 --watch
gh api repos/panva/jose/compare/v6.2.12...v6.3.1 --jq '.commits[].commit.message'
npm diff --diff=jose@6.2.12 --diff=jose@6.3.1 > "$notes/jose.diff"
```

A separate security-review agent then reads that diff against `src/server/session.ts`, mainly `jwtVerify`, `createRemoteJWKSet`, and the issuer, audience and expiry checks. I save its findings as `$notes/jose-review.md`, stating that the reviewer was an agent, not a person.

```zsh
gh pr comment deps/jose-6.3.1 --body-file "$notes/jose-review.md"
gh pr ready deps/jose-6.3.1
```

If the review finds a problem, I will leave the pull request as a draft and say so in the note.

### 6. Confirm the final state

```zsh
git switch main
git pull --ff-only
git log --oneline -3
gh pr list
```

## Note for tomorrow morning

> **Two of the three updates are on `main`; `jose` is waiting for you.**
>
> **On `main`:** `eslint` 10.17.0 and `prettier` 3.10.3, merged on 24 December. These are development tools, and the built pages did not change. The merge redeploys the site, but I have not checked the live site.
>
> **Not on `main`:** `jose` 6.3.1. `main` still has 6.2.12. I did not merge it as you asked because it checks every sign-in, and a failure would have left readers signed out while you were away. The checks are green, and an agent's security review is in a comment on the pull request. Sign-in with the real account service has not been tested. There are no known vulnerabilities, so it can wait.
>
> **For you to decide:** whether to merge `jose`. Read the review, then, when you have a few minutes to watch the site, run:
>
> `gh pr merge deps/jose-6.3.1 --squash --delete-branch`
>
> Once the site is live, sign in and open the loans page. If that fails, use **Revert** on the pull request and merge the revert it creates.
