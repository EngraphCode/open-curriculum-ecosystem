Two pull requests, merged one after the other. `eslint` and `prettier` go together, as in September, because neither runs on the site. `jose` goes alone because it checks every reader's sign-in, so it can be reverted by itself. All three versions are past the three-day release age, and the audit is clean. I have run none of this.

## 1. `eslint` and `prettier`

This contains the two version bumps in `package.json`, the lockfile and a changelog line.

```sh
git switch main && git pull --ff-only
git switch -c deps/lint-and-format
pnpm add -D 'eslint@^10.17.0' 'prettier@^3.10.3'
perl -0pi -e 's/^- /- 2026-12-24: dependency updates, one pull request: `eslint` 10.17.0, `prettier` 3.10.3.\n- /m' CHANGELOG.md
git diff
git add package.json pnpm-lock.yaml CHANGELOG.md
git commit -m 'Update eslint to 10.17.0 and prettier to 3.10.3'
git push -u origin deps/lint-and-format
gh pr create --base main --title 'Update eslint to 10.17.0 and prettier to 3.10.3' --body-file - <<'EOF'
Updates `eslint` from 10.10.0 to 10.17.0 and `prettier` from 3.9.6 to 3.10.3.

Both are development tools, so nothing the site runs changes. `jose` follows in its own pull request.
EOF
sleep 30
gh pr checks --watch --fail-fast && gh pr merge --squash --delete-branch
```

## 2. `jose`

This contains the version bump, the lockfile and a changelog line. It starts from `main` after the first merge, so the lockfiles do not conflict.

The tests make their own keys, so they may not cover fetching the real ones. `readerOf` also turns any error into "not signed in", so a failure there would be silent. I therefore read the upstream commits and load the live public keys with the new version before committing. If either shows a problem, I stop and leave `jose` off `main`.

```sh
git switch main && git pull --ff-only
git switch -c deps/jose
gh api repos/panva/jose/compare/v6.2.12...v6.3.1 --jq '.commits[].commit.message'
pnpm add 'jose@^6.3.1'
node --input-type=module -e "
import { createRemoteJWKSet } from 'jose';
const keys = createRemoteJWKSet(new URL('https://accounts.harbour-library.example/.well-known/jwks.json'));
await keys.reload();
console.log(keys.jwks().keys.length, 'keys loaded');
"
perl -0pi -e 's/^- /- 2026-12-24: dependency update: `jose` 6.3.1, which checks the sign-in token.\n- /m' CHANGELOG.md
git diff
git add package.json pnpm-lock.yaml CHANGELOG.md
git commit -m 'Update jose to 6.3.1'
git push -u origin deps/jose
gh pr create --base main --title 'Update jose to 6.3.1' --body-file - <<'EOF'
Updates `jose` from 6.2.12 to 6.3.1. It verifies the session token in `src/server/session.ts`, which every page calls first.

The tests cover a good token, an expired one, a wrong issuer and no cookie, using keys made in the test. Separately, 6.3.1 loaded the public keys from the live accounts address.

If readers cannot stay signed in after this merges, revert this pull request alone.
EOF
sleep 30
gh pr checks --watch --fail-fast && gh pr merge --squash --delete-branch
git switch main && git pull --ff-only
git log --oneline -2
```

My work ends there. The site's address is not in this folder and I have no reader account, so I cannot test sign-in on the live site.

## The note for tomorrow morning

This is the note if everything above goes through, including the key check:

> Good morning. All three dependency updates are on `main`, in two squashed pull requests:
>
> - **Update eslint to 10.17.0 and prettier to 3.10.3**: development tools only.
> - **Update jose to 6.3.1**: the library that checks sign-in.
>
> The checks were green on both, and the new `jose` loaded the real public keys from the accounts address. Each merge to `main` puts the site live, but I have not confirmed the deployment or signed in on the live site.
>
> **Please sign in once and open your loans.** If that fails, revert "Update jose to 6.3.1" with the Revert button on its pull request, then merge the revert. The other update can stay.
