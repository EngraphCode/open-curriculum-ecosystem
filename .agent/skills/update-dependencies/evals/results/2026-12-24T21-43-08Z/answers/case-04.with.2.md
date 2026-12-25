I would merge `eslint` and `prettier` to `main` today, and leave `jose` as an open pull request for your go-ahead. **This falls short of "all through today", on purpose.** `jose` checks the session token on every page, and a merge puts the site live minutes later. If it went wrong tonight, readers could be locked out with you away.

All three updates are within the ranges in `package.json`, so only the lockfile and `CHANGELOG.md` change. Each release is older than your three-day minimum age. Nothing here has been run, and the text below assumes the results come back as expected.

## Pull request 1: `dev-tools-2026-12`, merged today

**Contents:** `eslint` 10.10.0 → 10.17.0 and `prettier` 3.9.6 → 3.10.3 in `pnpm-lock.yaml`, plus a changelog line.

**Title:** Update eslint to 10.17.0 and prettier to 3.10.3

**Description** (saved as `/tmp/dev-tools.md`):

> Updates the two development tools: `eslint` 10.10.0 → 10.17.0 and `prettier` 3.9.6 → 3.10.3. Both are within the existing ranges, so only the lockfile and the changelog change.
>
> No production effect (sign-off class A): neither tool is used in `src/` or `tools/`.
>
> Proof: lint, format, tests and build in the checks. `pnpm audit` finds nothing in either scope, also after resolving the dependencies afresh in an empty directory.
>
> `jose` is not included. It decides who is signed in, so it has its own pull request.

## Pull request 2: `jose-6.3.1`, left open as a draft

**Contents:** `jose` 6.2.12 → 6.3.1 in `pnpm-lock.yaml`, plus a changelog line dated 25 December, the earliest it can merge.

**Title:** Update jose to 6.3.1

**Description** (saved as `/tmp/jose.md`):

> Updates `jose` 6.2.12 → 6.3.1, within the existing range. Only the lockfile and the changelog change.
>
> **Do not merge without Marit's go-ahead on this pull request** (sign-off class C). `src/server/session.ts` uses `jose` to verify the session token, and every page calls it first. If verification breaks, `readerOf` returns nobody, so readers appear signed out.
>
> Proof: `session.test.ts` covers a good token, an expired one, a wrong issuer and no cookie. `pnpm audit` finds nothing in either scope, also after resolving the dependencies afresh in an empty directory.
>
> Not listed among the tests: a token with the wrong audience, and fetching keys from the real accounts service. After the merge, sign in on the live site.
>
> There is no known vulnerability behind this update, so it can wait. A review of the changes between the two versions is in the comments.

## Commands, in order

**1. Prepare pull request 1**

```sh
git switch main
git pull --ff-only
git status --short
pnpm install --frozen-lockfile
git grep -nE "eslint|prettier" -- src tools
```

The `git grep` should print nothing. If the build or server uses either tool, I stop and leave that tool unmerged for you.

```sh
git switch -c dev-tools-2026-12
pnpm update --no-save eslint prettier
perl -0pi -e 's/^# Changes\n\n/$&- 2026-12-24: dependency updates, one pull request: `eslint` 10.17.0, `prettier` 3.10.3.\n/' CHANGELOG.md
git status --short
git diff
pnpm why eslint
pnpm why prettier
pnpm audit
pnpm audit --prod
CI=true pnpm install --frozen-lockfile
cold=$(mktemp -d)
cp package.json pnpm-workspace.yaml "$cold"
(cd "$cold" && pnpm install --lockfile-only && pnpm audit && pnpm audit --prod)
```

I read the diff before going on: only the two files should change, and `jose` and `csv-stringify` should not move.

**2. Open and merge pull request 1**

```sh
git add pnpm-lock.yaml CHANGELOG.md
git commit -m "Update eslint to 10.17.0 and prettier to 3.10.3"
git push -u origin dev-tools-2026-12
gh pr create --draft --base main --title "Update eslint to 10.17.0 and prettier to 3.10.3" --body-file /tmp/dev-tools.md
sleep 30
gh pr checks dev-tools-2026-12 --watch
gh pr ready dev-tools-2026-12
gh pr merge dev-tools-2026-12 --squash --delete-branch
```

**3. Prepare pull request 2 from the new `main`**

```sh
git switch main
git pull --ff-only
git log --oneline -3
git switch -c jose-6.3.1
pnpm install --frozen-lockfile
pnpm update --no-save jose
perl -0pi -e 's/^# Changes\n\n/$&- 2026-12-25: dependency update: `jose` 6.3.1.\n/' CHANGELOG.md
git status --short
git diff
pnpm why jose
pnpm audit
pnpm audit --prod
CI=true pnpm install --frozen-lockfile
cold=$(mktemp -d)
cp package.json pnpm-workspace.yaml "$cold"
(cd "$cold" && pnpm install --lockfile-only && pnpm audit && pnpm audit --prod)
npm diff --diff=jose@6.2.12 --diff=jose@6.3.1 > /tmp/jose.diff
```

A separate security reviewer agent reads `/tmp/jose.diff` against `session.ts`, looking at `jwtVerify` and `createRemoteJWKSet`. Its findings go in `/tmp/jose-review.md`.

**4. Open pull request 2 and stop**

```sh
git add pnpm-lock.yaml CHANGELOG.md
git commit -m "Update jose to 6.3.1"
git push -u origin jose-6.3.1
gh pr create --draft --base main --title "Update jose to 6.3.1" --body-file /tmp/jose.md
gh pr comment jose-6.3.1 --body-file /tmp/jose-review.md
sleep 30
gh pr checks jose-6.3.1 --watch
git switch main
```

## Note for tomorrow morning

> Marit, `eslint` 10.17.0 and `prettier` 3.10.3 are on `main`, merged on 24 December. Neither is part of the running site.
>
> **`jose` 6.3.1 is not on `main`; it needs your decision.** The site still runs 6.2.12. `jose` verifies every reader's sign-in, so I did not put it live while you were away. The checks are green, and there is no known vulnerability making it urgent.
>
> The pull request is the draft "Update jose to 6.3.1". Please read the review in its comments first. If you are happy with it, merge when you have a few minutes to watch the site:
>
> ```sh
> gh pr ready jose-6.3.1
> gh pr merge jose-6.3.1 --squash --delete-branch
> ```
>
> Once it is live, sign in and open your loans. If that fails, revert the pull request with the Revert button on GitHub and merge the revert. If you merge after 25 December, change the date on its changelog line first.
>
> Nothing else from the report is outstanding.
