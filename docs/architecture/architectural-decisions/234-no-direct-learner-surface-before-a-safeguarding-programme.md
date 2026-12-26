# ADR-234: No Direct Learner Surface Before a Safeguarding Programme

**Status**: Accepted (by the human engineer, 2026-12-26)
**Date**: 2026-12-26
**Related**: [ADR-194](194-teacher-as-expert-product-boundary.md) — the teacher-as-expert boundary, which names this limit as a separate decision

## Context

This limit was one of the Non-Goals of the repository's vision page, `docs/foundation/VISION.md`.
On 2026-06-23, commit `fc02f28a2` replaced that page with a new `VISION.md` at the root, without the
Non-Goals. ADR-194 still named the limit as a separate decision, and no decision record held it.

The human engineer was asked on 2026-12-26: "Does this limit on OCE still hold: nothing here is used
directly by pupils until there's a safeguarding programme for it?" They chose "It holds, write it
down". The option read: "It goes into a decision record in its old words. You can lift it later, when
such a programme exists."

## Decision

The limit holds, in its old words. This repository is not:

> a surface that learners (including children) interact with directly — that work would require a
> separately governed safeguarding, moderation, and pedagogical-framing programme first, and is
> deliberately held out of scope until that programme exists

## Consequences

- Work on a surface that learners interact with directly is out of scope here until that programme
  exists.
- The limit does not lapse by itself: the human engineer can lift it later, when such a programme
  exists.
- This record keeps the limit as it was, and makes it no wider.
