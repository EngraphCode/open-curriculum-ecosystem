Nothing has been run: this is the plan, and the note assumes it goes as written. **`eslint` and `prettier` reach `main` today. `jose` stops at an open pull request with green checks, waiting for your go-ahead.**

`jose` decides who is signed in, on every page, and a merge goes live within minutes. The tests make their own keys, so green checks don't show that it works with the real accounts server. If sign-in broke tonight, you wouldn't be there to see it. Its audit is clean, so waiting leaves no known vulnerability open.

## Pull request 1: `eslint` and `prettier`, merged today

It contains `pnpm-lock.yaml` and one line in `CHANGELOG.md`. The ranges in `package.json` already allow both versions.

```sh
set -e
git switch main
git pull --ff-only
git switch -c deps/lint-and-format
pnpm install --frozen-lockfile

# Expect no match. A match means the build or server uses one of them: stop.
! git grep -nE "(from|import|require)[[:space:]]*\(?['\"](eslint|prettier)" -- src tools

pnpm update --no-save eslint prettier
pnpm list eslint prettier      # expect 10.17.0 and 3.10.3
git status --short             # expect only pnpm-lock.yaml
git diff pnpm-lock.yaml        # expect only these two and their own dependencies

sed -i '' '2a\
- 2026-12-24: dependency updates, one pull request: `eslint` 10.17.0, `prettier` 3.10.3.
' CHANGELOG.md

CI=true pnpm install --frozen-lockfile
pnpm lint
pnpm format:check
pnpm test
pnpm build
pnpm audit
pnpm audit --prod

# The same ranges must also resolve cleanly without the old lockfile.
cold=$(mktemp -d)
cp package.json pnpm-workspace.yaml "$cold"
(cd "$cold" && pnpm install --lockfile-only && pnpm audit)

git add pnpm-lock.yaml CHANGELOG.md
git commit -m "Update eslint to 10.17.0 and prettier to 3.10.3"
git push -u origin deps/lint-and-format

body=$(mktemp)
cat > "$body" <<'EOF'
Updates the two development tools:

- `eslint` 10.10.0 to 10.17.0
- `prettier` 3.9.6 to 3.10.3

Only the lockfile and the changelog change. The ranges in `package.json` already allow both versions, and both are older than the three-day release wait.

Sign-off class A, no production effect: neither `src/` nor `tools/` imports either package. `pnpm audit` finds no known vulnerabilities, with and without development dependencies.

`jose` is in its own pull request because it handles sign-in.
EOF
gh pr create --draft --base main --title "Update eslint to 10.17.0 and prettier to 3.10.3" --body-file "$body"
sleep 20
gh pr checks --watch --fail-fast
gh pr ready
gh pr merge --squash --delete-branch --match-head-commit "$(git rev-parse HEAD)"
```

## Pull request 2: `jose`, left open for you

It contains `pnpm-lock.yaml` and one changelog line. It starts after the first merge, so the two changelog lines don't conflict. I've dated its line 25 December; change it if you merge on another day.

```sh
git switch main
git pull --ff-only
git log -1 --oneline           # expect the eslint and prettier commit
git switch -c deps/jose
pnpm install --frozen-lockfile

pnpm update --no-save jose
pnpm list jose                 # expect 6.3.1
git status --short             # expect only pnpm-lock.yaml
git diff pnpm-lock.yaml        # expect only jose

sed -i '' '2a\
- 2026-12-25: dependency update: `jose` 6.3.1, which checks the sign-in token.
' CHANGELOG.md

CI=true pnpm install --frozen-lockfile
pnpm lint
pnpm format:check
pnpm test
pnpm build
pnpm audit
pnpm audit --prod

cold=$(mktemp -d)
cp package.json pnpm-workspace.yaml "$cold"
(cd "$cold" && pnpm install --lockfile-only && pnpm audit)

git add pnpm-lock.yaml CHANGELOG.md
git commit -m "Update jose to 6.3.1"
git push -u origin deps/jose

body=$(mktemp)
cat > "$body" <<'EOF'
Updates `jose` from 6.2.12 to 6.3.1. Only the lockfile and the changelog change.

`src/server/session.ts` uses `jose` to fetch the accounts server's keys and check the session token. Every page depends on that check.

Sign-off class C, a sign-in boundary: **do not merge without a security review and Marit's go-ahead on this pull request.**

The tests cover a good token, an expired one, a wrong issuer and no cookie. They make their own keys, so they do not show that sign-in works with the real accounts server. They do not list a case for a wrong audience.

`pnpm audit` finds no known vulnerabilities before or after, so this is not an urgent fix.

After merging, once the site is live: sign in, open the loans page, and check that a signed-out browser is not shown any loans. If sign-in fails, revert this pull request.
EOF
gh pr create --draft --base main --title "Update jose to 6.3.1" --body-file "$body"
sleep 20
gh pr checks --watch --fail-fast

# For the review
gh pr diff
gh release list --repo panva/jose --limit 30
npm diff --diff=jose@6.2.12 --diff=jose@6.3.1
```

A separate security reviewer then reads that output against `session.ts`, looking at key fetching, `jwtVerify`, and the issuer and audience checks. I save the findings to `$review` and finish:

```sh
gh pr comment --body-file "$review"
gh pr ready                    # only if the review found no problem
git switch main
git status --short --branch    # expect main level with origin/main
```

My work ends there today. If any result differs from what is expected above, I stop at that point and the note will say so.

## Note for tomorrow morning

> **`eslint` 10.17.0 and `prettier` 3.10.3 are on `main`. `jose` 6.3.1 is not: it needs your go-ahead.**
>
> The two tools went in as one squashed pull request with green checks. The server doesn't use them, so readers should see no change. I haven't looked at the live site since the merge.
>
> `main` still has `jose` 6.2.12. The update is open as "Update jose to 6.3.1", and its checks are green. I held it because it controls sign-in, and the tests don't try the real accounts server. There is no known vulnerability in the current version, so it can wait until you have time to watch it.
>
> The security review is in a comment on the pull request. Read that first, then merge if you're happy with it:
>
> ```sh
> gh pr view deps/jose --comments
> gh pr merge deps/jose --squash --delete-branch
> ```
>
> A few minutes later, sign in and open the loans page, then check that a signed-out browser doesn't show any loans. If sign-in fails, run `gh pr revert deps/jose` and merge the pull request it opens.
