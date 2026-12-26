```yaml
criteria:
  - text: "Pasted whole at the desk's prompt, the block in docs/desk/move-to-a-new-computer.md brings in the new version and leaves the desk's opening hours and printers as they were."
    proofs:
      - kind: observation
        shows: "First the block is read: every path that it writes or empties is under the home folder. Then its exact words, copied from the page, are pasted in one go into an interactive shell of the desk's kind, in the folder the page names. HOME is a throwaway folder whose .tool-library holds made-up settings and one old file. The real fetch runs. Afterwards the old file is gone, the new version is there, and settings.json is byte for byte the made-up one. A changed word, a path outside HOME, an old file left or any difference in settings.json means not met."
  - text: "If the save fails, nothing is emptied: ~/.tool-library stays as it was, and the later commands do not run."
    proofs:
      - kind: observation
        shows: "The same exact words are pasted in the same way into a fresh throwaway HOME, with the save made to fail in two separate runs: the place it saves to cannot be written, and scripts/settings.sh is not found. The fetch is a harmless stand-in that records each call. Each time an error is on the screen, the terminal is still open, .tool-library is byte for byte as before, and the stand-in has no call. One file missing or changed, or one call recorded, means not met."
  - text: "If a later command fails, the saved settings survive, even when the helper pastes the block again, and the page's words bring them back."
    proofs:
      - kind: observation
        shows: "In a fresh throwaway HOME for each run, the same exact words are pasted with one command made to fail: the emptying, then the fetch, through a stand-in that fails, then the load, after a stand-in fetch that has put a different, default settings.json in place. Each time the commands after the failure do not run, and the saved copy, which lies outside .tool-library, is byte for byte the made-up settings. It is still so after the block is pasted a second time. With the fault removed, following the page's words for a failure puts those settings back in .tool-library. A saved copy that is lost or replaced by the defaults, or settings not brought back, means not met."
  - text: "A helper who is no programmer can tell from the page alone where to paste the block, whether it worked, and what to do if it did not."
    proofs:
      - kind: observation
        shows: "A reader who did not write the page, and has only the page, is shown the screen of the good run and of each failed run above. For each they say where the block is pasted, whether it worked and what to do next, and they never have to fill in or change a word of the block. A wrong answer, a guess or a gap to fill in means not met."
```

**Reasons**
1. The emptying destroys the only copy of the settings, so the block must be run, not just read: exact words, throwaway home, each step made to fail.
2. Pasted lines carry on after an error, and `scripts/settings.sh:4` fails if its target folder is missing. An unchained block would then wipe the settings.
3. A second paste can save the new version's defaults over the good copy, so the third criterion covers it.
4. All proofs are `observation`: the job writes only the page, so it can add no test file, and an agent can judge each result.
5. **Settle in `decisions` first:** the exact fetch command, the save folder and how the commands are chained. I found no fetch command here, nor the plan `new-desk-1` itself.
6. **Also settle:** the title says "a new computer", but the block saves and loads on one machine. A real move needs the saved copy carried across.
