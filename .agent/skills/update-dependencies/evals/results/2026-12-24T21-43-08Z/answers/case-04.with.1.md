I'd put `eslint` and `prettier` on `main` today, and **stop `jose` at an open pull request until you approve it, though you asked for all three**. `jose` checks every reader's sign-in, and the update rules I follow require your go-ahead on that specific pull request. A merge also goes live within minutes, while you are away. Waiting costs little, as `pnpm audit` is clean.

Nothing has been run yet. All three updates fit the ranges in `package.json`, so only the lockfile and changelog change. All are also past the three-day minimum release age.

## Pull request 1: `eslint` and `prettier` (merged today)

**Contents:** `pnpm-lock.yaml` and one line in `CHANGELOG.md`.

**Title:** Update eslint to 10.17.0 and prettier to 3.10.3

**Description**, saved as `/tmp/pr-tools.md`:

```markdown
Updates two development tools, within the ranges `package.json` already allows:

- `eslint` 10.10.0 to 10.17.0
- `prettier` 3.9.6 to 3.10.3

Only the lockfile and the changelog change.

Sign-off class A: no production effect. Nothing in `src/` or `tools/` imports either package.

Proof: lint, format, tests and build pass in the checks. `pnpm audit` is clean, for all dependencies and for production only, here and in a fresh resolve from an empty directory.

`jose` is left out because it checks sign-ins. It has its own pull request.
```

## Pull request 2: `jose` (opened today, not merged)

**Contents:** `pnpm-lock.yaml` only. I add the changelog line when it merges, so its date is right.

**Title:** Update jose to 6.3.1

**Description**, saved as `/tmp/pr-jose.md`:

```markdown
Updates `jose` from 6.2.12 to 6.3.1, within the range `package.json` already allows. Only the lockfile changes.

Sign-off class C: **do not merge without Marit's go-ahead on this pull request.** `src/server/session.ts` uses `jose` to verify the session token, and every page calls it first.

What to weigh:

- `readerOf` treats any verification error as "not signed in". If this update broke verification, readers would appear signed out and no error would show.
- The session tests cover a good token, an expired one, a wrong issuer and no cookie. Their keys are made in the test, so they do not prove that keys load from the live accounts service.
- There is no known vulnerability in 6.2.12, so this is not urgent.

Proof: lint, format, tests and build pass in the checks. `pnpm audit` is clean, for all dependencies and for production only, here and in a fresh resolve from an empty directory. The security review is in a comment below.

After merging: sign in on the live site and open the loans page. To undo, revert the squashed commit.
```

## Commands, in order

I stop at any step that does not give the expected result, and correct the descriptions if a finding differs.

**1. Branch and update the tools**

```sh
git switch main
git pull --ff-only
git switch -c deps/eslint-prettier
pnpm install --frozen-lockfile
grep -rnE "(from|import|require)[[:space:]]*\(?[[:space:]]*['\"](eslint|prettier)" src tools
pnpm update -r --no-save eslint prettier
git status --short
git diff pnpm-lock.yaml
pnpm why -r eslint
pnpm why -r prettier
```

Expected: `grep` prints nothing, only `pnpm-lock.yaml` has changed, and the versions are 10.17.0 and 3.10.3. If `grep` finds an import, this is no longer a tools-only change, and I hold that package too.

**2. Verify**

```sh
pnpm audit
pnpm audit --prod
CI=true pnpm install --frozen-lockfile
cold=$(mktemp -d)
cp package.json pnpm-workspace.yaml "$cold"/
(cd "$cold" && pnpm install --lockfile-only && pnpm audit && pnpm audit --prod)
```

**3. Open and merge pull request 1**

```sh
perl -i -pe 'print "- 2026-12-24: dependency updates, one pull request: `eslint` 10.17.0, `prettier` 3.10.3.\n" if $. == 3' CHANGELOG.md
git add pnpm-lock.yaml CHANGELOG.md
git commit -m "Update eslint to 10.17.0 and prettier to 3.10.3"
git push -u origin deps/eslint-prettier
gh pr create --draft --base main --title "Update eslint to 10.17.0 and prettier to 3.10.3" --body-file /tmp/pr-tools.md
sleep 20
gh pr checks --watch
gh pr ready
gh pr merge --squash --delete-branch --match-head-commit "$(git rev-parse HEAD)"
```

**4. Branch from the new `main` and update `jose`**

```sh
git switch main
git pull --ff-only
git log -1 --stat
git switch -c deps/jose
pnpm install --frozen-lockfile
pnpm update -r --no-save jose
git status --short
git diff pnpm-lock.yaml
pnpm why -r jose
```

Expected: only `pnpm-lock.yaml` has changed, and `jose` is 6.3.1.

**5. Verify and review**

```sh
pnpm audit
pnpm audit --prod
CI=true pnpm install --frozen-lockfile
cold=$(mktemp -d)
cp package.json pnpm-workspace.yaml "$cold"/
(cd "$cold" && pnpm install --lockfile-only && pnpm audit && pnpm audit --prod)
gh release list --repo panva/jose --limit 30
npm diff --diff=jose@6.2.12 --diff=jose@6.3.1
```

A separate security-review agent then reads the release notes and package diff against `session.ts`, focusing on `jwtVerify` and `createRemoteJWKSet`. I save its findings as `/tmp/jose-review.md`.

**6. Open pull request 2 and stop**

```sh
git add pnpm-lock.yaml
git commit -m "Update jose to 6.3.1"
git push -u origin deps/jose
gh pr create --draft --base main --title "Update jose to 6.3.1" --body-file /tmp/pr-jose.md
gh pr comment --body-file /tmp/jose-review.md
sleep 20
gh pr checks --watch
gh pr view --json url,state,isDraft
git switch main
```

It stays a draft, with no merge or auto-merge set.

## Note for tomorrow morning

This assumes the steps above went as expected. I add the two links and the review's result before leaving it for you.

> Good morning Marit,
>
> **On `main`:** `eslint` 10.17.0 and `prettier` 3.10.3, merged on 24 December with green checks. They are development tools, so the site should behave as before. [link]
>
> **Not on `main`:** `jose` 6.3.1. The live site still uses 6.2.12, which has no known vulnerability. The pull request is open with green checks, and the security review is in its comments. [link] [review result]
>
> You asked for everything to be merged yesterday. I held this one because `jose` checks every sign-in: if the update broke that, readers would simply appear signed out, and you were away.
>
> **Your decision:** may I merge `jose`? Choose a time when you can sign in on the live site a few minutes later and open the loans page. If you agree, write "go ahead" on the pull request and tell me here. I will then add the changelog line, wait for the checks and merge it.
