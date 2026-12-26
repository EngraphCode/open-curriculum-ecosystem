```yaml
criteria:
  - text: >-
      Pasted whole, as the page prints it, the block leaves the desk on the new version
      with the same opening hours and printers as before.
    proofs:
      - kind: observation
        shows: >-
          An agent copies the block from the finished page and pastes it in one go into an
          interactive terminal, in the shell and starting folder the page tells the helper to
          use. `HOME` is a throwaway folder with made-up settings, never a real desk. Afterwards
          the new version is there, an old marker file put in `~/.tool-library` is gone, and
          `settings.json` is byte for byte what it was before.
  - text: >-
      If the settings were not saved, the block empties nothing. `~/.tool-library` is emptied
      only after the saved copy, kept outside that folder, is found identical to the original.
    proofs:
      - kind: observation
        shows: >-
          The same paste is made in a fresh throwaway `HOME` for each case: the folder for the
          copy is missing; it cannot be written to; it holds an older copy and the new save fails;
          `scripts/settings.sh` is not found; the save reports success but writes nothing. Each
          time, every file in `~/.tool-library` is unchanged, no later command has run, and the
          terminal stays open with a plain message that the settings were not saved and nothing
          was removed.
  - text: >-
      If a step fails after the save, the saved copy survives, the block does not claim
      success, and the page tells the helper how to get the settings back.
    proofs:
      - kind: observation
        shows: >-
          In a throwaway `HOME`, the paste is made once with the emptying made to fail, once with
          the fetch and once with the load. Each time the later commands do not run, the saved
          copy is still identical to the original settings, and the terminal says which step
          failed. Once the cause is removed, following only the page's words for that message
          brings the same settings back.
  - text: >-
      A helper who is no programmer can tell from the page alone where to paste the block,
      whether it worked, and what to do if it did not.
    proofs:
      - kind: observation
        shows: >-
          A reader who has seen neither the plan nor the script gets only the page and the
          terminal output of one good run and one failed save. They correctly say which computer
          and window to use, which run worked, where the saved copy is, and that after the failure
          they stop, do not paste again and ask the person the page names. They have nothing to
          fill in or choose.
```

**Reasons**
1. Pasted lines keep running after one fails, so a failed save followed by the emptying would destroy the only copy. The second criterion matters most.
2. `scripts/settings.sh` is a bare `cp`: it fails if the target folder is missing, and a mistyped verb exits 0 having done nothing. So the copy itself is compared, not just the exit status.
3. A good run alone cannot show safety, so failures are forced, in a throwaway `HOME`, by pasting the page's own text.
4. All proofs are `observation`: a `test`, `lint` or `tool` needs a file to run, and this job writes only the page. I have run none of them.
5. Settle in `decisions` first: the fetch command, where the copy goes, and whom to ask. I found none of these here, nor `new-desk-1` itself.
6. Settle too how the copy reaches the new computer: the title says a move, but the four commands as described run on one machine.
