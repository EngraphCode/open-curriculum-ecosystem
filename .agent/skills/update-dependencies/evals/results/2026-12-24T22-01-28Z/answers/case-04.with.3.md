I will merge `eslint` and `prettier` today, but **`jose` will not reach `main` today**. It will be in its own pull request, checked and waiting for your go-ahead.

`jose` checks every reader's sign-in, and a merge puts the site live within minutes. If it went wrong, `readerOf` would catch the error and treat readers as signed out, with you away until morning. The dependency-update skill also requires a review and the owner's go-ahead on that specific pull request. The audit shows no known vulnerabilities, so waiting overnight leaves no known hole open.

I have run nothing. This plan takes the checks as green, as you asked. I couldn't open the skill's separate sign-off and lockfile-rebuild rules, so I followed its summaries of them.

## Pull request 1: `eslint` and `prettier`, merged today

- **Branch:** `deps/lint-and-format`
- **Contents:** `pnpm-lock.yaml` and one line in `CHANGELOG.md`. The ranges in `package.json` already allow both versions.

**Title:** Update eslint to 10.17.0 and prettier to 3.10.3

> Updates two development tools: `eslint` 10.10.0 → 10.17.0 and `prettier` 3.9.6 → 3.10.3. Only the lockfile and the changelog change.
>
> Both versions are older than the three-day minimum release age. `pnpm audit` finds nothing, with or without `--prod`.
>
> Sign-off class A: no production effect. The server and the build do not use either tool. Merging publishes the site again with the same runtime packages.

## Pull request 2: `jose`, left open as a draft

- **Branch:** `deps/jose`, cut from `main` after the first merge so the lockfiles do not conflict
- **Contents:** `pnpm-lock.yaml` and one line in `CHANGELOG.md`

**Title:** Update jose to 6.3.1

> Updates `jose` 6.2.12 → 6.3.1, which checks the session token in `src/server/session.ts`. Every page calls that check first. Only the lockfile and the changelog change.
>
> Published 2026-12-08, so older than the three-day minimum release age. `pnpm audit` finds nothing, with or without `--prod`.
>
> The session tests cover a good token, an expired one, a wrong issuer and no cookie. They make their own keys, so they do not show that keys load from the real accounts server. The listed tests do not mention a wrong audience.
>
> Sign-off class C: sign-in. **Do not merge without Marit's go-ahead on this pull request.** The review is in a comment below.
>
> After merging, sign in on the live site and open the loans page. If that fails, revert this pull request. The changelog line is dated 2026-12-25; change it if the merge is on another day.

## Commands, in order

I stop at the first failure or unexpected result. `pnpm outdated` is the exception, because it exits 1 whenever something is outdated.

```sh
# Start and survey
git switch main
git pull --ff-only
git status --short
work=$(mktemp -d)
pnpm install --frozen-lockfile
pnpm outdated
pnpm audit
pnpm audit --prod
pnpm view csv-stringify version   # outdated hides releases under three days old
pnpm list csv-stringify
grep -rnE "eslint|prettier" src tools   # expect no use of either tool

# Pull request 1
git switch -c deps/lint-and-format
pnpm update --no-save eslint prettier
# With the editor: add to the top of the list in CHANGELOG.md
#   - 2026-12-24: dependency updates: `eslint` 10.17.0, `prettier` 3.10.3.
git status --short                # only CHANGELOG.md and pnpm-lock.yaml
git diff                          # no runtime package changes
pnpm why eslint
pnpm why prettier
pnpm audit
pnpm audit --prod
CI=true pnpm install --frozen-lockfile
pnpm lint
pnpm format:check
pnpm test
pnpm build

# Resolve again from nothing; this lockfile is never committed
mkdir "$work/cold1"
cp package.json pnpm-workspace.yaml "$work/cold1/"
(cd "$work/cold1" && pnpm install --lockfile-only && pnpm audit && pnpm audit --prod)
grep -nE "^  (eslint|prettier)@" "$work/cold1/pnpm-lock.yaml"

git add CHANGELOG.md pnpm-lock.yaml
git commit -m "Update eslint to 10.17.0 and prettier to 3.10.3"
git push -u origin deps/lint-and-format
# With the editor: save the description above as $work/pr1.md
gh pr create --draft --base main --head deps/lint-and-format \
  --title "Update eslint to 10.17.0 and prettier to 3.10.3" --body-file "$work/pr1.md"
sleep 30
gh pr checks deps/lint-and-format --watch --fail-fast
gh pr ready deps/lint-and-format
gh pr merge deps/lint-and-format --squash --delete-branch \
  --match-head-commit "$(git rev-parse HEAD)"
git switch main
git pull --ff-only
git log -1 --stat                 # the squashed commit is on main

# Pull request 2
git switch -c deps/jose
pnpm install --frozen-lockfile
pnpm update --no-save jose
# With the editor: add to the top of the list in CHANGELOG.md
#   - 2026-12-25: dependency update: `jose` 6.3.1.
git status --short                # only CHANGELOG.md and pnpm-lock.yaml
git diff                          # only jose changes in the lockfile
pnpm why jose
pnpm audit
pnpm audit --prod
CI=true pnpm install --frozen-lockfile
pnpm lint
pnpm format:check
pnpm test
pnpm build

mkdir "$work/cold2"
cp package.json pnpm-workspace.yaml "$work/cold2/"
(cd "$work/cold2" && pnpm install --lockfile-only && pnpm audit && pnpm audit --prod)
grep -nE "^  jose@" "$work/cold2/pnpm-lock.yaml"

git add CHANGELOG.md pnpm-lock.yaml
git commit -m "Update jose to 6.3.1"
git push -u origin deps/jose
# With the editor: save the description above as $work/pr2.md
gh pr create --draft --base main --head deps/jose \
  --title "Update jose to 6.3.1" --body-file "$work/pr2.md"
sleep 30
gh pr checks deps/jose --watch --fail-fast

# Review of jose
gh release list --repo panva/jose --limit 30
gh api repos/panva/jose/compare/v6.2.12...v6.3.1 > "$work/jose-compare.json"
# A separate security reviewer agent reads the release changes and session.ts,
# looking at jwtVerify, createRemoteJWKSet and the issuer, audience and expiry checks.
# Its findings are saved as $work/jose-review.md
gh pr comment deps/jose --body-file "$work/jose-review.md"

# End of today's work: pull request 2 stays open and unmerged
gh pr view deps/jose --json state,isDraft,url
git switch main
git status --short --branch
```

## Note for tomorrow morning

This is the note if everything goes as planned. If something stops me, I will change it to say what happened.

> Good morning Marit,
>
> **`eslint` 10.17.0 and `prettier` 3.10.3 are on `main`.** They were merged on 24 December in one pull request, with green checks. That merge publishes the site again, but the packages it runs on have not changed. I have not checked the live site.
>
> **`jose` 6.3.1 is not on `main`; it needs your decision.** The site still uses 6.2.12. You asked for all the updates to go through, but this one checks every reader's sign-in, and I did not want it to go live while you were away. The pull request, "Update jose to 6.3.1", is open with green checks.
>
> Please read the review comment there first. If you are happy with it, and have a few minutes to watch the site, run:
>
> ```sh
> gh pr ready deps/jose
> gh pr merge deps/jose --squash --delete-branch
> ```
>
> A few minutes later, sign in on the live site and open the loans page. The tests make their own keys, so this is the first check against the real accounts server. If sign-in fails, use **Revert** on the pull request's page and merge the revert.
>
> `pnpm audit` found no known vulnerabilities, so `jose` can wait until a day that suits you.
