# Smoke checks

A smoke check is a test of broad user behaviour on the shipped form. It is a script that a CI task runs, and never a test-runner file. It calls the built thing exactly as production does: plain `node`, the installed command, the deployed address. The other levels mostly run source through a loader, so they miss faults that exist only in the built form: an import without its ending, a lost executable bit, a file left out of the package.

**Every built binary has at least one, and a new one lands with it in the same pull request.** Older binaries without one are recorded debt.

| What is shipped         | The least that its smoke check proves                                                                                                                                                                                                                                                                          |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A command**           | The built entry file exists, may be executed and has its shebang. A cold start under plain `node` loads every module. `--help` exits 0 with usage on stdout. A wrong flag exits other than 0, with guidance on stderr and no stack trace. What a user does with it, in broad steps, gives the asserted results |
| **A server**            | A cold start from the built form reports ready. Its health or first answer works. What a user does over its protocol, in broad steps, gives the asserted results. SIGTERM ends it cleanly                                                                                                                      |
| **A published package** | The packed form is installed in an empty project and imported under plain `node`: every fixed key of `exports`, and one real path for each pattern. Then what a consumer does with it gives the asserted results. An import from `dist` proves the build only, and not the package                             |

## Its limits

- **It builds nothing and changes no code.** It reads what a separate step built, and if that is missing it fails and names the step. A repair in a smoke check once emptied a checkout's dependencies.
- **It starts the fewest processes that it needs,** and has a small proof of itself.
- **Ready and finished are shown by events,** such as an exit code, a line or an answer, and never by elapsed time. A harness's timeout is no assertion.
- **It stays broad.** Move a detailed assertion down to a unit or integration test.
- **It is reachable from a task that CI runs.** One that nothing runs is the worse defect. If you change its file ending, change the runner's pattern in the same commit.
- **It asserts our own messages,** and never a library's.
