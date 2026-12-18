# `@oaknational/foundations-parts`

The smallest parts of the Capability Foundations: elements that rest on the
language alone. Each is a folder here with one interface, its `index.ts`, which
the package exports under the element's own name. No workspace imports one yet.
The package is private to this repository.

What the Capability Foundations are: [ADR-230](../../../docs/architecture/architectural-decisions/230-own-built-algorithm-and-data-structure-foundations.md).
Where the tier sits: [ADR-041](../../../docs/architecture/architectural-decisions/041-workspace-structure-option-a.md).
The layers, and the rules the validator holds every package here to:
[the foundations' README](../README.md).
The lint that holds these files: [`oak-eslint`](../../core/oak-eslint/README.md#configs).
How an element is built, and when it is finished: [the method](../../../docs/architecture/foundations/building-an-element.md).

## `tree-arithmetic`

Where the parent, the children and the first leaf of a binary tree are, when the
tree is kept in a row (an array) a level at a time from the root, left to right.
A heap is the usual example. There is no object for a node and no link to follow.

```ts
import { firstLeafOf, leftChildOf, parentOf } from '@oaknational/foundations-parts/tree-arithmetic';

parentOf(4); // 1
leftChildOf(1); // 3, and the right child is the next place, 4
firstLeafOf(7); // 3: places 0 to 2 have a child, places 3 to 6 have none
```

| Name             | Answers                           | For every whole number                  |
| ---------------- | --------------------------------- | --------------------------------------- |
| `parentOf`       | the place above an index          | from 1 to `MAX_TREE_INDEX`              |
| `leftChildOf`    | the left child of an index        | from 0 to `MAX_TREE_INDEX`              |
| `firstLeafOf`    | the first place that has no child | from 0 to 2^32 - 1, the length of a row |
| `MAX_TREE_INDEX` | the largest index a row can have  |                                         |

**It trusts its caller.** Nothing is checked when it runs: a number outside the
range above gets a wrong answer and no error. `leftChildOf` can answer with a
place past the end of the row, which is how a caller learns that there is no such
child: compare it with the row's length.

### How it is proved

- **Against a second account of the tree.** The tests name each place by the turns
  that lead to it from the root, left or right, and compare the parent and the
  children so named with the arithmetic's. They do it for every place of a small
  tree but the root and for the places around each larger power of two, up to the
  largest index.
- **The tests are shown to catch the likely mistake.** Three faulty versions, each
  with a shift that fails only on large indices, must be told apart from the real
  one.
- **Every index, on demand.** After a build, from the repository's root:

  ```bash
  pnpm --filter @oaknational/agent-tools foundations-proof whole-domain \
    --element packages/foundations/parts/dist/tree-arithmetic/index.js
  ```

- **Speed, as a report.** After a build, the same tool times each function beside
  the expression a caller would write by hand, and judges each ratio by the
  rule in ["How speed is judged"](../README.md#how-speed-is-judged): faster or
  slower beyond the machine's limit, or no difference this machine can show. It
  reports, and no gate runs it. It times small indices only: each timed pass
  takes every index from 1 to 100,000. A run names its machine and is given
  that machine's systematic uncertainty, an estimate made for the machine; the
  example gives ±5%.

  ```bash
  pnpm --filter @oaknational/agent-tools foundations-proof timing \
    --element packages/foundations/parts/dist/tree-arithmetic/index.js \
    --machine <name> --uncertainty 0.05
  ```

  Each batch carries a control: a side planted with twice the limit's worth of
  extra work (10% at ±5%), which reports its time as though it had none. The
  element and the expression by hand each run as two copies, from files of their
  own. A batch that does not see the control slower beyond the limit, or whose
  two copies of one side differ by more than the limit, judges nothing, and says
  why. Each side runs in as many processes as `--processes` says, 30 where it is
  not given: a whole number and a multiple of the five sides, so every side runs
  in every position of a round equally often.

  A saved run is what the tool writes to its standard output, one run to a file:
  add `> run.jsonl` to the command. pnpm writes its own lines to standard error,
  so they stay out of it. Two saved runs of one machine are set side by side
  with `foundations-proof compare <run> <run>`, which prints both runs' first
  lines, the batches they share, and the batches each holds alone. It refuses
  runs of two machines, a file that holds two runs, and a line of no kind the
  tool writes.

The element claims no qualification for any particular use: these proofs are what
there is to judge it by.

## Changing an element

Two commands, run from this folder, hold every element here. `pnpm check` and CI
run both, the second as `pnpm mutate:foundations`:

- `pnpm test` runs the tests and fails if any statement, branch, function or line
  of an element is not covered.
- `pnpm mutate` changes the code in small ways, sets aside each change the compiler
  refuses, and fails if the tests miss one of the rest. Stryker, at the version
  installed, has no mutator for a shift or for a number, so an element whose
  answer rests on one needs a test that shows the wrong shift or number caught,
  as `tree-arithmetic` has.
