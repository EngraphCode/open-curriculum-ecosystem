/**
 * The text of a tier's template: a plan of the made-up project, with the words of the ontology over
 * each thing that it states.
 *
 * The plan is typed by hand in the template itself, and is checked like any other. The comments are
 * made: what an author is told of a field is the ontology's, so words that do not make it clear are
 * mended there, and never here. Every field of the tier is told once, where the plan first has it, or
 * at the end where the plan has no use for it.
 *
 * @packageDocumentation
 */

import { PLAN } from '../vocabulary.js';
import type { FieldEntry, TemplateEntry, TemplateWords, TierEntries } from './template-entries.js';
import { headOf, summaryWords } from './template-head.js';
import {
  blocksOf,
  isOfType,
  thingsIn,
  valueOf,
  withoutComments,
  type Block,
} from './turtle-blocks.js';

const ENTRY = 'p:Entry';
const SUMMARY = `${PLAN}summary`;
/** In Turtle those who gain stand as data, by a property of its own, and not as a text. */
const WHO_GAINS = `${PLAN}whoGains`;
const SAID_IN_ITS_PLACE: ReadonlyMap<string, string> = new Map([[`${PLAN}hasGain`, WHO_GAINS]]);

type Entry = TemplateEntry & Partial<Pick<FieldEntry, 'values' | 'part'>>;

/** What may be said of a thing of the plan: the fields of the tier, or those of one of its parts. */
interface Scope {
  /** The terms that lead to it from the plan, each with a space after it. */
  readonly path: string;
  readonly entries: readonly Entry[];
}

/** A template that is being made. */
interface Making {
  readonly tier: TierEntries;
  readonly definitions: TemplateWords['definitions'];
  /** What each thing of the file is, as far as the file has led to it. */
  readonly scopes: Map<string, Scope>;
  /** Each field that has its words already, by its path. */
  readonly told: Set<string>;
}

const shortOf = (term: string): string => term.replace(PLAN, 'p:');
const termOf = (typed: string): string => typed.replace(/^p:/u, PLAN);

/** A comment ends with its line, so words of more than one line are put on one. */
const comment = (words: string): string => `# ${words.replaceAll(/\s+/gu, ' ')}`;

/** A term, with what the messages of the check call it where that is another word. */
const nameOf = (path: string, { term, word }: Entry): string => {
  const name = path + shortOf(term);
  return term === PLAN + word ? name : `${name} (\`${word}\`)`;
};

/** What is said of a field: a line for each, and a line for each value that it allows. */
const wordsOf = (path: string, entry: Entry): readonly string[] => [
  `${nameOf(path, entry)}: ${entry.definition}`,
  ...(entry.message === undefined ? [] : [entry.message]),
  ...(entry.values ?? []).map(({ term, definition }) => `\`${shortOf(term)}\`: ${definition}`),
];

/** By what a field is known that has its words. */
const keyOf = ({ path }: Scope, { term }: Entry): string => `${path}> ${term}`;

const insideOf = ({ path }: Scope, { term, part }: Entry): Scope => ({
  path: `${path}${shortOf(term)} `,
  entries: part?.fields ?? [],
});

/** The words of a field at its first use in a scope. A term that is no field there has its definition, once in the file. */
function tell(term: string, scope: Scope, { definitions, told }: Making): readonly string[] {
  const entry = scope.entries.find((one) => one.term === term);
  const key = entry === undefined ? term : keyOf(scope, entry);
  if (told.has(key)) {
    return [];
  }
  told.add(key);
  if (entry !== undefined) {
    return wordsOf('', entry);
  }
  const definition = definitions.get(term);
  return definition === undefined ? [] : [`${shortOf(term)}: ${definition}`];
}

/** What an entry of prose is the first to fill, in the thing that holds it. */
function wordsOfProse(block: Block, making: Making): readonly string[] {
  const scope = making.scopes.get(valueOf(block, 'p:entryOf') ?? '') ?? NOWHERE;
  const term = termOf(valueOf(block, 'p:ofField') ?? '');
  const isToldSummary = making.told.has(SUMMARY);
  const words = tell(term, scope, making);
  return term === SUMMARY && !isToldSummary ? summaryWords(making.tier) : words;
}

/** A thing that no field of the tier leads to, such as somebody who gains. */
const NOWHERE: Scope = { path: '', entries: [] };

/** The lines of one thing, with the words over each statement that is the first of its kind. */
function blockLines(block: Block, making: Making): readonly string[] {
  const { subject, statements } = block;
  const type = valueOf(block, 'a');
  const isProse = type === ENTRY;
  const scope = making.scopes.get(subject) ?? NOWHERE;
  const lines = statements.flatMap((statement) => {
    const { predicate } = statement;
    const stated = termOf(predicate === 'a' ? (type ?? '') : predicate);
    const term = SAID_IN_ITS_PLACE.get(stated) ?? stated;
    const entry = scope.entries.find((one) => one.term === term);
    if (entry?.part !== undefined) {
      for (const thing of thingsIn(statement)) {
        making.scopes.set(thing, insideOf(scope, entry));
      }
    }
    return [...tell(term, scope, making).map((words) => `  ${comment(words)}`), ...statement.lines];
  });
  const over = isProse ? wordsOfProse(block, making).map(comment) : [];
  return ['', ...over, subject, ...lines];
}

/** What is said of a field that the plan does not use, with an example where that is one value as Turtle has it. */
const unusedWords = (path: string, entry: Entry): readonly string[] => [
  ...wordsOf(path, entry),
  ...(entry.example === undefined || entry.example.startsWith('- ')
    ? []
    : [`Such as \`${entry.example}\`.`]),
];

/** The words of each field that the plan does not use, those of a part under those of what holds it. */
const unusedIn = (scope: Scope, told: ReadonlySet<string>): readonly string[] =>
  scope.entries.flatMap((entry) => [
    ...(told.has(keyOf(scope, entry)) ? [] : unusedWords(scope.path, entry)),
    ...unusedIn(insideOf(scope, entry), told),
  ]);

/** Write the template of a tier from its plan, whatever comments the text has. */
export function renderTemplate(
  tier: TierEntries,
  definitions: TemplateWords['definitions'],
  text: string,
): string {
  const [prefixes, ...blocks] = blocksOf(withoutComments(text));
  const top: Scope = { path: '', entries: [...tier.fields, ...tier.headings] };
  const plan = blocks.find((block) => isOfType(block, tier.type));
  const making: Making = {
    tier,
    definitions,
    scopes: new Map([[plan?.subject ?? '', top]]),
    told: new Set(),
  };
  const lines = blocks.flatMap((block) => blockLines(block, making));
  const unused = unusedIn(top, making.told);
  return [
    ...headOf(tier).map(comment),
    '',
    ...(prefixes === undefined
      ? []
      : [prefixes.subject, ...prefixes.statements.flatMap((one) => one.lines)]),
    ...lines,
    ...(unused.length === 0
      ? []
      : ['', comment('What this example has no use for:'), ...unused.map(comment)]),
    '',
  ].join('\n');
}
