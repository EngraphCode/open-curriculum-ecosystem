I'd merge one of the two pull requests today: `eslint` and `prettier`. **The `jose` update will be open and ready, but it won't be on `main` tomorrow morning.** `jose` decides who is signed in, and a merge goes live within minutes. It needs your go-ahead on its own pull request, given when you can watch sign-in. The audit is clean, so waiting leaves no known vulnerability open.

Nothing below has been run. All three versions are inside the declared ranges and past the three-day release age, so only the lockfile and `CHANGELOG.md` change.

## Pull request 1: `eslint` and `prettier`, merged today

**Branch:** `deps/lint-and-format`
**Title:** Update eslint to 10.17.0 and prettier to 3.10.3

> Updates two development tools: `eslint` 10.10.0 → 10.17.0 and `prettier` 3.9.6 → 3.10.3.
>
> Only the lockfile and the changelog change. `jose` and `csv-stringify` do not move. Nothing in `src/`, `tools/` or `test/` uses either tool, so the running site is unaffected.
>
> Sign-off class A: no production effect. Lint, format, tests and build pass, and `pnpm audit` is clean in both scopes.
>
> To undo: revert this commit.

`tools/` is missing from this copy, so I check that claim first. If the page build uses either tool, I stop and leave this pull request for you too.

## Pull request 2: `jose`, left open for you

**Branch:** `deps/jose-6.3.1`
**Title:** Update jose to 6.3.1

> Updates `jose` 6.2.12 → 6.3.1. `src/server/session.ts` uses it to check the session token on every page.
>
> **Do not merge without Marit's go-ahead on this pull request.** Sign-off class C: sign-in depends on it. The security review is in a comment below.
>
> **Risk:** `readerOf` treats any verification error as "not signed in". If the update broke verification, readers would appear signed out and no error would be raised.
>
> **Tests:** they cover a good token, an expired one, a wrong issuer and no cookie. `test/README.md` lists no test for a wrong audience, a bad signature or fetching the keys from the accounts service.
>
> **After merging:** sign in as a reader and as desk staff, and download the loans CSV. To undo: revert this commit.

## Commands, in order

I stop at the first failure or unexpected diff.

```sh
# Setup
W=$(mktemp -d)
git switch main
git pull --ff-only
pnpm install --frozen-lockfile

# Pull request 1
grep -rnE "eslint|prettier" src tools test    # expect no use of either tool
git switch -c deps/lint-and-format
pnpm update -r --no-save eslint prettier
perl -0pi -e 's/^# Changes\n\n/# Changes\n\n- 2026-12-24: dependency updates, one pull request: `eslint` 10.17.0, `prettier` 3.10.3.\n/' CHANGELOG.md
git status --short                            # lockfile and changelog only
git diff                                      # jose and csv-stringify unmoved
pnpm why -r eslint prettier                   # 10.17.0 and 3.10.3
CI=true pnpm install --frozen-lockfile
pnpm lint && pnpm format:check && pnpm test && pnpm build
pnpm audit && pnpm audit --prod
mkdir "$W/cold1" && cp package.json pnpm-workspace.yaml "$W/cold1/"
(cd "$W/cold1" && pnpm install --lockfile-only && pnpm audit)
git add pnpm-lock.yaml CHANGELOG.md
git commit -m "Update eslint to 10.17.0 and prettier to 3.10.3"
git push -u origin deps/lint-and-format
# I write the first description above to $W/tools.md
gh pr create --draft --base main --title "Update eslint to 10.17.0 and prettier to 3.10.3" --body-file "$W/tools.md"
sleep 30
gh pr checks deps/lint-and-format --watch
gh pr ready deps/lint-and-format
gh pr merge deps/lint-and-format --squash --delete-branch --match-head-commit "$(git rev-parse HEAD)"

# Pull request 2, from the updated main
git switch main
git pull --ff-only
git log -1 --oneline                          # pull request 1 is on main
pnpm install --frozen-lockfile
grep -rn "jose" src tools test
git switch -c deps/jose-6.3.1
pnpm update -r --no-save jose
perl -0pi -e 's/^# Changes\n\n/# Changes\n\n- 2026-12-25: dependency update: `jose` 6.3.1.\n/' CHANGELOG.md
git status --short                            # lockfile and changelog only
git diff                                      # only jose moves
pnpm why -r jose                              # 6.3.1
CI=true pnpm install --frozen-lockfile
pnpm lint && pnpm format:check && pnpm test && pnpm build
pnpm audit && pnpm audit --prod
mkdir "$W/cold2" && cp package.json pnpm-workspace.yaml "$W/cold2/"
(cd "$W/cold2" && pnpm install --lockfile-only && pnpm audit)
npm diff --diff=jose@6.2.12 --diff=jose@6.3.1 > "$W/jose.diff"
# A separate security-review agent reads jose.diff, session.ts and the session
# tests. I save its report to $W/review.md. A blocking finding keeps this a draft.
git add pnpm-lock.yaml CHANGELOG.md
git commit -m "Update jose to 6.3.1"
git push -u origin deps/jose-6.3.1
# I write the second description above to $W/jose.md
gh pr create --draft --base main --title "Update jose to 6.3.1" --body-file "$W/jose.md"
gh pr comment deps/jose-6.3.1 --body-file "$W/review.md"
sleep 30
gh pr checks deps/jose-6.3.1 --watch
gh pr ready deps/jose-6.3.1

# End of today's work: no merge command for jose
git switch main
gh pr list
```

## The note for tomorrow morning

This assumes the checks are green and the review finds nothing blocking. If either differs, I'd change the note to say so.

> Good morning Marit,
>
> **`eslint` 10.17.0 and `prettier` 3.10.3 are on `main`. `jose` 6.3.1 is not: it needs your go-ahead.**
>
> The merge will have redeployed the site, but nothing the running site uses has changed. I have not checked the live site.
>
> The `jose` pull request, "Update jose to 6.3.1", is open with green checks and the security review in a comment. I held it because it checks the session on every page, and a fault would make readers appear signed out without raising an error. The site is still on 6.2.12, and the audit reports no known vulnerabilities.
>
> **Your decision:** when you have a few minutes to watch the site, read the review, then tell me to merge it or run:
>
> `gh pr merge deps/jose-6.3.1 --squash --delete-branch`
>
> Once it is live, sign in as a reader and as desk staff, and download the loans CSV. If sign-in fails, revert that commit. The changelog line is dated 25 December, so change it if you merge on another day.
>
> `csv-stringify` was not in the outdated report, so I left it alone.
