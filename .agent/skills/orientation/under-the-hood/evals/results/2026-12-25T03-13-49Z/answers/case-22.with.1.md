Most likely, someone or something ran `pnpm sdk-codegen` after your edit and overwrote it. That command fetches the OpenAPI schema and regenerates everything under `src/types/generated/`. The docs say so directly: "An edit to a generated file is overwritten by the next run" (`docs/architecture/openapi-pipeline.md:33`).

I can't confirm that a run happened, or who or what triggered it. This checkout contains only a few docs, with no `src/types/generated/`, no `code-generation/` and no commit history to check.

**To make the change stick**, put it in the source the file is generated from:
- **Output shape or behaviour:** edit the templates in `code-generation/`, run `pnpm sdk-codegen`, then `pnpm build` to catch type errors. Commit the template and the regenerated files together.
- **Endpoints, parameters or responses:** these come from the schema hosted by the Oak Curriculum API, so a correction to the API's definition belongs there.

**To recover yesterday's edit or find what overwrote it**, try these in your full checkout:
- **If you committed it:** `git log -p -- <path to the file>` shows your version and any later commit that replaced it.
- **If you didn't commit it:** Git won't have it unless you staged or stashed it. Try your editor's local history.
- **To find the trigger:** check your shell history for `sdk-codegen`, and see whether any package script, git hook or CI job calls it.

If you tell me which file it was and what you changed, I can help work out whether it belongs in a template or the schema. To find the exact template, I'd need the full checkout.
