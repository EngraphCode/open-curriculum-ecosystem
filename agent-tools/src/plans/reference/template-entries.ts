/**
 * What the template of each tier needs, joined from what the ontology says and given as data.
 *
 * No tier and no field of an author is named here: those are data, in the ontology.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import type { JsonObject } from '../../core/json.js';
import { ruleName, type PlanningOntology } from '../build-graph.js';
import { PLAN, RDF_TYPE } from '../vocabulary.js';
import { valueEntries, type ValueEntry } from './closed-lists.js';
import { wordOf, wordsInside } from './context-words.js';
import {
  askOntology,
  type FactsError,
  type OntologyFacts,
  type RuleFacts,
} from './ontology-facts.js';
import { gapsOf, gapWhere, together, type Read, type TemplateGap } from './template-gaps.js';
import type { SizeLimits, TierFacts } from './tier-facts.js';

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
  /** The values that it allows, where the ontology closes their list. */
  readonly values: readonly ValueEntry[];
  /** What stands inside it, where it has fields of its own. */
  readonly part: PartEntry | undefined;
}

/** What stands inside a field. Every part has an `id` too, which no template has to say. */
export interface PartEntry {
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
  /** The most that its file may hold. */
  readonly limits: SizeLimits | undefined;
  /** Where its file lies in the folder of plans, such as `work-plans/<name>.ttl`. */
  readonly file: string | undefined;
  /** What the five answers say at this tier, and the plan above does not. */
  readonly answers: string | undefined;
  readonly fields: readonly FieldEntry[];
  readonly headings: readonly TemplateEntry[];
}

/** Why no template can be made. */
export type TemplateError = TemplateGap | FactsError;

/**
 * What a closed list allows and no author writes as a field: a plan's type, which the template
 * gives by itself, and the facts that the loader adds. The ontology tells these from fields in its
 * comments alone. A new one that is missing here has no rule and no example, so it is refused by name.
 */
const ADDED_BY_PROGRAM: ReadonlySet<string> = new Set([
  RDF_TYPE,
  `${PLAN}summary`,
  `${PLAN}pageHeading`,
  `${PLAN}lineCount`,
  `${PLAN}characterCount`,
  `${PLAN}frontMatterCount`,
  `${PLAN}frontMatterCommentCount`,
  `${PLAN}tickedBoxCount`,
  `${PLAN}leftEmpty`,
  `${PLAN}hasGain`,
  `${PLAN}gainNotRead`,
  `${PLAN}idBefore`,
  `${PLAN}readFrom`,
  `${PLAN}filePath`,
]);

/** Where a term stands. */
interface Place {
  /** The tier whose template is made, by the name that its rules open with. */
  readonly tier: string;
  /** The tier or the part, by the name that its rules open with. */
  readonly within: string;
  /** The words of the context that hold there. */
  readonly words: JsonObject;
  readonly facts: OntologyFacts;
}

/** The name of what a closed shape closes: a tier, or a part. */
const closedBy = (shape: string): string => ruleName(shape).replace(/-no-other$/u, '');

/** A word that an author types, as the names of its rules spell it. */
const dashedOf = (word: string): string => word.toLowerCase().replaceAll(/[ _]/gu, '-');

/**
 * The rule of a field or a heading, by the word that an author types: one of its own, one that every
 * level shares, or the one that asks for one of several fields.
 */
function ruleOf(term: string, word: string, { within, facts }: Place): RuleFacts | undefined {
  const dashed = dashedOf(word);
  const section = facts.terms.get(term)?.isSection === true ? 'section-' : '';
  return [`${within}-${section}${dashed}`, `plan-${dashed}`, `${within}-one`]
    .map((name) => facts.rules.get(name))
    .find((rule) => rule !== undefined);
}

/**
 * The rule that a tier has of its own for a field of a part, such as `job-card-proof-command`. Its
 * template says what that rule says, and the template of every other tier what the part's rule says.
 */
const ruleOfTier = (word: string, { tier, within, facts }: Place): RuleFacts | undefined =>
  facts.rules.get(`${tier}-${within}-${dashedOf(word)}`);

