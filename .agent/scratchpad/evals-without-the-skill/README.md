# Evals without the skill

`run-without-skill.ts` runs the cases of one `evals.json` in sessions that have no skill, on `opus` unless another model is named, and keeps the
evidence as `skill-evals run` does. That command runs a suite with the skill, or on both sides at once, and never on the
side without it alone. The head of the script says how it is called. It needs `pnpm agent-tools:build` first, and it was
written for [the guards of the `plan` skill](../../skills/planning/plan/evals/guards/README.md).
