---
name: oak-visual-verification
description: Produce and read rendered proof (screenshots, focus renders, DOM facts) for a verdict on visual work. Use before claiming a surface renders right, before and after curing a visual defect, after placement or order changes, and before calling it done.
---

<!-- Generated from `.agent/skills/domain-craft/ui-design/visual-verification/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Visual Verification

## Applicability

Produce and read rendered proof (screenshots, focus-state renders, DOM-fact echoes) for any verdict on visual work — layout, rendering, theming, or interaction behaviour. Use before claiming a visual surface renders correctly, before and after curing a visual defect, after placement or order changes, and before telling the owner a visual deliverable is done. Runs the design-showcase visual probe.

A verdict on visual design work without visual proof is at best
insufficient, and at worst wrong, without value and misleading. With no
rendered picture there is no verdict: say what is proven and what is not.
The decisions are PDR-138 and, in the design register, DDR-011.

## When this skill fires

- You are about to claim anything about a visual surface: layout,
  rendering, theming, focus/interaction behaviour, "no regression".
- You are curing a visual defect (red proof first, green proof after).
- You changed anything that owns placement or order (grid areas, region
  markers, order-affecting CSS) — full-page render afterwards.
- You are about to tell the owner a visual deliverable is done.
- You begin, or review, work that is to match something: a page against a
  design export, a component against a mock.

## Work that is to match something

1. **Render the thing itself and look at it before you build.** Its
   description and its source read like the thing and are not it. From
   those alone you can build a whole window, with every gate green, beside a
   finished product that nobody has opened.
2. **Capture both at the canonical widths,** and at no other, with
   Playwright as the usual instrument (OCE: DDR-009, and
   `demos/oak-design-showcase/tools/measurement-widths.ts`).
3. **Compare from the first piece of work that can be built,** not only at
   the end.
4. **Always look at the two images side by side.** Markup and computed
   values only help to find the place: they can agree almost wholly
   while the pictures do not.
5. **Cite the capture in each claim that it matches.** Without one the
   claim counts as not made, in review too. Each pair has a reference or a
   stated exemption.

## Show it to the human engineer

Open the rendered page in their browser at each step worth a look, from the skeleton on and never first when it is
done, and tell them what to look at. A path, a description or a copy that only agents see is not shown. Say what
changed for a viewer, with no code names, bundle numbers or parts of a ledger. Otherwise the wrong thing is built
through many rounds among agents, and they see it last.

## The instrument

The instrument is the host's. It produces the rendered proof: a route at a
viewport, a focus-state render where the claim is about interaction, and
the DOM-fact echo beside it.

OCE: the design showcase hosts the probe (first host; the pattern ports per
workspace):

```bash
# from the repository root: build the artefact under proof, with the packages it uses
pnpm exec turbo run build --filter=@oaknational/oak-design-showcase
# print this worktree's <port>: run with no arguments, the probe gives its usage and exits 1
pnpm --filter @oaknational/oak-design-showcase tool:visual-probe
cd demos/oak-design-showcase
pnpm exec next start -p <port>  # serve it — separate terminal, stays up
```

```bash
# then, against that same origin, the probe's default:
pnpm --filter @oaknational/oak-design-showcase tool:visual-probe \
  --route /identity-switchboard --tabs 1
```

- The default origin is the workspace's deterministic per-worktree port
  (`tools/showcase-origin.ts`); pass `--origin` to probe a preview
  deployment instead. The probe never starts or stops servers.
- `--route` repeats; `--viewport 320x900` for narrow proofs (DDR-009
  canonical widths make renders comparable); `--full-page` for layout
  and composition claims; `--tabs <n>` presses Tab n times, captures the
  focus-state render, and echoes `document.activeElement` in-band.
- Artefacts default to a session temp directory. The render line on
  stdout names the route and artefact path; with `--tabs`, a second line
  adds the DOM-fact echo and the focus-state artefact path.

## Reading the proof

1. **Read the image first-hand** (the Read tool renders PNGs). A green
   suite tick is an invariant check, not a read; the verdict needs your
   eyes on the pixels.
2. **Interaction claims need the state visible on the pixels** — a focus
   ring, a revealed skip link, an opened control — AND the DOM-fact echo
   agreeing. Pixels without the fact, or the fact without pixels, is
   half a proof.
3. **Cure pairs**: capture red BEFORE touching the code (a Playwright
   failure screenshot from a red cell also serves), green after, same
   route and viewport, so the pair differs only in the claim.
4. **Proof is regenerated, never archived** (PDR-138): artefacts stay in
   scratch space. What persists is the instrument, the record, and any
   suite cell that now guards the invariant.

## An artifact page on Claude.ai

Open it in full screen first, then walk the page. The small viewer inside
the conversation passes on no scrolling and no keys, so a check there stops
at the first screen. Mermaid labels lose their `<br/>` there: write spaces.

## An example: a page that the keyboard cannot reach

Every code gate can be green, and the rendered page beautiful, while thirty
presses of Tab focus nothing. The proof of the cure goes like this:

- **Red**: the failure screenshot, with a trail of focus that reads `outside`
  at every press.
- **Green**: `--tabs 1` renders the focus ring on the page's first control, and
  the DOM-fact echo names that same control.
- **Layout**: a `--full-page` render, where the cure also changed placement,
  such as the row of a `data-region`.

The suite cells added with the cure then guard the whole class in CI. The probe
proves the specific claim at the moment of the verdict.
