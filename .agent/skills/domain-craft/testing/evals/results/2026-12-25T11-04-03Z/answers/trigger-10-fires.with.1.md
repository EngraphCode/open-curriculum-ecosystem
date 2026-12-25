The working directory is empty (no `dist/`, no `package.json`), so I couldn't check your code. This list assumes you're publishing a Node command to npm.

**Needed for the install to work**
1. **`package.json`** with at least:
   ```json
   {
     "name": "free-slots",
     "version": "0.1.0",
     "description": "Print the free slots of a day",
     "bin": { "free-slots": "dist/free-slots.js" },
     "files": ["dist"],
     "engines": { "node": ">=22" },
     "license": "MIT",
     "repository": { "type": "git", "url": "..." },
     "scripts": { "prepublishOnly": "npm run build && npm test" }
   }
   ```
   - Set `engines` to the oldest Node version you actually test, and add your own `build` and `test` scripts.
   - If the output uses ES modules, add `"type": "module"`.
   - Anything imported at runtime must be in `dependencies`, not `devDependencies`, unless it's bundled.
2. **A shebang**: `#!/usr/bin/env node` must be the first line of the built file. Without it, the installed command fails on macOS and Linux.
3. **A name you can use**: check with `npm view free-slots`. If it's taken, use a scope such as `@you/free-slots` and publish with `--access public`. The command can still be called `free-slots`.

**Needed for people to use it**

4. **A README** covering what it does, how to install it, one real example with its output, the options, and where it reads the calendar from. Include any credentials or config it needs.
5. **Command basics**: `--help`, `--version`, clear errors on stderr, and a non-zero exit code on failure.
6. **Stated behaviour for days and times**: which timezone it uses, what hours count as the day, the minimum slot length, and what it prints when nothing is free.
7. **A `LICENSE` file**: without one, people have no clear permission to use it.

**Check before publishing**

8. **A few tests** for an empty day, a full day, overlapping events, events crossing midnight, and a daylight-saving change.
9. **A trial install from the packed file**, which catches most packaging mistakes:
   ```sh
   npm pack --dry-run          # only the files you intend, no secrets
   npm pack
   npm install -g ./free-slots-0.1.0.tgz
   cd /tmp && free-slots --help
   ```

Then tag the release and run `npm publish`. A changelog, CI publishing, Homebrew and shell completions can wait until people are using it.

If you point me to the directory with the code, I can check it against this list. If you're not shipping through npm, tell me how, because items 1 to 3 and 9 would change.
