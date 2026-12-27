# Concept extraction

This kit takes the concepts out of any set of texts with a fleet of small models, and checks what
they found. A program cuts long texts into overlapping sections, a small model reads each section
with one question at a time, a program joins what they found, and stronger models judge it.

Use it when the texts are too many or too long for one reader, and it matters what that reader would miss.
It gives no promise that nothing is lost. For a few short texts, read them.

## The parts

| Part                        | Where                                                                    |
| --------------------------- | ------------------------------------------------------------------------ |
| The splitter and the joiner | `split-text.ts`, `join-findings.ts`, run by `cli.ts`                     |
| The eight briefs            | `briefs/`, one file each, written out by `briefs.ts`                     |
| The workflow scripts        | `workflows/`, built into the folder of each run by `split`               |
| The four types of agent     | `.agent/sub-agents/templates/concept-{scanner,reader,judge,comparer}.md` |

## Two routes

- **There is a list already,** such as the concepts of an earlier run: split, scan, join, compare. Judges check
  each gap against the text.
- **There is none:** split, scan, join, judge, settle.

Scoring the scan against the original texts is an option on either route, for a new kind of text. It is no step of
every run.

## How a run goes

Choose a new folder for the run, outside the repository, and give every path in full. In the calls
below, `RUN` is that folder.

1. **Split.** `pnpm agent-tools:concept-extraction split --out RUN <text>...` writes the sections and
   the workflow scripts, and prints the number of sections, the front matter that it left out and any text
   that it could not cut. Name texts on one subject side by side: the
   findings are shared out in this order, and one reader sees what stands together.

2. **Scan.** Start this workflow. It has one agent for each section and each brief, so eight for each section:

   ```js
   Workflow({
     scriptPath: 'RUN/scan.workflow.mjs',
     args: {
       folder: 'RUN',
       sections: 28,
       subject: "a hospital's rules for visitors",
       audience: 'a nurse on the ward',
       scanner: { model: 'haiku', effort: 'medium' },
     },
   });
   ```

   `subject` ends the sentence "The text is a section of ...", and `audience` the sentence "The findings are
   for ...". At most 12 agents work at once. For a large run, start several side by side: give each the same
   `parts`, such as 4, and its own `part`, from 1. `kinds: ['duty', 'harm']` runs only those briefs.

   Claude Code finds the four types of agent in the checkout that its session was started in. Where they are not
   there, `agentType` beside `model` and `effort` names another type to use, such as `corpus-mapper`, which also
   only reads but is given the project's instructions.

3. **Join.** `pnpm agent-tools:concept-extraction join --out RUN <journal>...` takes the `journal.jsonl` of
   every scan workflow, writes the findings, and prints the totals. `files` is the number that the next step
   needs. `notScanned` names the scans that brought nothing back: start the scan again with that list as `only`,
   then join again with every journal.

4. **Compare,** on the first route. The list is a text file in which each item has an id. With `items`, all the
   ids, the result also names those that no finding holds. `held_by_one_kind` shows what only one brief caught.

   ```js
   Workflow({
     scriptPath: 'RUN/compare.workflow.mjs',
     args: {
       folder: 'RUN',
       files: 6,
       list: '/full/path/of/list.md',
       items: ['C01', 'C02'],
       audience: 'a nurse on the ward',
       comparer: { model: 'sonnet', effort: 'high' },
       judge: { model: 'opus', effort: 'high' },
     },
   });
   ```

   `unknown_items` and
   `gaps_with_no_verdict` name what went wrong. Then
   `pnpm agent-tools:concept-extraction check --out RUN <journal>` names each id that no finding has.

   With `skip: ['lacking']` it looks only for what the findings hold of the list, and starts no judge.

5. **Judge and settle,** on the second route. One reader reads each file of findings, and one judge settles
   what three readers named. They answer by id, so that no tokens go on words that a program has.

   ```js
   Workflow({
     scriptPath: 'RUN/judge.workflow.mjs',
     args: {
       folder: 'RUN',
       subject: "a hospital's rules for visitors",
       files: 6,
       reader: { model: 'sonnet', effort: 'medium' },
       judge: { model: 'opus', effort: 'high' },
     },
   });
   ```

   Then `pnpm agent-tools:concept-extraction settle --out RUN <journal>` puts the findings back into the verdicts,
   in `settled.md`. That page also names what a reader named and no judge settled, and the files that were lost.

6. **Score,** if you want it. Each entry of `texts` is the work of one judge: names of texts, with spaces between.

   ```js
   Workflow({
     scriptPath: 'RUN/score.workflow.mjs',
     args: {
       folder: 'RUN',
       texts: ['visiting-hours', 'parking gifts'],
       judge: { model: 'opus', effort: 'high' },
     },
   });
   ```

A finding, a concept and a gap are claims. Open the text before anything is built on one, above all where a
person set a limit.

## What the splitter does

A text at or under the section size stays whole. A longer one is cut into the fewest equal sections, then into
as many again that start half a width later. The last of those runs off the end and goes on from the beginning,
with a mark at the join, which counts in its size. With three:

```text
file    |===================================|
set 1   |-----1-----|-----2-----|-----3-----|
set 2   ~~6~~~|-----4-----|-----5-----|~~6~~~

Section 6 holds the end of the file and then, after the mark, its beginning.
```

So every line is in two sections, and every cut of one set lies in the middle of a section of the other. Cuts
are at line ends. Front matter is left out. Each section opens with its file, its line numbers, the headings
above it and the words that lead in to the list that it begins inside.

## The size of a section

The default is 8,000 characters; `--size` sets another.

## What is not settled

The defaults of the kit are not settled: the size of a section, the second set of sections, the eight briefs and
the size of a file for a reader. Nor are the models and efforts in the calls above, which are examples. A trial on
other texts is to settle them.

In one trial on four texts, the kit found all 51 things that an earlier scan of them had missed. The briefs had
been written from those misses, so this shows only that the kit can find those things in those texts. It says
nothing about other texts, or about which parts are needed.

## What the joiner does

Two findings, one from each set, are one where they are of one kind and quote the same words at the same place. Both wordings are
kept, and the one that states a limit comes first. Quotations that only overlap are not joined, since one sentence
can hold two duties: each finding names those that it may match, for the reader. Two findings of one section are
never joined. Each finding says how many of the sections that could see it did, and whether its quotation is in the
text, altered (with the words that differ) or missing. Line wraps, comment marks, dashes, quotation marks and end
punctuation make no difference.

## What a run leaves in its folder

- `findings.json` and `findings.txt`: every finding, with its id.
- `by-text/`: the findings of each text, under the paragraphs that they come from.
- `read/`: the same, shared out for the readers. Each finding is in one file.
- `settled.md`: the concepts, the other findings, what a person decides, what was dropped, and what is
  still open.
