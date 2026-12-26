# A skill, pack or plugin from outside

Read this before you install, copy or update one. An install is one command and looks like reading, and yet a stranger's code
can then run in every session.

**A skill comes in by two ways only:** written here, or put in by the installer (`skills add`, run by `pnpx`, `pnpm` or `npx`). Anything copied in
otherwise is removed, or installed properly: a copy goes its own way and gets no updates.

- Where the vendor publishes it as an official plugin or connector, each contributor installs that. No copy is tracked, and the
  contributor pages list it.
- An installed skill stays in the installer's own folders, and is not patched here. A fault goes to those who publish it.

## The security review comes first

**Let nothing in from outside before a recorded security review of what in it can run:** by installer, by copy, as a plugin or
by a moved pin, and also when the human engineer asks for it in the middle of a session.

1. **List what can run:** hooks, scripts, install steps, and whatever starts with a session.
2. **Say of each** what runs, when, with what permissions and network, and how it could inject, leak, persist or bring in more.
3. **Name the source, the exact commit and the licence.**
4. **For Markdown alone,** record that nothing runs. That record is the review.
5. **Record whether the description can be used.** A session chooses by it.

What runs by itself is let in only if the review found it safe at that commit. Prefer content that runs nothing.

**When a pin moves,** review again what can run and has changed, and with it an older pack that never had a review.

**Outside this** stand our own skills, and plugins from the official marketplace of the harness's maker. Those are neither
reviewed nor pinned, since their updates carry the security fixes.