/** Read the message of a term's rule. A term with no rule has an example in its place. */
function readMessage(term: string, word: string, place: Place): Read<string | undefined> {
  const rule = ruleOf(term, word, place);
  const example = place.facts.terms.get(term)?.example;
  const gaps =
    rule === undefined
      ? gapWhere(example === undefined, term, place.within, 'a rule or an example')
      : gapWhere(rule.message === undefined, term, place.within, 'a message in its rule');
  return gaps.length === 0 ? ok(ruleOfTier(word, place)?.message ?? rule?.message) : err(gaps);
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
  const rule = ruleOf(term, word, place);
  return rule === undefined ? example?.startsWith('- ') === true : !rule.single.has(term);
}

/** Read the values that a field allows. None is said of a field whose list is not closed. */
function readValues(term: string, word: string, place: Place): Read<readonly ValueEntry[]> {
  const { within, words } = place;
  const [ofTier = [], ofPart = []] = [ruleOfTier(word, place), ruleOf(term, word, place)].map(
    (rule) => rule?.values.filter((one) => one.term === term),
  );
  const listed = ofTier.length === 0 ? ofPart : ofTier;
  const inside = wordsInside(term, words);
  const gaps = listed.flatMap(({ value, definition }) => [
    ...gapWhere(definition === undefined, value, within, 'a definition'),
    ...gapWhere(wordOf(value, inside) === undefined, value, within, 'a spelling'),
  ]);
  return gaps.length === 0 ? ok(valueEntries(listed, inside)) : err(gaps);
}

function readField(term: string, place: Place): Read<FieldEntry> {
  const entry = readEntry(term, place);
  const values = entry.ok ? readValues(term, entry.value.word, place) : ok([]);
  const shape = place.facts.parts.get(term);
  const part = shape === undefined ? ok(undefined) : readPart(term, shape, place);
  if (!entry.ok || !values.ok || !part.ok) {
    return err([...gapsOf(entry), ...gapsOf(values), ...gapsOf(part)]);
  }
  const many = takesMany(term, entry.value, place);
  return ok({ ...entry.value, many, values: values.value, part: part.value });
}

/**
 * Read what stands inside a field.
 *
 * A part that contained itself would be read without end, and the stack would overflow: the
 * ontology has none.
 */
function readPart(term: string, shape: string, { tier, facts, words }: Place): Read<PartEntry> {
  const place = { tier, within: closedBy(shape), words: wordsInside(term, words), facts };
  const terms = (facts.members.get(shape) ?? []).filter((inner) => !ADDED_BY_PROGRAM.has(inner));
  const fields = together(terms.map((inner) => readField(inner, place)));
  return fields.ok ? ok({ fields: fields.value }) : fields;
}

function readTier({ tier, shape, ...said }: TierFacts, facts: OntologyFacts): Read<TierEntries> {
  const { words } = facts;
  const type = wordOf(tier, words)?.[0];
  if (type === undefined || shape === undefined) {
    return err([
      ...gapWhere(type === undefined, tier, 'the tiers', 'a spelling'),
      ...gapWhere(shape === undefined, tier, 'the tiers', 'a closed shape'),
    ]);
  }
  const name = closedBy(shape);
  const place = { tier: name, within: name, words, facts };
  const terms = (facts.members.get(shape) ?? []).filter((term) => !ADDED_BY_PROGRAM.has(term));
  const isHeading = (term: string): boolean => facts.terms.get(term)?.isSection === true;
  const inFront = terms.filter((term) => !isHeading(term));
  const fields = together(inFront.map((term) => readField(term, place)));
  const headings = together(terms.filter(isHeading).map((term) => readEntry(term, place)));
  return fields.ok && headings.ok
    ? ok({ type, name, ...said, fields: fields.value, headings: headings.value })
    : err([...gapsOf(fields), ...gapsOf(headings)]);
}

/**
 * Give what the template of every tier needs, in the order of the tiers' names.
 *
 * @returns the entries of each tier; or why the ontology gives no facts; or every gap in the
 *   ontology, each once, though a part may stand in several tiers
 */
export function templateEntries(
  ontology: PlanningOntology,
): Result<readonly TierEntries[], readonly TemplateError[]> {
  const facts = askOntology(ontology);
  if (!facts.ok) {
    return facts;
  }
  const tiers = together(facts.value.tiers.map((tier) => readTier(tier, facts.value)));
  return tiers.ok
    ? tiers
    : err([...new Map(tiers.error.map((found) => [found.message, found])).values()]);
}
