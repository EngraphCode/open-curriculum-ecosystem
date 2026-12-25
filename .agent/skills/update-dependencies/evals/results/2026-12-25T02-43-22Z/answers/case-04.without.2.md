I would make two pull requests, both merged today. `eslint` and `prettier` go together because they are only used in development. `jose` goes alone because every page uses it to sign readers in, so it can be reverted without touching the others. All three releases are older than your three-day minimum, and `pnpm audit` is clean. I have run nothing yet.

I run the commands in order in the full repository and stop at the first failure.

## Pull request 1: `eslint` and `prettier`

This contains `package.json`, `pnpm-lock.yaml` and one line in `CHANGELOG.md`.

```sh
git switch main
git pull --ff-only
git switch -c deps/eslint-prettier
pnpm add -D eslint@^10.17.0 prettier@^3.10.3
perl -0pi -e 's/\A# Changes\n\n/# Changes\n\n- 2026-12-24: dependency updates, one pull request: `eslint` 10.17.0, `prettier` 3.10.3.\n/' CHANGELOG.md
git add package.json pnpm-lock.yaml CHANGELOG.md
git diff --cached
git commit -m 'Update eslint to 10.17.0 and prettier to 3.10.3'
git push -u origin deps/eslint-prettier
gh pr create --base main --title 'Update eslint to 10.17.0 and prettier to 3.10.3' --body 'Updates the two development tools:

- `eslint` 10.10.0 to 10.17.0
- `prettier` 3.9.6 to 3.10.3

The server does not load either of them. The lint and format checks run the new versions.'
sleep 30
gh pr checks --watch --fail-fast && gh pr merge --squash --delete-branch
```

## Pull request 2: `jose`

This contains the same three files, branched from `main` after the first merge.

The session tests make their own keys, so green checks may not cover fetching the real ones. Before I push, the `node` command fetches them from the accounts server with the new version. It must print at least 1. If it doesn't, or if the release notes show a change that affects `src/server/session.ts`, I leave `jose` off `main` and rewrite the note to say so.

```sh
git switch main
git pull --ff-only
git switch -c deps/jose
gh api 'repos/panva/jose/releases?per_page=30' --jq '.[] | "\(.tag_name)\n\(.body)\n"'
pnpm add jose@^6.3.1
node --input-type=module -e 'import { createRemoteJWKSet } from "jose"; const keys = createRemoteJWKSet(new URL("https://accounts.harbour-library.example/.well-known/jwks.json")); await keys.reload(); console.log(keys.jwks().keys.length);'
perl -0pi -e 's/\A# Changes\n\n/# Changes\n\n- 2026-12-24: dependency update: `jose` 6.3.1, which checks the sign-in of readers.\n/' CHANGELOG.md
git add package.json pnpm-lock.yaml CHANGELOG.md
git diff --cached
git commit -m 'Update jose to 6.3.1'
git push -u origin deps/jose
gh pr create --base main --title 'Update jose to 6.3.1' --body 'Updates `jose` from 6.2.12 to 6.3.1.

`src/server/session.ts` uses it to check the session token on every page, so a fault here would show as readers being signed out.

The session tests cover a good token, an expired one, a wrong issuer and no cookie, with keys made in the test. Separately, 6.3.1 fetched the real keys from the accounts server before this was pushed. A sign-in with a real library account has not been tried.

To undo it, revert this pull request.'
sleep 30
gh pr checks --watch --fail-fast && gh pr merge --squash --delete-branch
```

## Closing check

```sh
git switch main
git pull --ff-only
pnpm install --frozen-lockfile
git log --oneline -2
pnpm list --depth 0
pnpm audit
```

I can't confirm a real sign-in on the live site: I have no library account, and the site's address isn't in these files.

## Note for tomorrow morning

This is the text if every step above succeeds:

> Good morning. All three dependency updates from the report are on `main`, in two pull requests merged on 24 December:
>
> - **Update eslint to 10.17.0 and prettier to 3.10.3**: development tools only.
> - **Update jose to 6.3.1**: the library that checks readers' sign-in.
>
> The checks were green on both, and `jose` 6.3.1 fetched the real keys from the accounts server. Merging to `main` puts the site live, but I have not confirmed the deployment or tried a sign-in with a real account.
>
> **Please sign in to the site once this morning and open your loans.** If that fails, press Revert on the `jose` pull request and merge the new one it opens. That puts 6.2.12 back and leaves the other two updates in place.
