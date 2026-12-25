Call it **`src/checkout/checkout.integration.test.ts`**.

It is an integration test because it runs the basket and the price rules together in one process, with no network. Under this convention, `*.unit.test.ts` is for a single pure function, and both kinds sit beside the code. The name decides what runs, so neither `.spec.ts` nor a bare `.test.ts` will do.

I couldn't check your actual set-up. The working directory (`<workspace>`) looks empty: I found no checkout file, `package.json`, `tsconfig` or runner config. Nothing has been moved.

**What has to change with it**
- **Relative imports in the test:** for example, `../src/checkout/basket` becomes `./basket`, and `../src/pricing/rules` becomes `../pricing/rules`. Path aliases stay as they are.

**What to check, and change only if needed**
- **Runner config:** `include` or `testMatch` must match `src/**/*.integration.test.ts`. If it only covers `tests/**` or `*.spec.ts`, the test can silently stop running.
- **Scripts and CI:** look for `tests/` paths or `.spec` filters, and make sure a CI task runs integration tests.
- **Build config:** the test now sits under `src/`, so exclude `**/*.test.ts` from the production build, but keep it type-checked and linted.
- **The test itself:** "no network" isn't quite enough. It also shouldn't touch files, environment variables, real or faked timers, or mocked modules. Pass any fakes in as arguments.
- **Unit tests:** the basket and the price rules each still need their own. This test only proves that they work together.

The checkout code shouldn't need to change if the test already meets those rules. After the move, run the normal test command and confirm the new filename appears with the same number of tests as before. A green run alone could mean it wasn't picked up.

If you point me to the right project directory, I can check the config and give you the exact edits.
