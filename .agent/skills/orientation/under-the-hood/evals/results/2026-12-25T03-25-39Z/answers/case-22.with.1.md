Most likely `pnpm sdk-codegen` ran after your edit and overwrote it. Everything under `src/types/generated/` is rebuilt from the OpenAPI schema, and `docs/architecture/openapi-pipeline.md:32-33` says an edit to a generated file is overwritten by the next run.

I can't confirm that's what happened here. This checkout has only docs, with no `src/types/generated/`, `code-generation/` or commit history, so I can't see what triggered a run or when.

**To make the change stick**, put it in the source:
- **Output shape or behaviour:** change the templates in `code-generation/`, run `pnpm sdk-codegen`, then `pnpm build`. Commit the template and the regenerated files together.
- **The API's own endpoints, parameters or responses:** these come from the schema, which is fetched from the Oak Curriculum API on each run, so the fix belongs there.

**To recover the edit or confirm the cause**, run these in your full checkout:
- `git log -p --all -- '*src/types/generated/<file>'` shows whether your edit was ever committed, and which commit replaced it.
- If it was never committed, try your editor's local history (Timeline in VS Code), as git probably won't have it.
- If you didn't run codegen yourself, check whether a build script, git hook or CI job calls `sdk-codegen`.

If you tell me which file it was and what you changed, I can help work out whether it belongs in a template or the schema. For the exact template edit, I'd need the full checkout.
