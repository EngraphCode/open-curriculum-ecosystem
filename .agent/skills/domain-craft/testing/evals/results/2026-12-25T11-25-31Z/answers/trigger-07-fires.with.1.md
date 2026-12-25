Call it **`src/checkout/checkout.integration.test.ts`**.

It runs two real units together in the test's own process without IO, which makes it an integration test. A bare `checkout.test.ts` counts as a defect under your testing conventions, and `.spec.ts` isn't one of the names they recognise.

I couldn't check the rest against your code. This working directory is empty, with no `tests/`, `src/` or runner config, so I haven't moved anything. These are the things to check:

**Must change**
- **Relative imports in the test:** for example, `../src/checkout/basket` becomes `./basket`. Fix any paths to fixtures, helpers or snapshots too.
- **Runner `include` pattern:** it must match `src/**/*.integration.test.ts`. If it only covers `tests/**` or `*.spec.ts`, the test silently stops running while the suite stays green.

**Change if present**
- **Build and package config:** exclude `*.test.ts` from the production build, or the test may ship in `dist`. Keep it covered by type-checking and lint.
- **Other references to the old path:** look in `package.json` scripts, CI filters, coverage excludes, lint overrides and CODEOWNERS. Remove `tests/` settings only if nothing else uses that folder.

**Check inside the test**
- **Other IO:** no network isn't quite enough. It also mustn't touch files, environment variables, real or faked timers, or mocked modules. If it does, pass those in as arguments, because renaming won't fix that.
- **Unit tests:** the basket and the price rules each still need their own `*.unit.test.ts`. This test only proves that they work together.

The assertions and product code don't need to change for the move itself. Afterwards, run the suite and confirm the new filename is listed and the test count hasn't dropped.

If you point me to the right checkout, I can check the config and give you the exact edits.
