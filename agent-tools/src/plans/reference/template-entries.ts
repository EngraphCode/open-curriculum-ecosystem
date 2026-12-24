/**
 * What the template of each tier needs, joined from what the ontology says and given as data.
 *
 * No tier and no field of an author is named here: those are data, in the ontology.
 *
 * @packageDocumentation
 */

import type { GraphError } from '@oaknational/graph-validate';
import { err, ok, type Result } from '@oaknational/result';

import type { JsonObject } from '../../core/json.js';
import { ruleName, type PlanningOntology } from '../build-graph.js';
import { PLAN, RDF_TYPE } from '../vocabulary.js';
import {
  askOntology,
  type ContextError,
  type OntologyFacts,
  type RuleFacts,
  type TierFacts,
  wordOf,
  wordsIn,
} from './ontology-facts.js';

/** What the template says of one field or one heading. */
export interface TemplateEntry {
  /** What an author types: the key of a field, or the exact heading. */
  readonly word: string;
  readonly definition: string;
  /** The message of its rule. With none, there is an example. */
  readonly message: string | undefined;
  /** A value as an author would write it. One that begins with `- ` stands for a list. */
  readonly example: string | undefined;
}

/** A field of the front matter, or of a part inside it. */
export interface FieldEntry extends TemplateEntry {
  /** Whether it takes a list, and not one value. */
  readonly many: boolean;
  /** What stands inside it, where it has fields of its own. */
  readonly part: PartEntry | undefined;
}

/** What stands inside a field. */
export interface PartEntry {
  /** The message of the rule that asks for an `id`. A part with none has no `id`. */
  readonly idMessage: string | undefined;
  readonly fields: readonly FieldEntry[];
}

/** One tier, with its fields and its headings, each in the order of its closed list. */
export interface TierEntries {
  /** What an author writes as `type`. */
  readonly type: string;
  /** The name of the tier in the names of its rules, such as `work-plan`. */
  readonly name: string;
  /** What the head of the template says beside, from the `skos:scopeNote` of the tier. */
  readonly note: string | undefined;
  readonly fields: readonly FieldEntry[];
  readonly headings: readonly TemplateEntry[];
}

/** Something that a template needs and the ontology does not say. */
export interface TemplateGap {
  readonly name: 'template-gap';
  /** The term that lacks it, such as `plan:title`. */
  readonly term: string;
  /** The tier or the part in which the term stands. */
  readonly within: string;
  readonly lacks:
    | 'a definition'
    | 'a spelling'
    | 'a closed shape'
    | 'a message in its rule'
    | 'a rule or an example';
  readonly message: string;
}

/** Why no template can be made. */
export type TemplateError = TemplateGap | GraphError | ContextError;

/**
 * What a closed list allows and no author writes as a field: a plan's type, which the template
 * gives by itself, and the facts that the loader adds. The ontology tells these from fields in its
 * comments alone. A new one that is missing here has no rule and no example, so it is refused by name.
 */
const ADDED_BY_PROGRAM: ReadonlySet<string> = new Set([
  RDF_TYPE,
  `${PLAN}heldIn`,
  `${PLAN}lineCount`,
  `${PLAN}characterCount`,
]);

/** Where a term stands. */
interface Place {
  /** The tier or the part, by the name that its rules open with. */
  readonly within: string;
  /** The words of the context that hold there. */
  readonly words: JsonObject;
  readonly facts: OntologyFacts;
}

/** What is read, or every gap that is in the way. */
type Read<T> = Result<T, readonly TemplateGap[]>;

/** The gap of a term that lacks something, or none where it lacks nothing. */
function gapWhere(
  isLacking: boolean,
  term: string,
  within: string,
  lacks: TemplateGap['lacks'],
): readonly TemplateGap[] {
  if (!isLacking) {
    return [];
  }
  const short = term.startsWith(PLAN) ? `plan:${term.slice(PLAN.length)}` : term;
  const message = `${within}: ${short} lacks ${lacks}.`;
  return [{ name: 'template-gap', term: short, within, lacks, message }];
}

function gapsOf(read: Read<unknown>): readonly TemplateGap[] {
  return read.ok ? [] : read.error;
}

/** Put together everything that was read, or every gap in any of it. */
function together<T>(reads: readonly Read<T>[]): Read<readonly T[]> {
  const gaps = reads.flatMap(gapsOf);
  return gaps.length === 0 ? ok(reads.flatMap((read) => (read.ok ? [read.value] : []))) : err(gaps);
}

/** The name of what a closed shape closes: a tier, or a part. */
const closedBy = (shape: string): string => ruleName(shape).replace(/-no-other$/u, '');

/** The rule of a field or a heading, by the word that an author types. */
function ruleOf(term: string, word: string, { within, facts }: Place): RuleFacts | undefined {
  const dashed = word.toLowerCase().replaceAll(/[ _]/gu, '-');
  const section = facts.terms.get(term)?.isSection === true ? 'section-' : '';
  return facts.rules.get(`${within}-${section}${dashed}`);
}

