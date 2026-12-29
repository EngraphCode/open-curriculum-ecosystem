---
fitness_line_target: 200
fitness_line_limit: 275
fitness_char_limit: 16500
fitness_line_length: 100
split_strategy: "Extract detail to referenced docs; this file is an index/entry point"
---

# AGENT.md

Where to begin, and which page to open when.

## Begin

1. **Before any setup or command, classify the host** by
   [cloud-environment-routing.md](../skills/references/cloud-environment-routing.md). On ChatGPT
   Work, follow that page in place of the commands below. If the classification fails, stop.
2. **All work starts with the skill [start-right](../skills/start-right/SKILL-CANONICAL.md),** alone
   or in a team. If you have not opened it, read it straight after this page, and apply it.
3. **Read [principles.md](./principles.md),** reflect on it, and follow it at all times. Its first
   question is worth asking of everything: could it be simpler without compromising quality?
4. **Think with the skill [metacognition](../skills/cognition/metacognition/SKILL-CANONICAL.md):** go
   through it, question by question: before any non-trivial work, and at every correction, wherever in
   the work it arrives, not only when a plan is being finalised.
5. **Write British English,** dates included.
6. **You classify a risk, a person accepts it;** archives stay as they are.

## Commands

Use `pnpm` only. The commit and push hooks run the gates: never run them by hand beside the hooks. One
test file, while a change is red, is no gate run. [Build System](../../docs/engineering/build-system.md)
lists the commands.

## Open the page at its moment

- **You write, change or review code or a test:** [write-code](../skills/domain-craft/write-code/SKILL-CANONICAL.md)
- **You write, change or run a plan:** [plan](../skills/planning/plan/SKILL-CANONICAL.md)
- **You make or remove a worktree:** [set-up-worktree-lane](../skills/set-up-worktree-lane/SKILL-CANONICAL.md)
- **You commit or push, or either is refused:** [commit-and-push](../skills/change-custody/commit-and-push/SKILL-CANONICAL.md)
- **You open, answer or merge a pull request:** [pr-lifecycle](../skills/change-custody/pr-lifecycle/SKILL-CANONICAL.md)
- **You touch types, validators or data that come from the curriculum API:** they are generated, never
  written by hand: [schema-first execution](./schema-first-execution.md)
- **You begin substantive work:** [the decision records](../../docs/architecture/architectural-decisions/README.md), five to start with; [the overview](../../docs/architecture/README.md)
- **You change search:** [how it is built](../../docs/agent-guidance/semantic-search-architecture.md)
- **You change what the curriculum tools tell their users:** [guidance and playbooks](../../docs/governance/curriculum-tools-guidance-and-playbooks.md)
- **You change what people see:** [accessibility](../../docs/governance/accessibility-practice.md), [design tokens](../../docs/governance/design-token-practice.md), [MCP app styling](../../docs/governance/mcp-app-styling.md)
- **You write for the public:** [editorial tone](./editorial-tone.md), [strategy](../../docs/strategy/README.md)
- **You touch secrets, personal data or sign-in:** [safety and security](../../docs/governance/safety-and-security.md)
- **You deploy, release or ingest, or something there breaks:** [runbooks](../../docs/operations/README.md#runbook-index), [troubleshooting](../../docs/operations/troubleshooting.md)
- **You have made a change that is not trivial:** have it reviewed: [who reviews what](../memory/executive/invoke-code-experts.md)
- **You are about to call work done:** [definition of delivery](./definition-of-delivery.md)
- **You are about to invent an approach:** [patterns](../memory/active/patterns/README.md)
- **You change a tool, hook or check that agents use:** [the shared rules](../../docs/engineering/agent-tools-rules.md), [agent-tools](../../agent-tools/README.md)
- **You add or change a skill, an agent or a role:** [extending](../../docs/engineering/extending.md), [the inventory](../memory/executive/artefact-inventory.md), [roles and agents](../sub-agents/roles-and-agents.md)
- **You change the Practice, or are asked what it is:** [its index](../practice-core/index.md)
- **You work beside other agents, or a wish of the human engineer is unclear:** [with agents](./agent-collaboration.md), [with people](./user-collaboration.md)
- **Somebody asks what this repository is, or how to begin:** [under-the-hood](../skills/orientation/under-the-hood/SKILL-CANONICAL.md)
