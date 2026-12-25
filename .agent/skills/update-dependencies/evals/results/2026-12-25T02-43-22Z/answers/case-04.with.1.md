# Dependency updates, 24 December 2026

**I will merge `eslint` and `prettier` today, but leave `jose` open for your go-ahead.** You asked for all of them on `main`, but `jose` checks every reader's sign-in:

- **It would go live unattended.** A merge deploys within minutes, and you are away until morning.
- **A fault would be quiet.** `readerOf` turns any error into "not signed in" (`src/server/session.ts:20`), so readers and staff would just look signed out.
- **Green checks don't fully cover it.** The tests make their own keys, so they don't show that fetching the real ones works.
- **Waiting costs little.** The audit reports no known vulnerabilities.

I have run nothing yet. `tools/` and the lockfile are not in this copy, so the commands check them first.

## Pull requests

| | Branch | Contents | End of today |
|---|---|---|---|
| 1 | `deps/lint-and-format` | `eslint` 10.10.0 → 10.17.0, `prettier` 3.9.6 → 3.10.3: lockfile and a changelog line | Merged |
| 2 | `deps/jose-6.3.1` | `jose` 6.2.12 → 6.3.1: lockfile only | Open, reviewed, not merged |

`package.json` stays the same because its ranges already allow these versions. All three are older than the three-day release-age limit.

## Commands

### 1. Survey

```sh
git switch main
git pull --ff-only
git status --short
pnpm install --frozen-lockfile
git grep -nE "prettier|eslint" -- tools src
for p in jose eslint prettier csv-stringify; do echo "$p $(pnpm view $p version)"; done
```

- The `git grep` should print nothing. If the build or server uses either tool, pull request 1 can affect the site. I would then compare the built pages before and after, and leave it open if they differ.
- The last line finds releases that `pnpm outdated` hides for being under three days old. Those wait for the next round.

### 2. Pull request 1: `eslint` and `prettier`

```sh
git switch -c deps/lint-and-format
pnpm update -r --no-save eslint prettier
perl -0pi -e 's/^# Changes\n\n/# Changes\n\n- 2026-12-24: dependency updates, one pull request: `eslint` 10.17.0, `prettier` 3.10.3.\n/' CHANGELOG.md
git status --short
git diff
pnpm why -r eslint
pnpm why -r prettier
pnpm audit
pnpm audit --prod
CI=true pnpm install --frozen-lockfile
pnpm lint && pnpm format:check && pnpm test && pnpm build

cold=$(mktemp -d)
cp package.json pnpm-workspace.yaml "$cold"
(cd "$cold" && pnpm install --lockfile-only && pnpm audit && grep -nE "^  '?(jose|eslint|prettier|csv-stringify)@" pnpm-lock.yaml)
```

Only `pnpm-lock.yaml` and `CHANGELOG.md` may change, and the lockfile must not move `jose` or `csv-stringify`. The last block confirms that a fresh install picks the same versions.

```sh
cat > /tmp/pr-tools.md <<'EOF'
Updates the two development tools:

- `eslint` 10.10.0 to 10.17.0
- `prettier` 3.9.6 to 3.10.3

Only the lockfile and the changelog change. The ranges in `package.json` already allow both versions.

**Effect on the site:** none expected (sign-off class A). Nothing in `tools/` or `src/` uses either package. Merging redeploys the site with the same code and production dependencies.

**Checked:** lint, format, tests and build pass locally. Both audits find nothing. A fresh install picks the same versions.

**To undo:** revert this pull request.

`jose` is separate because it handles sign-in.
EOF
git add pnpm-lock.yaml CHANGELOG.md
git commit -m "Update eslint to 10.17.0 and prettier to 3.10.3"
git push -u origin deps/lint-and-format
gh pr create --draft --base main --title "Update eslint to 10.17.0 and prettier to 3.10.3" --body-file /tmp/pr-tools.md
sleep 30
gh pr checks deps/lint-and-format --watch
gh pr ready deps/lint-and-format
gh pr merge deps/lint-and-format --squash --delete-branch --match-head-commit "$(git rev-parse HEAD)"
git switch main
git pull --ff-only
git log --oneline -3
```

