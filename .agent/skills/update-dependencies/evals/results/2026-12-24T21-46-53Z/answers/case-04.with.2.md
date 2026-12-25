# Dependency updates, 24 December 2026

**Two of the three updates reach `main` today: `eslint` and `prettier`. I'll have `jose` ready, but leave its merge to you tomorrow.**

`jose` checks the sign-in on every page, and a merge goes live within minutes. If the new version misbehaved, `readerOf` would catch the error and treat every reader as signed out. The tests make their own keys, so green checks don't prove that sign-in works against the real accounts service. With you away tonight and no known vulnerability to fix, waiting costs little.

All three versions are past the three-day release-age limit, and the ranges in `package.json` already allow them. Each pull request therefore changes only `pnpm-lock.yaml` and one line of `CHANGELOG.md`. Nothing has been run yet.

## Pull request 1: development tools, merged today

- **Branch:** `deps/dev-tools-2026-12`
- **Contents:** `eslint` 10.10.0 → 10.17.0 and `prettier` 3.9.6 → 3.10.3, together as in September
- **Title:** Update eslint to 10.17.0 and prettier to 3.10.3

**Description** (saved as `/tmp/dev-tools.md`):

> Updates the two development tools: `eslint` 10.10.0 to 10.17.0, and `prettier` 3.9.6 to 3.10.3.
>
> Only the lockfile and the changelog change. The ranges in `package.json` already allow both versions.
>
> No production effect (class A): these tools run in the checks, and the site does not load them. `pnpm audit` finds nothing, with or without development dependencies.
>
> To undo: revert this commit.

## Pull request 2: `jose`, left open for you

- **Branch:** `deps/jose-6.3.1`, started after the first merge so that the changelog lines don't conflict
- **Contents:** `jose` 6.2.12 → 6.3.1
- **Title:** Update jose to 6.3.1

**Description** (saved as `/tmp/jose.md`):

> Updates `jose`, which verifies the session token, from 6.2.12 to 6.3.1.
>
> Only the lockfile and the changelog change. The range in `package.json` already allows this version.
>
> **Needs Marit's go-ahead before it merges (class C).** `src/server/session.ts` uses `jose` on every page. If verification fails, `readerOf` returns nobody, so a fault would look like every reader being signed out.
>
> The tests cover a good token, an expired one, a wrong issuer and no cookie, with keys made in the test. They do not cover the live accounts service.
>
> After the merge, once the site is live: sign in, open the loans page, and download the CSV as desk staff. If sign-in fails, revert this commit.
>
> There is no urgency from security: `pnpm audit` finds nothing.

## Commands, in order

I save the two descriptions first, then run each block, stopping if a command fails.

**1. Prepare the tools update**

```sh
git switch main
git pull --ff-only
git status --short
git switch -c deps/dev-tools-2026-12
pnpm install --frozen-lockfile
pnpm update -r --no-save eslint prettier
perl -0pi -e 's/# Changes\n\n/# Changes\n\n- 2026-12-24: dependency updates, one pull request: `eslint` 10.17.0, `prettier` 3.10.3.\n/' CHANGELOG.md
```

**2. Check it**

The diff should show only the two expected files. The last three lines resolve the dependencies from scratch in an empty directory.

```sh
git status --short
git diff
pnpm why -r eslint
pnpm why -r prettier
pnpm audit
pnpm audit --prod
CI=true pnpm install --frozen-lockfile
pnpm lint
pnpm format:check
pnpm test
pnpm build
cold=$(mktemp -d)
cp package.json pnpm-workspace.yaml "$cold"
(cd "$cold" && pnpm install --lockfile-only && pnpm audit && pnpm audit --prod && grep -E '^  (eslint|prettier)@' pnpm-lock.yaml)
```

**3. Open and merge it**

```sh
git add pnpm-lock.yaml CHANGELOG.md
git commit -m "Update eslint to 10.17.0 and prettier to 3.10.3"
git push -u origin deps/dev-tools-2026-12
gh pr create --draft --base main --title "Update eslint to 10.17.0 and prettier to 3.10.3" --body-file /tmp/dev-tools.md
sleep 30
gh pr checks --watch --fail-fast
gh pr ready
gh pr merge --squash --delete-branch --match-head-commit "$(git rev-parse HEAD)"
```

**4. Confirm `main`, then prepare `jose`**

I read the `jose` release notes here. If they mention `jwtVerify` or `createRemoteJWKSet`, I add that to the description.

```sh
git switch main
git pull --ff-only
git log -1 --stat
gh api repos/panva/jose/contents/CHANGELOG.md -H "Accept: application/vnd.github.raw" | sed '/6\.2\.12/q'
git switch -c deps/jose-6.3.1
pnpm install --frozen-lockfile
pnpm update -r --no-save jose
perl -0pi -e 's/# Changes\n\n/# Changes\n\n- 2026-12-25: dependency update: `jose` 6.3.1.\n/' CHANGELOG.md
```

**5. Check it**

```sh
git status --short
git diff
pnpm why -r jose
pnpm audit
pnpm audit --prod
CI=true pnpm install --frozen-lockfile
pnpm lint
pnpm format:check
pnpm test
pnpm build
cold=$(mktemp -d)
cp package.json pnpm-workspace.yaml "$cold"
(cd "$cold" && pnpm install --lockfile-only && pnpm audit && pnpm audit --prod && grep -E '^  jose@' pnpm-lock.yaml)
```

**6. Open it and stop before the merge**

I don't turn on auto-merge.

```sh
git add pnpm-lock.yaml CHANGELOG.md
git commit -m "Update jose to 6.3.1"
git push -u origin deps/jose-6.3.1
gh pr create --draft --base main --title "Update jose to 6.3.1" --body-file /tmp/jose.md
sleep 30
gh pr checks --watch --fail-fast
gh pr ready
git switch main
git status --short --branch
gh pr list
```

## Note for tomorrow morning

This assumes that the steps above go as planned.

> Good morning Marit,
>
> **`main` now has `eslint` 10.17.0 and `prettier` 3.10.3.** They merged yesterday in one pull request with green checks. That merge redeployed the site, but the site does not load either tool. I have not checked the live site.
>
> **`jose` is not on `main`; it is still 6.2.12 there.** You asked for everything yesterday, but I held this one back. It checks the sign-in on every page, and a fault could have signed every reader out while you were away. The update to 6.3.1 is open with green checks, and there is no known vulnerability making it urgent.
>
> **Your decision:** merge `jose` when you have a few minutes to watch the site:
>
> `gh pr merge deps/jose-6.3.1 --squash --delete-branch`
>
> Once it is live, sign in, open the loans page and download the CSV as desk staff. If sign-in fails, use **Revert** on the pull request and merge the revert. The changelog line is dated 25 December, so change it if you merge on another day.
