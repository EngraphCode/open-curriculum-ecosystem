# Concept extraction

This kit takes the concepts out of any set of texts with a fleet of small models, and checks what
they found. A program cuts long texts into overlapping sections, small models look in each section
for eight kinds of thing, a program joins what they found, and stronger models judge it.

Use it when the texts are too many or too long for one reader, and it matters what that reader would miss.
It gives no promise that nothing is lost. For a few short texts, read them.

It needs Claude Code: the steps that start agents call its `Workflow` tool, which a session calls for you. The
other steps are commands of this repository.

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

Work out the number of agents before you start. Splitting costs nothing and gives the number of sections, and
joining costs nothing and gives the number of files:

| Step    | Agents                                                                    |
| ------- | ------------------------------------------------------------------------- |
| Scan    | one or eight for each section, by `brief`                                 |
| Compare | one comparer for each file of findings, and one judge for each forty gaps |
| Judge   | one reader for each file of findings, and one judge for each three files  |
| Score   | one judge for each entry of `texts`                                       |

This page gives no cost in tokens or money. To learn yours, scan one or two texts first.

1. **Split.** The texts must be plain text or Markdown in UTF-8: turn a PDF or a Word file into text first.
   `pnpm agent-tools:concept-extraction split --out RUN <text>...` writes the sections and
   the workflow scripts, and prints the number of sections, the front matter that it left out and any text
   that it could not read or cut. Such a text is never scanned: `manifest.json` and `settled.md` name it too.
   Where two names differ only in capital letters, spaces or their ending, the split stops and names both: rename
   one. Name texts on one subject side by side: the findings are shared out in this order, and one reader sees
   what stands together.

2. **Scan.** Start this workflow. `brief` must be given, and says how the eight briefs are given out:

   - `'one-kind'`: one agent for each section and each brief, so eight for each section. Each looks for one kind of
     thing.
   - `'all-kinds'`: one agent for each section, which looks for all eight kinds, by the same rules and examples.

   <!-- THE DEFAULT GOES HERE: one sentence that says which of the two to choose, and when. -->

   ```js
   Workflow({
     scriptPath: 'RUN/scan.workflow.mjs',
     args: {
       folder: 'RUN',
       sections: 28,
       brief: 'one-kind',
       subject: "a hospital's rules for visitors",
       audience: 'a nurse on the ward',
       scanner: { model: 'haiku', effort: 'medium' },
     },
   });
   ```

   `subject` ends the sentence "The text is a section of ...", and `audience` the sentence "The findings are
   for ...". At most 12 agents work at once. For a large run, start several side by side: give each the same
   `parts`, such as 4, and its own `part`, from 1. `kinds: ['duty', 'harm']` looks only for those.
   All the rest of a run is the same for both ways, and one run may join journals of both.

   Claude Code finds the four types of agent in the checkout that its session was started in. Where they are not
   there, `agentType` beside `model` and `effort` names another type to use, such as `corpus-mapper`, which also
   only reads but is given the project's instructions.

3. **Join.** `pnpm agent-tools:concept-extraction join --out RUN <journal>...` takes the `journal.jsonl` of
   every scan workflow, writes the findings, and prints the totals. The journal is in the workflow's transcript
   folder, which Claude Code names when it starts the workflow, and which ends in `subagents/workflows/wf_<id>`.

   - `join` is the mark of this join, and `files` the number of files. The next steps need both.
   - A scan here is one section looked through for one kind, so an agent with all the kinds makes eight of them.
   - `notScanned` names the scans that brought nothing back, and those whose scanner did not read its section.
     Each scanner copies the first words of its section, and the join looks for them there. Start the scan again
     with that list as `only`, then join again with every journal. What such a scan found is kept until then.
   - `nothingFoundIn` names the sections in which no brief found anything, and `emptyScans` counts for each brief
     the scans that read their section and found nothing. Open such a section yourself before you take it for empty.
   - `notOfThisRun` names scans of sections that this run does not have: a journal of another run was named.

   Where a pair was scanned twice, the last scan that read its section counts, in the order in which the journals
   are named, even where it is empty and the first was not.

   Each join numbers the findings afresh. So after a join that brought anything new, start again all that follows
   it: `settle` and `check` refuse the results of another join.

