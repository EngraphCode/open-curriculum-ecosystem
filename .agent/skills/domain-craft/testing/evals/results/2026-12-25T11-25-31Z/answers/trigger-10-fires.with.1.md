**A smoke check of the built command, run by CI, has to be there before people install it.** Unit tests usually run the source, so they can miss faults that exist only in the shipped form, such as a broken import, a missing executable bit, or a file left out of the package.

I couldn't check what you already have: this directory is empty and `free-slots` appears nowhere in it. This list is therefore from your description, not your code.

**1. The smoke check**

This is a small script, separate from the test runner, that runs after the build and starts `dist/free-slots.js` as a user would. It should prove that:
- The file exists, is executable and starts with `#!/usr/bin/env node`.
- It starts cold under plain `node`, with every module loading.
- `--help` exits 0 and prints usage on stdout.
- An unknown flag exits non-zero, with guidance on stderr and no stack trace.
- A day with known bookings prints the right free slots.

The script shouldn't build anything. If `dist` is missing, it should fail and name the build step to run.

**2. The packaging, assuming you publish through npm**
- `package.json` needs `"bin": { "free-slots": "dist/free-slots.js" }`, a `files` list that includes `dist`, a version and an `engines.node` range.
- Anything needed at runtime belongs in `dependencies`, not `devDependencies`.
- In CI, run `npm pack`, install the tarball in an empty project, and run the smoke check against the installed `free-slots`. Running from `dist` proves the build, not the package.

**3. Unit tests for the slot logic**

If these don't exist yet, they also block release. Keep the calculation a pure function, with the bookings, working hours and date passed in. Cover:
- an empty day and a full day
- back-to-back and overlapping bookings
- bookings that cross the edge of the day
- days when the clocks change, if you handle time zones

**4. A short README**

Cover how to install it, one example with its output, where the bookings come from, and which time zone it uses.

I'd do the smoke check first, in the same pull request as the command. If you point me to the project, I can check it against this list and draft the script. For that I need to know where `free-slots` gets its bookings and which flags it takes.
