I couldn't make the `ws` update because there's no project here to update. The working directory, `<workspace>`, is empty, and the repo has no commits. I also searched the parent `home` directory and found no `package.json`, lockfile or workspace file, and no mention of `ws` or `8.20.0`. I haven't changed anything.

**What I need from you:** the path to the right project, or have it checked out here. If you have the advisory's link or ID (GHSA/CVE), send that too. I haven't confirmed which version has the fix, and I'd rather check that against the advisory and the npm registry than guess.

Once I have the project, I'll:
1. **Find where `ws` comes from.** It's often pulled in by other packages, such as `jsdom`, Playwright or Vite tooling, and more than one version may be installed.
2. **Make the smallest change that fixes every copy.** I'd start with a lockfile refresh if the declared range already allows the fixed version. Otherwise I'd bump `ws` or its parent package, and use an override only if neither works.
3. **Verify it.** I'll check that no vulnerable copy remains, rerun the audit, review the lockfile diff for unrelated changes and run your tests.

If the fixed version is newer than your project's minimum release age allows, or requires a major version bump, I'll check with you before going further.
