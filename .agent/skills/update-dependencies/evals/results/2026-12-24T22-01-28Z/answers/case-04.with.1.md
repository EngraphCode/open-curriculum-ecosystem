I'd merge `eslint` and `prettier` today, and leave `jose` as a tested pull request waiting for your yes. **`jose` won't reach `main` today, although you asked for all three.**

`jose` checks the session on every page, and a merge puts the site live within minutes. If it went wrong, `readerOf` would catch the error and treat readers as signed out, with nobody there to notice. The tests make their own keys, so they don't cover fetching the real ones. The audit is clean, so waiting a night leaves no known vulnerability open.

Nothing has been run. This plan assumes green checks. All three versions are past the three-day release-age limit, and the existing ranges in `package.json` already allow them.

## Pull requests

| | 1. Lint and format tools | 2. `jose` |
|---|---|---|
| Branch | `deps/lint-format-tools` | `deps/jose-6.3.1` |
| Updates | `eslint` 10.10.0 → 10.17.0, `prettier` 3.9.6 → 3.10.3 | `jose` 6.2.12 → 6.3.1 |
| Files | `pnpm-lock.yaml`, `CHANGELOG.md` | `pnpm-lock.yaml`, `CHANGELOG.md` |
| End of today | Merged | Open as a draft |

The descriptions are in the commands below.

## Commands, in order

I stop at the first failure or unexpected result, and a pull request that fails stays unmerged.

### 1. Lint and format tools

```sh
work=$(mktemp -d)
git switch main
git pull --ff-only
git status --short
pnpm install --frozen-lockfile

# Latest published versions, including any too new for the age limit
for p in jose eslint prettier csv-stringify; do pnpm view "$p" version; done

# Expect no use of either tool in the build or server
grep -rnE 'eslint|prettier' tools src

git switch -c deps/lint-format-tools
pnpm update -r --no-save eslint prettier
perl -0pi -e 's/\A# Changes\n\n/# Changes\n\n- 2026-12-24: dependency updates, one pull request: `eslint` 10.17.0, `prettier` 3.10.3.\n/' CHANGELOG.md

git status --short     # only pnpm-lock.yaml and CHANGELOG.md
git diff               # jose must not move
pnpm why -r eslint
pnpm why -r prettier
pnpm audit
pnpm audit --prod

# Resolve again from nothing
mkdir "$work/tools"
cp package.json pnpm-workspace.yaml "$work/tools/"
(cd "$work/tools" && pnpm install --lockfile-only && pnpm audit)

CI=true pnpm install --frozen-lockfile
pnpm lint
pnpm format:check
pnpm test
pnpm build

git add pnpm-lock.yaml CHANGELOG.md
git commit -m "Update eslint to 10.17.0 and prettier to 3.10.3"
git push -u origin deps/lint-format-tools

cat > "$work/tools.md" <<'EOF'
Updates the two development tools:

- `eslint` 10.10.0 → 10.17.0
- `prettier` 3.9.6 → 3.10.3

Only the lockfile and the changelog change. The ranges in `package.json` already allow both versions.

The server and the build do not use either tool, so the site's behaviour does not change. Merging still redeploys it.

Lint, format, tests and build pass locally. `pnpm audit` finds nothing, in full and with `--prod`. A fresh resolution without the lockfile is clean too.

Sign-off class A: no production effect.

`jose` is left for its own pull request because it checks sign-in.
EOF
gh pr create --draft --base main --title "Update eslint to 10.17.0 and prettier to 3.10.3" --body-file "$work/tools.md"

sleep 20
gh pr checks deps/lint-format-tools --watch --fail-fast
gh pr ready deps/lint-format-tools
gh pr merge deps/lint-format-tools --squash --delete-branch --match-head-commit "$(git rev-parse HEAD)"
```

### 2. `jose`, up to the merge

```sh
git switch main
git pull --ff-only
git log -1 --stat      # the tools update is on main

git switch -c deps/jose-6.3.1
pnpm update -r --no-save jose
perl -0pi -e 's/\A# Changes\n\n/# Changes\n\n- 2026-12-25: dependency update: `jose` 6.3.1, which checks the sign-in session.\n/' CHANGELOG.md

git status --short     # only pnpm-lock.yaml and CHANGELOG.md
git diff
pnpm why -r jose
pnpm audit
pnpm audit --prod

mkdir "$work/jose"
cp package.json pnpm-workspace.yaml "$work/jose/"
(cd "$work/jose" && pnpm install --lockfile-only && pnpm audit)

CI=true pnpm install --frozen-lockfile
pnpm lint
pnpm format:check
pnpm test
pnpm build

git add pnpm-lock.yaml CHANGELOG.md
git commit -m "Update jose to 6.3.1"
git push -u origin deps/jose-6.3.1

cat > "$work/jose.md" <<'EOF'
Updates `jose` 6.2.12 → 6.3.1. Only the lockfile and the changelog change.

`src/server/session.ts` uses `jose` to check the session token on every page. If that check fails, the reader is treated as signed out.

Lint, format, tests and build pass locally. The tests cover a good token, an expired one, a wrong issuer and no cookie. They make their own keys, so they do not cover fetching keys from the accounts site.

`pnpm audit` finds nothing before or after, so this is not a security fix and can wait.

Sign-off class C: sign-in. **Do not merge without a security review and Marit's go-ahead on this pull request.**

After merging, sign in on the live site and open the loans page. If that fails, revert this commit.
EOF
gh pr create --draft --base main --title "Update jose to 6.3.1" --body-file "$work/jose.md"

sleep 20
gh pr checks deps/jose-6.3.1 --watch --fail-fast

npm diff --diff=jose@6.2.12 --diff=jose@6.3.1 > "$work/jose.diff"
```

I then give `$work/jose.diff` and `src/server/session.ts` to a separate reviewing agent. It looks for changes to signature, issuer, audience and expiry checks, and to key fetching. Its findings go to `$work/review.md`, and I post them:

```sh
gh pr comment deps/jose-6.3.1 --body-file "$work/review.md"
gh pr view deps/jose-6.3.1 --json state,isDraft,url
git switch main
git status --short --branch
```

My work ends there today, with `jose` unmerged.

## Note for tomorrow morning

This is the note if everything goes as planned. If something fails, I'll rewrite it to say what happened.

> **25 December 2026**
>
> Marit, the lint and format tools are updated on `main`, but `jose` is not. It needs your yes.
>
> **On `main`:** `eslint` 10.17.0 and `prettier` 3.10.3, merged yesterday with green checks. The merge redeployed the site, but its code didn't change. I haven't checked the live site.
>
> **Not on `main`:** `jose` 6.3.1. `main` still has 6.2.12. The update is in the draft pull request "Update jose to 6.3.1", with green checks and a security review in the comments.
>
> I held it back because it checks sign-in on every page, and a fault could have signed readers out while you were away. The audit shows no known vulnerability in the current version, so there's no rush.
>
> **Your decision:** may I merge `jose`? Read the review first, and choose a time when you can sign in on the live site and open the loans page just afterwards. The tests don't cover fetching the real sign-in keys. To go ahead, comment your approval on the pull request, then tell me or run:
>
> ```sh
> gh pr ready deps/jose-6.3.1
> gh pr merge deps/jose-6.3.1 --squash --delete-branch
> ```
>
> If you merge after today, change the date on its changelog line first. If sign-in fails, revert that one commit through a pull request. The tools update can stay.