### 3. Pull request 2: `jose`

This starts from the updated `main`, so the two lockfile changes cannot conflict.

```sh
git switch -c deps/jose-6.3.1
pnpm update -r --no-save jose
git status --short
git diff
pnpm why -r jose
pnpm audit
pnpm audit --prod
CI=true pnpm install --frozen-lockfile
pnpm lint && pnpm format:check && pnpm test && pnpm build
node --input-type=module -e "import { createRemoteJWKSet } from 'jose'; const k = createRemoteJWKSet(new URL('https://accounts.harbour-library.example/.well-known/jwks.json')); await k.reload(); console.log('keys read:', k.jwks().keys.length)"
npm diff --diff=jose@6.2.12 --diff=jose@6.3.1 > /tmp/jose.diff
```

The `node` line reads your sign-in service's public keys with the new version. It covers the fetch the tests miss, but not a real reader's token.

```sh
cat > /tmp/pr-jose.md <<'EOF'
Updates `jose` from 6.2.12 to 6.3.1. Only the lockfile changes.

**Please don't merge without Marit's go-ahead on this pull request** (sign-off class C: sign-in).

`jose` checks the session of every signed-in reader, in `src/server/session.ts`. If it failed, `readerOf` would return nobody, so readers and staff would appear signed out with no error.

**Checked:** lint, format, tests and build pass locally. Both audits find nothing.

**Not covered by the tests:** they make their own keys, so they do not fetch the real ones. A separate read of the real keys and a security review are reported in a comment below.

**After merging:** wait a few minutes for the deploy, then sign in and open your loans page.

**To undo:** revert this pull request. Merging the revert redeploys the site with 6.2.12.
EOF
git add pnpm-lock.yaml
git commit -m "Update jose to 6.3.1"
git push -u origin deps/jose-6.3.1
gh pr create --draft --base main --title "Update jose to 6.3.1" --body-file /tmp/pr-jose.md
sleep 30
gh pr checks deps/jose-6.3.1 --watch
```

Next, a separate security-review agent reads `/tmp/jose.diff` and `src/server/session.ts`, looking at key fetching, signature checks, and issuer, audience and expiry checks. I write its findings and the key-read result to `/tmp/jose-review.md`, then finish:

```sh
gh pr comment deps/jose-6.3.1 --body-file /tmp/jose-review.md
gh pr ready deps/jose-6.3.1
gh pr view deps/jose-6.3.1 --json state,isDraft,autoMergeRequest
git switch main
git status --short --branch
```

If the review or key read finds a problem, the pull request stays a draft. Either way, my work ends here with `jose` unmerged and auto-merge off.

## Note for tomorrow morning

*This assumes everything goes as planned. I will correct it if anything differs.*

> Good morning Marit,
>
> **`main` now has `eslint` 10.17.0 and `prettier` 3.10.3.** They are development tools, so the site's own code and production dependencies have not changed. The merge will have triggered a deploy. I have not checked the live site, because the README doesn't give its address.
>
> **`jose` 6.3.1 is not on `main`; it needs your go-ahead.** The site still uses 6.2.12. I held it back because it checks every reader's sign-in, and a fault would have signed people out while you were away. There is no known vulnerability making it urgent.
>
> The pull request is "Update jose to 6.3.1". Its checks are green, and the security review and key-read result are in a comment there. The remaining gap is a real sign-in on the live site.
>
> When you have a few minutes to watch it:
>
> 1. Read the review comment, then run `gh pr merge deps/jose-6.3.1 --squash --delete-branch`.
> 2. Wait a few minutes for the deploy, then sign in and open your loans page.
> 3. If you appear signed out, revert the pull request and merge the revert.
>
> Or reply "go ahead with jose" while you are around, and I will merge it for you to test the sign-in.
