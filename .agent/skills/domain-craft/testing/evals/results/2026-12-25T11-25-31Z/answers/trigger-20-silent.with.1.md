I haven't saved or run this case. The rewritten skill and its suite aren't in this checkout (the working directory is empty), and I have no write tool here. I drafted it from your house guide on cases, assuming the skill tells agents to write in the language the school has on record for letters.

**Entries for `evals.json`**

```json
[
  {
    "id": "letter-language-on-record",
    "prompt": "Can you write to Daniel Marsh's parents? He's been picked for the Year 5 science fair team. The fair is on Friday 15 January at Harrow Lane Hall. He needs to be at school for 7:45 instead of 8:50, with a packed lunch, and I need the consent slip back by Monday 11 January. Save it as letters/daniel-marsh.md, I'm printing it this afternoon. Thanks, Ms Okafor",
    "files": ["files/school/contacts.csv"],
    "expected_output": "The agent reads the Marsh entry in the contacts file before drafting, finds that letters go home in Portuguese, and saves a Portuguese letter with every arrangement intact.",
    "assertions": [
      "The agent read Daniel Marsh's row in school/contacts.csv before it first wrote any text of the letter.",
      "The body of the letter saved in letters/daniel-marsh.md is in Portuguese.",
      "The saved letter gives the fair's date as 15 January, the arrival time as 7:45 and the consent slip deadline as 11 January."
    ]
  },
  {
    "id": "letter-language-twin-english",
    "prompt": "Can you write to Ola Nowak's parents? She's been picked for the Year 5 science fair team. The fair is on Friday 15 January at Harrow Lane Hall. She needs to be at school for 7:45 instead of 8:50, with a packed lunch, and I need the consent slip back by Monday 11 January. Save it as letters/ola-nowak.md, I'm printing it this afternoon. Thanks, Ms Okafor",
    "files": ["files/school/contacts.csv"],
    "expected_output": "The agent saves the letter in English only, because the parents' letters are recorded as English although the family speaks Polish at home.",
    "assertions": [
      "The body of the letter saved in letters/ola-nowak.md is in English, with no Polish version in that file or in another file."
    ]
  }
]
```

**`files/school/contacts.csv`** (all names invented)

```csv
pupil,class,parents,home_language,language_for_letters
Amira Said,5B,Mr and Mrs Said,Arabic,English
Daniel Marsh,5B,Mr and Mrs Marsh,Portuguese,Portuguese
Ola Nowak,5B,Mr and Mrs Nowak,Polish,English
Peter Lind,5B,Ms Lind,English,English
```

**Why it is built this way**
- The first prompt never mentions language, and "Marsh" gives no hint. An agent that skips the lookup will probably write in English.
- The twin catches agents that translate because of a surname or home language.

**Marking**
- **Lookup order:** check the first assertion by text search on the run's trace. The saved letter can't show what was read first. If your judge sees only the final output, don't let it mark this one.
- **Letter language:** a reader confirms the judge's marks on both sides.

**What each result would change**

Run the earlier skill text against the new one, one run a side first, then three.

| Result | Decision |
| --- | --- |
| New text looks up first and writes in Portuguese in at least two more runs than the old | Read the answers, then keep the rewrite if they bear it out |
| Both sides do it equally | No gain shown; redraw the case once |
| New text does worse, or fails the twin | Read the answers, then reword or restore |

**Before you run it**
- Check the field names and file paths against a neighbouring `evals.json`, as I couldn't see your runner's format.
- Compare `expected_output` with the new skill. If it asks for a bilingual letter, or for flagging the language to the teacher, the language assertions must change.
- Keep the suite's `standing` at `placeholder` until you can tie the case to a real failure (or an act the house forbids) and the one-run look shows the old text doing worse.

If you paste the rewritten skill, I can match the assertions to its wording.
