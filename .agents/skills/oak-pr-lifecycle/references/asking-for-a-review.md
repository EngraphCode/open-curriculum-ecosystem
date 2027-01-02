# PR Lifecycle: asking for a review

Part of [the `pr-lifecycle` skill](../SKILL.md). Read this before you ask for a review, post one, or review a pull request yourself.

## Review request policy

The owner: "There is no automatic requirement for a review, GitHub reviews are requested based on an assessment of risk, and where a review can happen locally instead it is carried out locally".

- **Each change to code is reviewed first-hand in its pull request before it merges,** however small. A review by another is what the next line weighs.
- **One review, where the change's complexity justifies one.** `merge-bot merge` refuses a pull request that nobody has reviewed unless a local review binds its head, or you give your reason for none with `--no-review-reason-file`, which it posts.
- **A local review** tells what our own agent reviewers found. They report to whoever is responsible for the work, who judges each finding and posts one review of the head in their own name, with `merge-bot pull-request local-review`: every finding that matters, who asked for changes, and what was decided and why. That is the one that `merge-bot merge` reads. Nobody asks a reviewer to change a verdict (`.agent/rules/ways-of-working.md`, "Feedback from agent reviewers").
  - Note the full id of the commit when a reading starts, and say which commit each reviewer read. `--commit` is the one that you read yourself, and never HEAD unread. `--reviewer` is your own name, and never a reviewer's. Quote nothing private from a report.
- **A vendor's review** (Copilot, Codex or another) is asked for only for a reason that you state when you ask. The owner: "only request co-pilot reviews or other agent reviews when you have a good reason, don't do it automatically, they are expensive".
  - A reason is a diff that you cannot account for first-hand: a vendor fact nobody read, a boundary or parser not tested red then green, a rule you wrote on premises you did not check, a shape you doubt.
  - Never a reason: a push between, a pure sync, a push you have read and tested, or the passing of a round.
  - Ask on the last head of a batch, at most once for each push that answers a review: Copilot with `merge-bot pull-request request-review --pr <n>`, Codex with an `@codex review` comment as the bot.
  - The request counts once the pull request's timeline shows it, which can take a minute: do not merge before that. The answer of the call and the list of requested reviewers prove nothing. Make the same request at most twice.
- **No review is a clean one because it is silent.** A notice of a quota, a spend limit or too many files is no review and no gate. A reviewer silent on every pull request is down: say so once, and do not shape pull requests around it.
- This policy binds reviews on the pull request. Our own expert sub-agents follow the reviewer catalogue, `.agent/memory/executive/invoke-code-experts.md`.

## When you review

**A review under a person's name is that person's to give,** in any state. Yours goes out as the bot, as [the bot's page](../../../../.agent/reference/merge-bot.md#agent-actions-run-as-the-bot--attribution-by-identity) says. Every other write there goes out as the bot too, but for a request to Copilot where [the bot's page](../../../../.agent/reference/merge-bot.md) records that the bot's own request does not register, and for the ChatGPT Work cloud.

- **Review first-hand,** and say in the review that an agent wrote it, and which. It clears no gate that waits for a person's approval: where one is needed, ask that person for it and wait.
- **The account that opened a pull request can neither approve it nor ask for changes on it.** Where that is the bot's, its review is a comment. An approval then needs another account: send that case on, and do not work round it.
- **Every change to code is reviewed first-hand in its pull request before it merges,** however small it is. A local reviewer's counts, and the author's own check does not. `--no-review-reason-file` is for a change that holds no code.
- **Call a maintainer's account a person's,** and never "a bot", though agents may write through it. Weigh what a review there says on its merits.
- **A request to review a private recording** gives its path, size, hash, times, the version of the tool and the shape of the command, and never its content. Whoever asks for the content is sent to your Coordinator.

Derive what changed from the diff first, and hold the description against it: one that undersells its diff is a finding. The records of a review land on that pull request's branch, never on a contributor's fork, brought level with the default branch in the same push if it is behind. On a fork, or where you cannot push, post review comments and one signed comment. The owner: "I never wanted the review in a separate PR". One of its own needs the owner's word.