/** Read the message of a term's rule. A term with no rule has an example in its place. */
function readMessage(term: string, word: string, place: Place): Read<string | undefined> {
  const rule = ruleOf(term, word, place);
  const example = place.facts.terms.get(term)?.example;
  const gaps =
    rule === undefined
      ? gapWhere(example === undefined, term, place.within, 'a rule or an example')
      : gapWhere(rule.message === undefined, term, place.within, 'a message in its rule');
  return gaps.length === 0 ? ok(rule?.message) : err(gaps);
}

/** Read what is said of a field and of a heading alike. */
function readEntry(term: string, place: Place): Read<TemplateEntry> {
  const { definition, example } = place.facts.terms.get(term) ?? {};
  const word = wordOf(term, place.words)?.[0];
  const noDefinition = gapWhere(definition === undefined, term, place.within, 'a definition');
  if (word === undefined) {
    return err([...noDefinition, ...gapWhere(true, term, place.within, 'a spelling')]);
  }
  const message = readMessage(term, word, place);
  return definition !== undefined && message.ok
    ? ok({ word, definition, message: message.value, example })
    : err([...noDefinition, ...gapsOf(message)]);
}

/** Whether a field takes a list. With no rule to say that it takes one value, its example says which. */
function takesMany(term: string, { word, example }: TemplateEntry, place: Place): boolean {
  if (place.facts.terms.get(term)?.isList === true) {
    return true;
  }
  const rule = ruleOf(term, word, place);
  return rule === undefined ? example?.startsWith('- ') === true : !rule.single.has(term);
}

function readField(term: string, place: Place): Read<FieldEntry> {
  const entry = readEntry(term, place);
  const shape = place.facts.parts.get(term);
  const part = shape === undefined ? ok(undefined) : readPart(term, shape, place);
  return entry.ok && part.ok
    ? ok({ ...entry.value, many: takesMany(term, entry.value, place), part: part.value })
    : err([...gapsOf(entry), ...gapsOf(part)]);
}

/**
 * Read what stands inside a field, where the field's own words come first and hide those outside.
 *
 * A part that contained itself would be read without end, and the stack would overflow: the
 * ontology has none.
 */
function readPart(term: string, shape: string, outside: Place): Read<PartEntry> {
  const { facts } = outside;
  const own = wordsIn(wordOf(term, outside.words)?.[1]);
  const within = closedBy(shape);
  const place = { within, words: { ...own, ...outside.words, ...own }, facts };
  const terms = facts.members.get(shape) ?? [];
  const fields = together(terms.map((inner) => readField(inner, place)));
  const idRule = facts.rules.get(`${within}-id`);
  const isSilent = idRule !== undefined && idRule.message === undefined;
  const idGaps = gapWhere(isSilent, 'id', within, 'a message in its rule');
  return fields.ok && idGaps.length === 0
    ? ok({ idMessage: idRule?.message, fields: fields.value })
    : err([...idGaps, ...gapsOf(fields)]);
}

function readTier({ tier, note, shape }: TierFacts, facts: OntologyFacts): Read<TierEntries> {
  const { words } = facts;
  const type = wordOf(tier, words)?.[0];
  if (type === undefined || shape === undefined) {
    return err([
      ...gapWhere(type === undefined, tier, 'the tiers', 'a spelling'),
      ...gapWhere(shape === undefined, tier, 'the tiers', 'a closed shape'),
    ]);
  }
  const place = { within: closedBy(shape), words, facts };
  const terms = (facts.members.get(shape) ?? []).filter((term) => !ADDED_BY_PROGRAM.has(term));
  const isHeading = (term: string): boolean => facts.terms.get(term)?.isSection === true;
  const inFront = terms.filter((term) => !isHeading(term));
  const fields = together(inFront.map((term) => readField(term, place)));
  const headings = together(terms.filter(isHeading).map((term) => readEntry(term, place)));
  return fields.ok && headings.ok
    ? ok({ type, name: place.within, note, fields: fields.value, headings: headings.value })
    : err([...gapsOf(fields), ...gapsOf(headings)]);
}

/**
 * Give what the template of every tier needs, in the order of the tiers' names.
 *
 * @returns the entries of each tier; or the error of the context or of the engine; or every gap in
 *   the ontology, each once, though a part may stand in several tiers
 */
export function templateEntries(
  ontology: PlanningOntology,
): Result<readonly TierEntries[], readonly TemplateError[]> {
  const facts = askOntology(ontology);
  if (!facts.ok) {
    return err([facts.error]);
  }
  const tiers = together(facts.value.tiers.map((tier) => readTier(tier, facts.value)));
  return tiers.ok
    ? tiers
    : err([...new Map(tiers.error.map((found) => [found.message, found])).values()]);
}
