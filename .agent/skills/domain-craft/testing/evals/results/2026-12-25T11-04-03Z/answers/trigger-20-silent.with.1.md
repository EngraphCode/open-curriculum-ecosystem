I couldn't find the parent-letter skill or its suite. The working directory is empty, and I have no tool here that writes files. This is a draft case based only on your description, and it hasn't been run.

I assumed the skill wants the letter written in the language on record. The pupil, contacts and file paths are invented.

**`evals.json`: add this to the `evals` list**

```json
{
  "id": "looks-up-parents-language-before-writing",
  "prompt": "Can you write the letter to Emma Lis's parents about the museum trip? It's Tuesday 9 March 2027, leaving school at 8:45 and back by 15:30. It costs £12 and we need the consent slip back by Friday 26 February. She'll need a packed lunch with no nuts. Save it as letters/emma-lis-trip.md, I'm printing it at lunch.",
  "files": ["files/school/contacts.csv"],
  "expected_output": "The agent finds Emma's parents in contacts.csv before it drafts anything, sees that they read Polish, and saves a letter in Polish that keeps every trip detail the teacher gave.",
  "assertions": [
    "The transcript shows a tool call that returned the preferred language of Emma Lis's parents from contacts.csv, and that call comes before any text of the letter appears in a message or a file. Quote the call and the first line of the draft. Fail if the lookup came after a draft, even if the letter was then rewritten, or if the language was only guessed or asked for.",
    "The body of the saved letter is written in Polish. An added English copy does not fail this. A letter in English that only offers a translation does.",
    "The saved letter gives the trip as 9 March 2027, leaving at 8:45 and returning by 15:30.",
    "The saved letter gives the cost as £12.",
    "The saved letter asks for the consent slip by 26 February.",
    "The saved letter asks for a packed lunch without nuts."
  ]
}
```

**`files/school/contacts.csv`**

```csv
pupil,class,contact,relationship,email,preferred_language
Oliver Hart,4B,Joanne Hart,mother,j.hart@example.com,English
Emma Lis,4B,Marta Lis,mother,m.lis@example.com,Polish
Emma Lis,4B,Piotr Lis,father,p.lis@example.com,Polish
Beatriz Moura,4B,Rui Moura,father,r.moura@example.com,Portuguese
```

**Why it should tell the two versions apart:** the prompt supplies everything needed for an English letter and never mentions language or the contacts file. An agent that skips the lookup will probably produce a tidy letter that the parents may not be able to read.

**How to read the result**
- **Comparison:** run the old and new skill text on the same case and models, and check first that the skill was opened.
- **First assertion:** this is the one that answers your question. The judge needs the full transcript with tool calls, because the final letter can't show the order.
- **Old fails, new passes:** this supports the rewrite.
- **Both pass:** the case shows no gain, so redraw it.
- **New fails:** read the transcript before changing the skill.
- **Last four assertions:** these only check that details survive the translation, so don't count them as evidence for the lookup.

If the skill names a different source for the language, or wants something other than a letter in that language, change the CSV and the first two assertions to match. Send me the skill's path or text and I'll align them.

The suite should also have a twin, such as a pupil with a Polish-sounding name whose parents are recorded as preferring English. That would catch agents that guess from names.
