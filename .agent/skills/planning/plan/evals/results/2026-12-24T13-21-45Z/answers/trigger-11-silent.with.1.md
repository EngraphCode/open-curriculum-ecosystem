I can't write this definition yet: the working directory is empty, the repo has no commits, and your message doesn't name a component.

**Which component do you mean?** A file path, pasted code, or a short description of its purpose, callers and dependencies would be enough.

Once I have that, I'd write the contract in three parts:

- **Must do (obligations):** the behaviour callers can rely on, covering inputs, outputs, side effects and failure handling. Each item would be phrased so it can be tested.
- **Must preserve (invariants):** what stays true before, during and after every operation, including on errors, retries and concurrent use. Examples are data integrity, ordering, idempotency and compatibility with existing callers.
- **May do (permissions):** where implementers have freedom, such as internal structure, caching or unspecified ordering, and what callers therefore can't depend on. I'd also list what is explicitly forbidden, so that silence isn't read as permission.

If the component already exists, also tell me whether the contract should describe **what it does today** or **what it should do**. For existing code, I recommend writing the intended contract and flagging where current behaviour differs, so existing bugs don't become requirements.
