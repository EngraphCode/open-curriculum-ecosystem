/**
 * Who gains by a plan, where the file holds each gain as data, given back as the block that a page has
 * under `## Who gains`.
 *
 * All that judges a gain, and the marks of an agreement, were made for that block. So it is made here,
 * to the letter in one form, before anything else looks at the file. What a page can say too, such as a
 * gain that lacks its value, is given as a page has it, and the rules judge it.
 *
 * @packageDocumentation
 */

import { literal, namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { Quad } from '@oaknational/graph-core/term';

import { HAS_GAIN, PART_LABELS, readGains, shownOf, WHO_GAINS, type Gain } from './gain-facts.js';
import type { PageTerms } from './page-terms.js';
import { joinEntries, placeIn, textIn, type JoinedEntries } from './turtle-entries.js';
import { PLACE } from './turtle-order.js';
import { levelsIn, plansIn, saidIn, type Said } from './turtle-subjects.js';
import { PLAN, RDF_TYPE } from './vocabulary.js';

const GAIN = `${PLAN}Gain`;
const WHO = `${PLAN}who`;

/** What the block, or the order of the gains, says already. */
const IN_BLOCK: ReadonlySet<string> = new Set([
  WHO,
  PLACE,
  ...PART_LABELS.map(([name]) => PLAN + name),
]);

/** The statements of a file, with each field in one text and the gains in their block. */
export interface WholePlan extends JoinedEntries {
  /** The statements by which the plan has the gains of its file, in the order of their places. */
  readonly gains: readonly Quad[];
}

/** A gain of the file, with the statement by which a plan has it. */
interface HeldGain extends Gain {
  readonly held: Quad;
  readonly place: number | undefined;
}

/** The text of one gain, as a page has it. */
const linesOf = ({ who, parts }: Gain): string => {
  const labels = new Map(PART_LABELS);
  return [
    `- **${who}**`,
    ...parts.map(({ name, text }) => `  - **${labels.get(name) ?? name}:** ${text}`),
  ].join('\n');
};

/** A text as a page gives it: one that shows its reader nothing is an empty one there. */
const asGiven = (text: string): string => (shownOf(text) === '' ? '' : text);

/** Whether a page would give this gain, and no other. */
function comesBack(gain: Gain): boolean {
  const { gains, notRead } = readGains(linesOf(gain));
  const { who, parts } = gain;
  const meant = [
    { who: asGiven(who), parts: parts.map((one) => ({ ...one, text: asGiven(one.text) })) },
  ];
  return notRead.length === 0 && JSON.stringify(gains) === JSON.stringify(meant);
}

/** Read one gain, or tell what a page could not say of it. */
function gainIn(held: Quad, own: readonly Quad[], faults: string[]): HeldGain {
  const name = `<${held.object.value}>`;
  const objectsOf = (address: string): readonly Quad['object'][] =>
    own.filter(({ predicate }) => predicate.value === address).map(({ object }) => object);
  const textsOf = (address: string): readonly string[] =>
    objectsOf(address).map((object) => {
      const text = textIn(object);
      if (text === undefined) {
        faults.push(
          `\`${address.slice(PLAN.length)}\` of the gain ${name} is to be a text, in no language and of no other type.`,
        );
      }
      return text ?? '';
    });
  const [who = '', ...others] = textsOf(WHO);
  if (others.length > 0) {
    faults.push(`The gain ${name} has more than one \`who\`. Leave one, or make a gain of each.`);
  }
  const parts = PART_LABELS.flatMap(([part]) =>
    textsOf(PLAN + part).map((text) => ({ name: part, text })),
  );
  if (!comesBack({ who, parts })) {
    faults.push(
      `A text of the gain ${name} would be read as something else on a page. Write each on one line, with no space round it, and \`who\` with no \`**\` in it and no star or colon at its end.`,
    );
  }
  const [place, ...more] = objectsOf(PLACE);
  return {
    held,
    who,
    parts,
    place: place === undefined || more.length > 0 ? undefined : placeIn(place),
  };
}

/** The gains of a file by their addresses, the statements that name a gain, and all that is said of other things. */
interface Found {
  readonly gains: Said;
  readonly held: readonly Quad[];
  readonly others: readonly Quad[];
}

function foundIn(quads: readonly Quad[]): Found {
  const gains: Said = new Map(
    [...saidIn(quads)].filter(([, own]) =>
      own.some(({ predicate, object }) => predicate.value === RDF_TYPE && object.value === GAIN),
    ),
  );
  const others = quads.filter(({ subject }) => !gains.has(subject.value));
  // One statement that is made twice is one.
  const held = new Map(
    others
      .filter(({ predicate }) => predicate.value === HAS_GAIN)
      .map((one) => [JSON.stringify([one.subject.value, one.object.value]), one]),
  );
  return {
    gains,
    held: [...held.values()],
    others: others.filter(({ predicate }) => predicate.value !== HAS_GAIN),
  };
}

/** Name each gain that is no thing of its own, or that the plan of the file does not have. */
function refuseUnheld(
  { gains, held }: Found,
  plans: ReadonlySet<string>,
  terms: PageTerms,
): readonly string[] {
  const had = new Set(
    held.filter(({ subject }) => plans.has(subject.value)).map(({ object }) => object.value),
  );
  return [...gains].flatMap(([address, own]) => {
    if (own[0]?.subject.termType === 'BlankNode') {
      return ['A gain has no address. Give each gain one of its own.'];
    }
    if (levelsIn(own, terms).length > 0) {
      return [
        `<${address}> is a plan, and is also said to be a gain. Give the gain an address of its own.`,
      ];
    }
    return had.has(address)
      ? []
      : [
          `The gain <${address}> is held by no plan here. Name it by \`hasGain\` of the plan of this file, and say of the plan of which level it is.`,
        ];
  });
}

/** Name each statement that gives a gain to what is no plan, or that names what is no gain. */
const refuseMisnamed = ({ gains, held }: Found, plans: ReadonlySet<string>): readonly string[] =>
  held.flatMap(({ subject, object }) => {
    if (!gains.has(object.value)) {
      return [
        `\`hasGain\` of <${subject.value}> names <${object.value}>, which is no gain in this file. Say of it that it is a \`Gain\`, or take it out.`,
      ];
    }
    return plans.has(subject.value)
      ? []
      : [
          `<${subject.value}> has the gain <${object.value}>, and is no plan. Only a plan has gains.`,
        ];
  });

/** Read the gains of one plan, in the order of their places. */
function gainsOf(
  plan: string,
  { gains, held, others }: Found,
  faults: string[],
): readonly HeldGain[] {
  if (others.some((one) => one.subject.value === plan && one.predicate.value === WHO_GAINS)) {
    faults.push(
      `<${plan}> has both \`whoGains\` and gains of its own. Take out the one or the others.`,
    );
  }
  const sorted = held
    .filter(({ subject }) => subject.value === plan)
    .map((one) => gainIn(one, gains.get(one.object.value) ?? [], faults))
    .toSorted((a, b) => (a.place ?? 0) - (b.place ?? 0));
  if (sorted.some(({ place }, index) => place !== index + 1)) {
    faults.push(
      `The gains of <${plan}> have no one order. Give each a \`place\`, a whole number counted from 1, with none doubled and none left out.`,
    );
  }
  return sorted;
}

/** Whether a statement of a gain says what neither the block nor the order of the gains says. */
const isBeside = ({ predicate, object }: Quad): boolean =>
  !IN_BLOCK.has(predicate.value) && !(predicate.value === RDF_TYPE && object.value === GAIN);

/** Make the block of the plan's gains, and set aside what no page says of them, for the rules to judge. */
function gainsInBlock({ quads, setAside }: JoinedEntries, terms: PageTerms): WholePlan {
  const found = foundIn(quads);
  const { gains, held, others } = found;
  const plans = new Set(plansIn(others, terms));
  const faults = [...refuseUnheld(found, plans, terms), ...refuseMisnamed(found, plans)];
  if (faults.length > 0 || held.length === 0) {
    return { quads, setAside, gains: [], faults };
  }
  const holders = new Map(held.map(({ subject }) => [subject.value, subject]));
  const inOrder = [...holders].map(([plan, subject]) => ({
    subject,
    own: gainsOf(plan, found, faults),
  }));
  const blocks = inOrder.map(({ subject, own }) =>
    quad(subject, namedNode(WHO_GAINS), literal(own.map(linesOf).join('\n'))),
  );
  return {
    quads: [...others, ...blocks],
    setAside: [...setAside, ...[...gains.values()].flat().filter(isBeside)],
    gains: inOrder.flatMap(({ own }) => own.map((one) => one.held)),
    faults,
  };
}

/** Give the statements of a file as a page could say them: each field in one text, and the gains in their block. */
export function wholePlan(quads: readonly Quad[], terms: PageTerms): WholePlan {
  const joined = joinEntries(quads, terms);
  return joined.faults.length > 0 ? { ...joined, gains: [] } : gainsInBlock(joined, terms);
}
