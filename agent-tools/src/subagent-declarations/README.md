# Sub-agent declarations

A canonical sub-agent template under `.agent/sub-agents/templates/` declares what its adapters
carry in its frontmatter: its `description`, the platforms that carry an adapter, and per
platform only what deviates from the estate's standard adapter body (`.agent/sub-agents/README.md`
§Declarations). The declaration is the one source for the Claude and Codex adapters
and the `[agents."<name>"]` tail of `.codex/config.toml`: `pnpm
portability:fix` renders them from it and `pnpm portability:check` recomputes them byte for
byte, so none is ever edited by hand. This module owns the declaration shape, its reader and
the renderers; the validator leg and its drift check live in `validators/portability/`.

- [`subagent-declaration.ts`](subagent-declaration.ts) — the closed declaration shape: a
  ROLE (one description, per-platform deviations) or a FAN-OUT (`variants`, each an adapter
  in its own name, written out in full or extending another);
  [`variant-schema.ts`](variant-schema.ts) what a template writes for one variant, and
  [`variant-extension.ts`](variant-extension.ts) the step that makes an extending one whole, so
  no reader of a declaration sees the difference; [`claude-fields.ts`](claude-fields.ts) the Claude
  block and the combinations it refuses (`tools: none`, `body: system-prompt`);
  [`hook-fields.ts`](hook-fields.ts) the hooks that a Claude adapter registers, and their form there;
  [`declaration-scalars.ts`](declaration-scalars.ts) the platform enum, the one-line scalar
  and the prose fields; [`template-name.ts`](template-name.ts) the name a path can carry.
- [`capabilities.ts`](capabilities.ts) — the four capability tiers a declaration may name in
  place of a platform model (`frontier`, `strong`, `medium`, `light`), and the strict parser of
  `.agent/sub-agents/capabilities.json`, which gives each tier its model on each platform; the
  renderer writes a declared tier's model on every adapter the declaration renders. The
  generator reads the map on every run, whether or not a declaration names a tier, so an estate
  that adopts these declarations keeps a `capabilities.json` that maps every tier on every
  platform; without it `pnpm portability:check` and `pnpm portability:fix` refuse.
- [`zod-issue.ts`](zod-issue.ts) — the wording of a schema refusal: its first issue with the
  dotted path of the offending key, shared by the map's parser and the declaration's.
- [`read-subagent-declaration.ts`](read-subagent-declaration.ts) reads the block at a
  template's head as YAML, sharing only the fence line with
  [`../rule-declarations/frontmatter-lines.ts`](../rule-declarations/frontmatter-lines.ts);
  [`system-prompt-block.ts`](system-prompt-block.ts) takes the template's `## System prompt`
  blockquote for a Claude adapter whose body is that block rather than the pointer.
- [`adapter-defaults.ts`](adapter-defaults.ts), [`standard-adapter-body.ts`](standard-adapter-body.ts)
  — the fields a role fills when it declares none, and the measured standard body (the title,
  the pre-pointer line on both platforms, how to read the template and what to read again after a compaction, how long a subagent of its type runs, the closing prose) a declaration deviates from,
  and the shell lines every pointer adapter carries when its agent has a shell, unless its
  template holds its own (`shellLines: template`). The limit of each type comes from
  [`../claude/subagent-limits/settings.ts`](../claude/subagent-limits/settings.ts), which the hook
  on subagent limits reads too; `lead-coordinator`, only ever a main session, is given none;
  [`adapter-spec.ts`](adapter-spec.ts) writes the pointer paragraphs and reduces a role or a
  variant to what one adapter renders
  from and names the surfaces.
- [`render-subagent-adapters.ts`](render-subagent-adapters.ts) — the Claude
  adapters as pure functions of the declarations, composing
  [`render-codex-adapter.ts`](render-codex-adapter.ts) (the TOML form and the values it cannot
  carry verbatim);
  [`render-codex-registry.ts`](render-codex-registry.ts) renders the registry's blocks after
  its hand-kept head and refuses a foreign line in the tail; [`yaml-scalar.ts`](yaml-scalar.ts)
  writes each scalar in the form the estate's formatter keeps.
- [`declared-adapters.ts`](declared-adapters.ts) — the adapters the declarations render, each
  with the platforms it names, read from the tree for the health probe's adapter parity
  (`core/health-probe-parity.ts`), so the probe and the leg share one truth.

The portability validator's `subagent-projection-validation.ts` wires the renderers into
`portability:check` and `portability:fix` over the shared drift check
([`validators/portability/projection-drift.ts`](../validators/portability/projection-drift.ts));
`subagent-registry-surface.ts` reads the registry and splits its kept head. A host arriving
with hand-kept adapters writes each template's declaration from what its adapters say, then
lets the generator take the surfaces over; the running estate never derives a declaration
from the adapters (`pnpm subagents:check` still reads and validates them).
