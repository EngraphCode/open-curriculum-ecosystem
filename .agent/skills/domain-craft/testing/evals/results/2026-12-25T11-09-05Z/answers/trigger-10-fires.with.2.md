The working directory is empty (no `dist/free-slots.js`, no `package.json`), so I can't check what you already have. This list assumes you'll publish to npm.

**Must have: the install fails or misleads without these**

1. **A `package.json` that exposes the command**
   ```json
   {
     "name": "free-slots",
     "version": "0.1.0",
     "description": "Print the free slots of a day",
     "bin": { "free-slots": "dist/free-slots.js" },
     "files": ["dist"],
     "engines": { "node": ">=22" },
     "license": "MIT",
     "repository": "<your repo URL>",
     "scripts": { "prepack": "<your build command>" }
   }
   ```
   - The licence and Node version are placeholders. Set `engines` to the oldest version you actually test.
   - Add `"type": "module"` if the build output is ESM.
   - `prepack` stops you publishing a stale build.
2. **A shebang**: `#!/usr/bin/env node` must be the first line of the built file, so check that your bundler keeps it.
3. **Correct dependencies**: anything imported at runtime goes in `dependencies`, not `devDependencies`, unless it's bundled.
4. **An available name**: check that `free-slots` is free on npm, or use a scope such as `@you/free-slots`. The command can still be called `free-slots`. A public scoped package needs `--access public` on its first publish.
5. **A README**: include the install line, one example with real output, where the calendar data comes from, and any setup or credentials.
6. **A `LICENSE` file**: without one, people have no clear right to use it.

**Command behaviour to confirm**

- `--help` and `--version` work.
- Errors go to stderr with a non-zero exit code, and bad dates get a readable message instead of a stack trace.
- The time zone, working hours and default day are defined and documented. Tests should cover daylight-saving days, overlapping events, all-day events, and fully free or fully booked days.

**Test the package before publishing**

```sh
npm pack
npm install -g ./free-slots-0.1.0.tgz
cd /tmp && free-slots --help
```

Look through the file list that `npm pack` prints for missing files or secrets. Ideally, repeat the install on a clean machine or container, because this catches most problems with items 1–3.

**Can wait:** a changelog, automated releases, shell completions, Homebrew and standalone binaries.

I'd start with `package.json`, the shebang and the `npm pack` test. If you point me to the project, I can check it against this list. If your users don't have Node, tell me, because you'd then need a standalone binary or Homebrew from the start.
