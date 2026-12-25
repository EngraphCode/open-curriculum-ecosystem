# Dependency updates, 24 December 2026

`eslint` and `prettier` go to `main` today. **`jose` does not.** It gets a reviewed pull request and waits for your go-ahead there.

`jose` checks the session token for every page, and a merge goes live within minutes. If it broke sign-in tonight, nobody would be there to notice. The report shows no known vulnerabilities, so waiting leaves no known hole open.

Nothing below has been run. All three targets are within the ranges in `package.json` and older than the three-day release-age limit, so only the lockfile and changelog change.

## Pull request 1: `eslint` and `prettier`, merged today

Branch `deps/lint-format-tools`. I save this description as `/tmp/pr-tools.md`:

```markdown
Updates the two development tools, within their existing ranges:

- `eslint` 10.10.0 to 10.17.0
- `prettier` 3.9.6 to 3.10.3

Only the lockfile and the changelog change. Nothing in `src/`, `tools/` or `test/` uses either package, so the site's behaviour does not change.

Sign-off class A: no production effect. Lint, format, tests and build pass. `pnpm audit` finds nothing, with and without development dependencies.
```

## Pull request 2: `jose`, left open

Branch `deps/jose-6.3.1`. I save this description as `/tmp/pr-jose.md`:

```markdown
Updates `jose` from 6.2.12 to 6.3.1, within its existing range. Only the lockfile and the changelog change.

`src/server/session.ts` uses `jose` to fetch the account service's keys and verify the session token. Every page calls it first. If this went wrong, readers could be unable to sign in, or a bad token could be accepted.

Sign-off class C: authentication. **Do not merge without Marit's go-ahead on this pull request.** A security review is in the comments.

The tests cover a good token, an expired one, a wrong issuer and no cookie. They make their own keys, so they do not prove sign-in against the real account service. `test/README.md` lists no test for a wrong audience.

After merging: sign in once as a reader, and once as desk staff to download the loans file. If either fails, revert this pull request.

The changelog line is dated 25 December. Change it if this merges on another day.
```

## Commands, in order

I stop at any failure or unexpected result.

**1. Prepare the tools update**

```sh
git switch main
git pull --ff-only
git status --short
git switch -c deps/lint-format-tools
pnpm install --frozen-lockfile
grep -rnE "eslint|prettier" src tools test
pnpm update -r --no-save eslint prettier
perl -0pi -e 's/# Changes\n\n/# Changes\n\n- 2026-12-24: dependency updates, one pull request: `eslint` 10.17.0, `prettier` 3.10.3.\n/' CHANGELOG.md
```

I expect `grep` to find nothing. `tools/` is not in this copy, so I can't confirm that yet. If the page build uses `prettier`, I take `prettier` out of this pull request and leave it for you, and `eslint` goes on alone.

**2. Check it**

```sh
git status --short
git diff
pnpm why -r eslint prettier
pnpm audit
pnpm audit --prod
CI=true pnpm install --frozen-lockfile
pnpm lint
pnpm format:check
pnpm test
pnpm build
cold=$(mktemp -d)
cp package.json pnpm-workspace.yaml "$cold"
(cd "$cold" && pnpm install --lockfile-only && pnpm audit && grep -nE "^  (eslint|prettier|jose)@" pnpm-lock.yaml)
```

Only `pnpm-lock.yaml` and `CHANGELOG.md` may differ, and `jose` and `csv-stringify` must not move. The last three lines check that a fresh lockfile gives the same result.

**3. Open and merge it**

```sh
git add pnpm-lock.yaml CHANGELOG.md
git commit -m "Update eslint to 10.17.0 and prettier to 3.10.3"
git push -u origin deps/lint-format-tools
gh pr create --draft --base main --title "Update eslint to 10.17.0 and prettier to 3.10.3" --body-file /tmp/pr-tools.md
sleep 30
gh pr checks deps/lint-format-tools --watch
gh pr ready deps/lint-format-tools
gh pr merge deps/lint-format-tools --squash --delete-branch
git switch main
git pull --ff-only
git log -1 --stat
```

**4. Prepare and check `jose`, from the updated `main`**

```sh
git switch -c deps/jose-6.3.1
pnpm install --frozen-lockfile
pnpm update -r --no-save jose
perl -0pi -e 's/# Changes\n\n/# Changes\n\n- 2026-12-25: dependency update: `jose` 6.3.1.\n/' CHANGELOG.md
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
(cd "$cold" && pnpm install --lockfile-only && pnpm audit && grep -n "^  jose@" pnpm-lock.yaml)
```

**5. Open it and get it reviewed**

```sh
git add pnpm-lock.yaml CHANGELOG.md
git commit -m "Update jose to 6.3.1"
git push -u origin deps/jose-6.3.1
gh pr create --draft --base main --title "Update jose to 6.3.1" --body-file /tmp/pr-jose.md
sleep 30
gh pr checks deps/jose-6.3.1 --watch
gh release list --repo panva/jose --limit 30
gh api repos/panva/jose/compare/v6.2.12...v6.3.1 > /tmp/jose-compare.json
```

I give that comparison, the release notes and `session.ts` to a separate security-review agent, which writes `/tmp/jose-review.md`. Then:

```sh
gh pr comment deps/jose-6.3.1 --body-file /tmp/jose-review.md
```

**6. Finish**

```sh
pnpm view csv-stringify version
pnpm why csv-stringify
git switch main
pnpm install --frozen-lockfile
pnpm outdated
gh pr list
```

The first two lines check for a `csv-stringify` release too new for the report to show. `pnpm outdated` should list only `jose`. My work ends with the `jose` pull request still a draft and no auto-merge set.

## The note for tomorrow morning

This assumes green checks and the expected results above. I fill in the brackets from the real run.

> Good morning Marit,
>
> **`main` now has `eslint` 10.17.0 and `prettier` 3.10.3** ([link]). They are development tools, so the site should behave as before. The merge will have triggered a deployment, but I have not checked the live site.
>
> **`jose` 6.3.1 is not on `main`.** `main` still has 6.2.12. The update is ready in [link], and its checks are green. I held it because it verifies every reader's sign-in, and a merge would have gone live while you were away. There are no known vulnerabilities in the current version.
>
> Security review: [result, with any findings].
>
> **Your decision: should `jose` go in?** If the review satisfies you, choose a time when you can test sign-in straight afterwards. Reply "merge jose" on the pull request and tell me, or run:
>
> ```sh
> gh pr ready deps/jose-6.3.1
> gh pr merge deps/jose-6.3.1 --squash --delete-branch
> ```
>
> Once it is live, sign in as a reader, then as desk staff and download the loans file. If either fails, revert the pull request. The changelog line says 25 December, so change it if you merge on another day.
