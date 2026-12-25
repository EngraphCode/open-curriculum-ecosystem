The directory I'm in is empty (no `package.json`, source or `dist/`), so I can't check what you already have. This list assumes you're publishing to npm.

**Needed for the install to work**
1. **A `package.json` with these fields:**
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
     "scripts": { "prepublishOnly": "npm run build && npm test" }
   }
   ```
   - The license and Node version are placeholders. Set `engines` to the oldest version you actually test on.
   - Add your existing `build` and `test` scripts, or `prepublishOnly` will fail.
   - Add `"type": "module"` if the build outputs ESM.
2. **A shebang:** `#!/usr/bin/env node` must be the first line of `dist/free-slots.js`. Check the built file, not just the source.
3. **Correct dependencies:** anything imported at runtime and not bundled belongs in `dependencies`, not `devDependencies`.
4. **An available name:** check with `npm view free-slots`. If it's taken, use a scope such as `@you/free-slots` and publish with `--access public`. The command can still be `free-slots`.

**Needed for people to use it**
1. **`--help` and `--version`.**
2. **Clear failures:** bad input should give a one-line message on stderr and a non-zero exit code, not a stack trace. A day with no free slots should be a clear, successful result.
3. **A README:** cover the install command, one example with real output, where the busy times come from, the options, and how time zones and working hours are handled. Those last two are where users are most likely to be surprised.
4. **A `LICENSE` file.**
5. **A few tests:** an empty day, a full day, overlapping and back-to-back events, and a daylight saving change.

**Final check before publishing**

Test the packed file, because that's what people will install:
```sh
npm run build
npm pack                 # check the file list it prints
npm install -g ./free-slots-0.1.0.tgz
cd /tmp && free-slots --help && free-slots
```
This catches a missing shebang, an incomplete `files` list and misplaced dependencies. Then tag the version and run `npm publish`.

A changelog, automated releases, Homebrew and shell completions can all wait until after the first release.

If you point me to the project's directory, I can check it against this list and fill in what's missing.
