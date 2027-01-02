/**
 * What is taken out of a template when a plan is started from it: all that belongs to the example.
 *
 * @packageDocumentation
 */

import { thingsIn, type Block, type Statement } from '../reference/turtle-blocks.js';

/** Something that was taken out, and that the author has to put in. An agreement only the human engineer gives. */
export interface TakenOut {
  readonly kind: 'link' | 'path' | 'number' | 'agreement';
  /** Its term, such as `p:toPlan`. */
  readonly term: string;
  /** The term by which the plan leads to what held it. Nothing where the plan itself did. */
  readonly within?: string;
}

/** An agreement is the human engineer's own, so a new plan has none of what the example says of it. */
const WITH_ALL_UNDER_THEM: ReadonlySet<string> = new Set(['p:hasAgreement']);

/** The terms that lead to what every delivery plan has to have: it stays, also where only its place is left of it. */
const TO_WHAT_STAYS: ReadonlySet<string> = new Set(['p:hasStage', 'p:hasPullRequest']);

const PATHS: ReadonlySet<string> = new Set([
  'p:path',
  'p:writes',
  'p:runs',
  'p:script',
  'p:command',
  'p:leftEmpty',
]);

const NUMBERS: ReadonlySet<string> = new Set(['p:appetite', 'p:estimateMinutes', 'p:atMost']);

const PLACE = 'p:place';

/** What is left of a template. */
interface Left {
  readonly blocks: readonly Block[];
  readonly taken: readonly TakenOut[];
}

const subjectsOf = (blocks: readonly Block[]): ReadonlySet<string> =>
  new Set(blocks.map(({ subject }) => subject));

const without = (block: Block, isGone: (statement: Statement) => boolean): Block => ({
  ...block,
  statements: block.statements.filter((statement) => !isGone(statement)),
});

/** The terms by which a block says itself what it belongs to, as an entry does. */
const OWNED_BY: ReadonlySet<string> = new Set(['p:entryOf', 'p:orderIn']);

/** What a block belongs to, where it says so itself. */
const ownerOf = ({ statements }: Block): string | undefined =>
  statements.filter(({ predicate }) => OWNED_BY.has(predicate)).flatMap(thingsIn)[0];

/** The blocks that the plan leads to, and those that belong to one of them. */
function held(blocks: readonly Block[], reached: ReadonlySet<string>): readonly Block[] {
  const found = blocks.filter(
    (block) => reached.has(block.subject) || reached.has(ownerOf(block) ?? ''),
  );
  const next = new Set([
    ...reached,
    ...found.flatMap(({ subject, statements }) => [subject, ...statements.flatMap(thingsIn)]),
  ]);
  return next.size === reached.size ? found : held(blocks, next);
}

/** Leave in a statement only its links to what the file has, and leave out one that then says nothing. */
function linkedWithin(statement: Statement, defined: ReadonlySet<string>): readonly Statement[] {
  const things = thingsIn(statement);
  const inside = things.filter((thing) => defined.has(thing));
  if (inside.length === things.length) {
    return [statement];
  }
  const { predicate } = statement;
  return inside.length === 0
    ? []
    : [{ predicate, lines: [`  ${predicate} ${inside.join(',\n    ')} ;`] }];
}

/**
 * Take out each block that says nothing but its place and has no entry, and every link to it, until none is left.
 * A stage and its pull request stay, since the author puts the link to a work plan back into the pull request.
 */
function settled(blocks: readonly Block[], plan: string): readonly Block[] {
  const defined = subjectsOf(blocks);
  const owners = new Set(blocks.map(ownerOf));
  const staying = new Set(
    blocks
      .flatMap(({ statements }) => statements)
      .filter(({ predicate }) => TO_WHAT_STAYS.has(predicate))
      .flatMap(thingsIn),
  );
  const solid = blocks
    .map(({ subject, statements }) => ({
      subject,
      statements: statements.flatMap((statement) => linkedWithin(statement, defined)),
    }))
    .filter(
      ({ subject, statements }) =>
        subject === plan ||
        owners.has(subject) ||
        staying.has(subject) ||
        statements.some(({ predicate }) => predicate !== PLACE),
    );
  return solid.length === blocks.length ? solid : settled(solid, plan);
}

/** Take out of the blocks of a template all that belongs to its example but the words. */
export function takeOut(blocks: readonly Block[], plan: string): Left {
  const kept = held(
    blocks.map((block) => without(block, ({ predicate }) => WITH_ALL_UNDER_THEM.has(predicate))),
    new Set([plan]),
  );
  const defined = subjectsOf(kept);
  const kindOf = (statement: Statement): TakenOut['kind'] | undefined => {
    const { predicate } = statement;
    if (PATHS.has(predicate)) {
      return 'path';
    }
    if (NUMBERS.has(predicate)) {
      return 'number';
    }
    return thingsIn(statement).every((thing) => defined.has(thing)) ? undefined : 'link';
  };
  const leadsTo = new Map(
    kept.flatMap(({ statements }) =>
      statements
        .filter(({ predicate }) => !OWNED_BY.has(predicate))
        .flatMap((one) => thingsIn(one).map((thing) => [thing, one.predicate] as const)),
    ),
  );
  const taken = kept.flatMap(({ subject, statements }) =>
    statements.flatMap((statement) => {
      const kind = kindOf(statement);
      const within = subject === plan ? undefined : leadsTo.get(subject);
      return kind === undefined
        ? []
        : [{ kind, term: statement.predicate, ...(within !== undefined && { within }) }];
    }),
  );
  const bare = kept.map((block) =>
    without(block, (statement) => ['path', 'number'].includes(kindOf(statement) ?? '')),
  );
  const agreements = blocks
    .flatMap(({ statements }) => statements)
    .filter(({ predicate }) => WITH_ALL_UNDER_THEM.has(predicate))
    .map(({ predicate }): TakenOut => ({ kind: 'agreement', term: predicate }));
  return { blocks: settled(bare, plan), taken: [...taken, ...agreements] };
}