4. **Compare,** on the first route. The list is a text file in which each item has an id. With `items`, all the
   ids, `not_held` names those that no finding holds. Without it, `not_held` is null, and nobody looked for them.
   `held_by_one_kind` shows what only one brief caught.

   ```js
   Workflow({
     scriptPath: 'RUN/compare.workflow.mjs',
     args: {
       folder: 'RUN',
       join: '1a2b3c4d',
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
   `pnpm agent-tools:concept-extraction check --out RUN <journal>` names each id that no finding has,
   and each file of findings that no comparer came back from.

   With `skip: ['lacking']` it looks only for what the findings hold of the list, and starts no judge.

5. **Judge and settle,** on the second route. One reader reads each file of findings, and one judge settles
   what three readers named. They answer by id, so that no tokens go on words that a program has.

   ```js
   Workflow({
     scriptPath: 'RUN/judge.workflow.mjs',
     args: {
       folder: 'RUN',
       subject: "a hospital's rules for visitors",
       join: '1a2b3c4d',
       files: 6,
       reader: { model: 'sonnet', effort: 'medium' },
       judge: { model: 'opus', effort: 'high' },
     },
   });
   ```

   Then `pnpm agent-tools:concept-extraction settle --out RUN <journal>` puts the findings back into the verdicts,
   in `settled.md`. That page also names what a reader named and no judge settled, the files that were lost, and
   the texts that were never scanned.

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

## Changing a brief or writing a new one

Each kind has one file in `briefs/`, and `briefs.ts` holds the words that all the briefs share. A new kind also goes
into the list in `briefs.ts`, and its letter into `workflows/finding-form.ts`. Then split again, in a new folder, since
`split` builds the scripts that hold the briefs.

Take care with every instruction to leave something out: a small model leaves out more than you meant. Told to leave
out "information about the file itself", small models also left out what the text said about its own reliability: that
something was never tested, or that a sample cannot be generalised. So name exactly what may go, and beside it what
must stay.

After a change:

- Read what the text holds and no scan found, and not only how much was found. A score does not show that one whole
  sort of thing is missing. The step "Score" lists what was missed.
- Try the brief on texts that it was not written from. On its own texts it only shows that it finds what you already
  knew.

## What is not settled

The defaults of the kit are not settled: the size of a section, the second set of sections, the eight briefs, which
way to give them out, and the size of a file for a reader. Nor are the models and efforts in the calls above, which are examples. A trial on
other texts is to settle them.

One concept that stands in two distant texts can stay two concepts in `settled.md`. A reader sees one file of
findings, and a judge three, so nobody compares the first file with the last. For one list over many texts, read
the concepts of `settled.md` against each other yourself.

## What the joiner does

Two findings, one from each set, are one where they are of one kind and quote the same words at the same place. Both wordings are
kept, and the one that states a limit comes first. Quotations that only overlap are not joined, since one sentence
can hold two duties: each finding names those that it may match, for the reader. Two findings of one section are
never joined. Each finding says how many of the sections that could see it did, and whether its quotation is in the
text, altered (with the words that it adds and those that it leaves out) or missing. Line wraps, comment marks,
dashes, quotation marks and end punctuation make no difference.

## What a run leaves in its folder

- `findings.json` and `findings.txt`: every finding, with its id.
- `by-text/`: the findings of each text, under the paragraphs that they come from.
- `read/`: the same, shared out for the readers. Each finding is in one file.
- `settled.md`: the concepts, the other findings, what a person decides, what was dropped, and what is
  still open.
