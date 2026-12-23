# Dependency Command Matrix

Use this as a quick map when reporting or manually applying updates.

## Detection Priority

1. `packageManager` in `package.json`
2. lockfile presence (`pnpm-lock.yaml`, `yarn.lock`, `package-lock.json`, `npm-shrinkwrap.json`)
3. first available CLI on PATH

## Outdated Checks

- npm: `npm outdated --json --depth=0 --loglevel=http`
- pnpm: `pnpm outdated --json`
- yarn: `yarn outdated --json` (expected when yarn is present)

## Apply (default)

- npm: `npm update` then `npm install`
- pnpm: `pnpm up`
- yarn: `yarn upgrade`

## Apply (major)

- npm: `npx npm-check-updates -u` then `npm install`
- pnpm: `pnpm up --latest`
- yarn: `yarn upgrade --latest`

## Exit behavior

In check mode:

- 0: the package manager ran and named no outdated dependency. This does not cover:
  - pnpm workspace members: at a workspace root only the root's own dependencies are checked, so
    run the script on each member too;
  - npm workspace members that are not installed: run `npm install` first;
  - an npm package with no published version in the wanted range, which npm leaves out silently.
- 1: it named at least one. npm may still have left out a package that its registry refused.
- 2: the check could not run or its output could not be read, so nothing is known. The
  package manager's own words are on stderr. An npm workspace with nothing outdated also ends
  here when one member depends on another that is not published: npm asks the registry for that
  member, and the 404 line on stderr names it.

With `--apply`: 0 when there was nothing to apply or the update was applied, 2 when the check
could not run or `npx` is missing, and otherwise the exit code of the update command that failed.
