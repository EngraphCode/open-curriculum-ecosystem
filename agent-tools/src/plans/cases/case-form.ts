/**
 * The form of the cases: for each rule, changes to a set of plans that it refuses, or for which it
 * asks for a review, and near twins of those changes for which no rule does either.
 *
 * @packageDocumentation
 */

import { z } from 'zod';

/** One change to the set. A file is named `<repository>/<path>`. */
const change = z.union([
  /** Put `to` in the place of `from`, which the file has once. */
  z.strictObject({ in: z.string(), from: z.string(), to: z.string() }),
  /** Write a copy of a file, with new ids throughout, and with its own title. */
  z.strictObject({ copy: z.string(), to: z.string(), title: z.string().optional() }),
  z.strictObject({ move: z.string(), to: z.string() }),
  z.strictObject({ remove: z.string() }),
  z.strictObject({ write: z.string(), text: z.string() }),
  /** Leave the file's `version`, its agreement, or the `id` of a card, as it was before the change. */
  z.strictObject({ keep: z.enum(['version', 'agreement', 'card id']), of: z.string() }),
  /** Agree to a file as it stands after the changes before this one, and keep that agreement. */
  z.strictObject({ agree: z.string() }),
  /** Say which id the file had on the main branch. */
  z.strictObject({ before: z.string(), id: z.string() }),
  /** Let main have held the plans, and the lists of the repositories, as they stand after the changes before this one. Without it, main held none. */
  z.strictObject({ mainHeldThis: z.literal(true) }),
  /** Say that a place is there, and that it holds a plan which was not read; that it is not there; or that none of a repository's files were looked in. */
  z.strictObject({
    place: z.string(),
    holdsPlan: z.literal(true).optional(),
    /** Git holds the place at this commit, and it may be gone now. */
    atCommit: z.string().optional(),
  }),
  z.strictObject({ noPlace: z.string() }),
  z.strictObject({ unread: z.string() }),
  z.strictObject({ repository: z.string() }),
  /** Say in which folder of its repository the plans lie, as `.agent/plans/tiers/`. Without it, they lie at its top. A fault then names a file by its path from there. */
  z.strictObject({ plansOf: z.string(), lieIn: z.string().endsWith('/') }),
  /** Say with which others the plans of a repository are read. Without it, they are read by themselves. */
  z.strictObject({
    listOf: z.string(),
    readWith: z.array(z.string()),
  }),
  /** Change a file of the ontology itself. */
  z.strictObject({ ontology: z.string(), from: z.string(), to: z.string() }),
  /** Give the ontology the version of its files as they stand after the changes before this one. */
  z.strictObject({ stampOntology: z.literal(true) }),
]);

export type Change = z.output<typeof change>;

/** Put the id in the place of each `{name}`. */
export const putIds = (text: string, ids: Readonly<Record<string, string>>): string =>
  text.replaceAll(/\{([a-z][a-z0-9-]*)\}/gu, (all, name: string) => ids[name] ?? all);

/** Put the ids in a change. */
export function withIds(change: Change, ids: Readonly<Record<string, string>>): Change {
  const put = (text: string): string => putIds(text, ids);
  if ('from' in change) {
    return { ...change, from: put(change.from), to: put(change.to) };
  }
  if ('write' in change) {
    return { ...change, text: put(change.text) };
  }
  return 'before' in change ? { ...change, id: put(change.id) } : change;
}

/** One step of a case: a change, or the changes that stand once in the file's `steps`, by their name. */
const step = z.union([change, z.strictObject({ do: z.string() })]);

export type Step = z.output<typeof step>;

const places = z.array(z.string());

/**
 * What the rules find that may follow from a file of the set that could not be read whole, as `<rule> at <place>`, and
 * with `, for a review` behind it where that is what the rule asks for.
 */
const notCertain = places.default([]);

const refusal = z.strictObject({
  /**
   * Where the rule refuses, with an error: a file, `all plans`, or the address of a part of the ontology. For a
   * plan that is gone, `{id of <file>}` stands for the id that it had, which a stamp may have made.
   */
  at: places.default([]),
  /** Where the rule asks for a review, and refuses nothing. A place is written as in `at`. */
  asksAt: places.default([]),
  changes: z.array(step).min(1),
  /** What else is refused, as `<rule> at <place>`, since one fault can break two rules. */
  also: places.default([]),
  /** For what else a review is asked, as `<rule> at <place>`. */
  alsoAsks: places.default([]),
  notCertain,
  /** For a place, the message of the rule there, word for word. Without it, the message is not looked at. */
  says: z.record(z.string(), z.string()).default({}),
});

