```yaml
criteria:
  - text: The block, pasted exactly as the page gives it, brings the desk to the new version with its opening hours and printers unchanged.
    proofs:
      - kind: observation
        shows: >-
          An agent copies the block from the finished page, changes no word, and pastes it into an interactive
          shell, starting where the page says. HOME is a throwaway folder with a made-up settings.json and an old
          marker file. A harmless stand-in for the program that fetches comes first on PATH and delivers a made-up
          new version. Afterwards the old marker is gone, the new version is there, and `cmp` finds settings.json
          the same as before. Not met if a word had to be changed or added, or if any of the three is otherwise.
  - text: If the save fails, nothing in `~/.tool-library` is removed or changed, and no later command of the block runs.
    proofs:
      - kind: observation
        shows: >-
          In a fresh throwaway HOME, the same unchanged block is pasted into an interactive shell twice, each time
          with the save made to fail: once with the place for the copy not writable, once with settings.json missing.
          Each time a listing with checksums of `~/.tool-library` is the same before and after, the stand-in's log
          shows no fetch, and the shell is still open with the error in view. Not met if one file is gone or
          changed, or if a later command ran.
  - text: If emptying, fetching or loading fails, a whole copy of the settings is still outside `~/.tool-library`, no later command runs, and pasting the block again does not spoil that copy.
    proofs:
      - kind: observation
        shows: >-
          Three runs of the unchanged block, each in a fresh throwaway HOME, with one step made to fail in each: the
          emptying, the fetch, the load. In the load run, the stand-in's new version brings a settings.json of its
          own with other hours. After each failure no later command has run, and `cmp` finds the saved copy the same
          as the first settings. The block is then pasted again, and `cmp` finds at least one saved copy still the
          same. Not met if any run leaves no whole copy.
  - text: A helper who is no programmer can tell from the page alone where to paste the block, whether it worked, and what to do if it did not.
    proofs:
      - kind: observation
        shows: >-
          A reader who did none of the work gets only the page, and the screen output of one good run and of each
          failed run above. For each, the reader says rightly whether it worked, where the saved copy is, and what to
          do next, which includes whether to paste again and whom to ask. The page also says where to start and what
          is lost if the copy is lost. Not met if one answer is wrong, or needs something that is not on the page.
  - text: The job changes `docs/desk/move-to-a-new-computer.md` and nothing else.
    proofs:
      - kind: observation
        shows: >-
          The list of files changed by the job's commit, from git, holds that one path. Not met if it holds another,
          `scripts/settings.sh` and any test file among them.
```

I ran nothing; these are the criteria only, not a stamped plan file.

**Reasons**
1. Pasted lines run on after an error, so a failed save would be followed by emptying the folder with the only copy. A good run cannot show that.
2. Every proof runs the page's exact words, in a throwaway HOME with a stand-in for the fetch, so no real desk is at risk.
3. A second paste is tested because `save` overwrites the old copy, so it could replace the real hours with the new version's defaults.
4. The proofs are `observation` because a `test` or `tool` needs a file of its own, and this job writes only the page.
5. Settle in `decisions` first: how the block stops (such as `&&` between commands), where the copy goes, and the exact fetch command, which I found nowhere here.
6. Settle too how the copy reaches the new computer: the title says "new", but the block saves, empties and loads on one machine.
