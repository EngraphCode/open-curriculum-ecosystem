/**
 * The blocks that many cases of one file share. Each stands once, under a name, and a case says the
 * name where the block belongs. What a case is after that is what it would be with the block typed out.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';
import { typeSafeEntries } from '@oaknational/type-helpers';

import type { CaseFile, Change, RuleCases, Step } from './case-form.js';

/** Where a case names a text, as `{{name}}`. */
const NAMED_TEXT = /\{\{([^{}]*)\}\}/gu;

/** Puts the blocks of one file where they are named, and holds what was named, and what was named and is not there. */
class Blocks {
  readonly #texts: ReadonlyMap<string, string>;
  readonly #steps: ReadonlyMap<string, readonly Change[]>;
  readonly #named = new Set<string>();
  readonly #unknown = new Set<string>();

  constructor({ texts, steps }: Pick<CaseFile, 'texts' | 'steps'>) {
    this.#texts = new Map(typeSafeEntries(texts));
    this.#steps = new Map(typeSafeEntries(steps));
  }

  /** Give the changes of a case, each block in the place of its name. */
  changesOf(steps: readonly Step[]): Change[] {
    return steps
      .flatMap((step) => ('do' in step ? this.#changesNamed(step.do) : [step]))
      .map((change) => this.#withTexts(change));
  }

  #changesNamed(name: string): readonly Change[] {
    return this.#find(this.#steps, 'steps', name) ?? [];
  }

  #withTexts(change: Change): Change {
    if ('from' in change) {
      return { ...change, from: this.#put(change.from), to: this.#put(change.to) };
    }
    return 'write' in change ? { ...change, text: this.#put(change.text) } : change;
  }

  #put(text: string): string {
    return text.replaceAll(
      NAMED_TEXT,
      (all, name: string) => this.#find(this.#texts, 'texts', name) ?? all,
    );
  }

  #find<T>(blocks: ReadonlyMap<string, T>, kind: string, name: string): T | undefined {
    const block = blocks.get(name);
    (block === undefined ? this.#unknown : this.#named).add(`${kind}: ${name}`);
    return block;
  }

  /** What is wrong with the names, once every case has its blocks. */
  faults(): readonly string[] {
    const all = [
      ...[...this.#texts.keys()].map((name) => `texts: ${name}`),
      ...[...this.#steps.keys()].map((name) => `steps: ${name}`),
    ];
    return [
      ...[...this.#unknown].map((name) => `a case names "${name}", and there is no such block`),
      ...all
        .filter((name) => !this.#named.has(name))
        .map((name) => `no case uses the block "${name}"`),
      ...[...this.#texts]
        .filter(([, text]) => text.search(NAMED_TEXT) !== -1)
        .map(([name]) => `the block "texts: ${name}" names another, and a text holds none`),
    ];
  }
}

/** Give the cases of a file with every block typed out, or say which name is wrong, or which block nobody uses. */
export function withBlocks(file: CaseFile): Result<readonly RuleCases[], string> {
  const blocks = new Blocks(file);
  const cases = file.cases.map(({ rule, inTurtle, refused, twins }) => ({
    rule,
    ...(inTurtle && { inTurtle }),
    refused: refused.map((one) => ({ ...one, changes: blocks.changesOf(one.changes) })),
    twins: twins.map(({ changes, also }) => ({ changes: blocks.changesOf(changes), also })),
  }));
  const faults = blocks.faults();
  return faults.length === 0 ? ok(cases) : err(faults.join('; '));
}