/** A case in which the rule finds something: an error, or a number that asks for a review. */
const finding = refusal.refine(
  ({ at, asksAt }) => at.length + asksAt.length > 0,
  'the case has no place in `at` or `asksAt`',
);

/**
 * A near twin, which the rule lets pass. Where another rule refuses it, `also` names that, where another asks for a
 * review of it, `alsoAsks` does, and what is not certain in it stands in `notCertain`. Then `changes` holds the steps.
 */
const twin = z.union([
  z.array(step).transform((changes) => ({
    changes,
    also: new Array<string>(),
    alsoAsks: new Array<string>(),
    notCertain: new Array<string>(),
  })),
  z
    .strictObject({
      changes: z.array(step),
      also: places.default([]),
      alsoAsks: places.default([]),
      notCertain,
    })
    .refine(
      (twin) => twin.also.length + twin.alsoAsks.length + twin.notCertain.length > 0,
      'the twin names nothing in `also`, `alsoAsks` or `notCertain`, so it is a list of its steps',
    ),
]);

export const caseFile = z.strictObject({
  /** A name for each text that many cases share, for use in a change as `{{name}}`. */
  texts: z.record(z.string(), z.string()).default({}),
  /** A name for each row of changes that many cases share, for use in a case as `{ "do": "name" }`. */
  steps: z.record(z.string(), z.array(change).min(1)).default({}),
  cases: z.array(
    z.strictObject({
      rule: z.string(),
      refused: z.array(finding).min(1),
      twins: z.array(twin).min(1),
    }),
  ),
});

export type CaseFile = z.output<typeof caseFile>;

/** The cases of a rule, with every block that they share typed out. */
export interface RuleCases {
  readonly rule: string;
  readonly refused: readonly (Omit<z.output<typeof finding>, 'changes'> & {
    readonly changes: readonly Change[];
  })[];
  readonly twins: readonly {
    readonly changes: readonly Change[];
    /** What another rule refuses in it, as `<rule> at <place>`. */
    readonly also: readonly string[];
    /** For what another rule asks for a review of it, as `<rule> at <place>`. */
    readonly alsoAsks: readonly string[];
    /** What is found in it and may follow from a file that could not be read whole. */
    readonly notCertain: readonly string[];
  }[];
}

const statements = z.array(z.string()).default([]);

/** A set of plans, and what a relation makes of it, each statement as `<id> <property> <id>`. */
const relationSet = z.strictObject({
  changes: z.array(change).default([]),
  makes: statements,
  makesNot: statements,
  /** What a rule refuses in the set, as `<rule> at <place>`. */
  also: z.array(z.string()).default([]),
});

export type RelationSet = z.output<typeof relationSet>;

/** For each relation, sets of plans with what it has to make of them, and what it may not. */
export const relationFile = z.strictObject({
  cases: z.array(
    z.strictObject({
      relation: z.string(),
      sets: z
        .array(relationSet)
        .refine((sets) => sets.some(({ makes }) => makes.length > 0), 'no set makes anything')
        .refine((sets) => sets.some(({ makesNot }) => makesNot.length > 0), 'no set has a twin'),
    }),
  ),
});

export type RelationCases = z.output<typeof relationFile>['cases'][number];

const lines = z.array(z.string()).optional();

/** What the command prints of a set: each section named, word for word. */
export const printFile = z.strictObject({
  prints: z.array(
    z.strictObject({
      says: z.string(),
      changes: z.array(change),
      /** What a rule refuses in the set, as `<rule> at <place>`. */
      also: z.array(z.string()).default([]),
      /** For what a rule asks for a review of the set, as `<rule> at <place>`. */
      alsoAsks: z.array(z.string()).default([]),
      sections: z.strictObject({
        requests: lines,
        requestsNotLookedUp: lines,
        requestList: lines,
        events: lines,
        notAdvanced: lines,
        goalsInForce: lines,
        inProgress: lines,
        blocked: lines,
        nobodyActing: lines,
        yielded: lines,
        unwrittenProofs: lines,
        withoutAgreement: lines,
        map: lines,
      }),
    }),
  ),
});

export type PrintCase = z.output<typeof printFile>['prints'][number];

/** What the set stands on beside its plans. */
export const groundFile = z.strictObject({
  /** The time of every run. */
  now: z.iso.datetime(),
  /** The files and folders that are there, as `<repository>/<path>`. */
  places: z.array(z.string()),
  /** A name for each id of the set, for use in a change as `{name}`. */
  ids: z.record(z.string(), z.string()),
});

export type GroundFacts = z.output<typeof groundFile>;
