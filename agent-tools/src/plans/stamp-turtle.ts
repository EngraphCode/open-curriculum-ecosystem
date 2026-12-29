/**
 * The stamp of a plan that is held as Turtle: what its page would be given, put into the text of
 * the file, with every other character left as it was.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';
import type { PlanText } from '@oaknational/graph-ingest/front-matter';
import { err, ok, type Result } from '@oaknational/result';

import type { PlanningOntology } from './build-graph.js';
import { planWordsOf } from './plan-words.js';
import { readTurtle } from './read-turtle.js';
import { TO_BE_GIVEN, type Fault } from './stamp-edit.js';
import { AGREES_TO, HAS_VERSION, NEW_VERSION, putInText, type Given } from './stamp-turtle-put.js';
import { judge, type Due } from './stamp.js';
import { joinEntries } from './turtle-entries.js';
import { pageAsRead } from './turtle-page.js';
import { plansIn } from './turtle-subjects.js';
import { versionOf, type Mint } from './uuid-v7.js';
import { PLAN, PLAN_BASE } from './vocabulary.js';

const HAS_AGREEMENT = `${PLAN}hasAgreement`;

/** The addresses that a plan gives by one relationship. */
const valuesOf = (quads: readonly Quad[], subject: string, property: string): readonly string[] =>
  quads
    .filter((one) => one.subject.value === subject && one.predicate.value === property)
    .map(({ object }) => object.value);

/** What the statements have that a page is given or refused for, and that is told here in the words of Turtle. */
function faultIn(quads: readonly Quad[], plan: string): Fault | undefined {
  const asksForId = quads.some(({ subject, object }) =>
    [subject, object].some(
      ({ termType, value }) => termType === 'NamedNode' && value === PLAN_BASE + TO_BE_GIVEN,
    ),
  );
  if (asksForId) {
    return {
      name: 'new-id',
      message: `In Turtle an id is an address, which the stamp does not give, so \`${TO_BE_GIVEN}\` cannot stand for one. Print an id with \`pnpm agent-tools:plans --ids 1\`, and put it in the place of \`${TO_BE_GIVEN}\` wherever that part is named.`,
    };
  }
  // A page with several versions in an agreement keeps the `new` among them, since none is its one value.
  const several = valuesOf(quads, plan, HAS_AGREEMENT)
    .map((one) => valuesOf(quads, one, AGREES_TO))
    .find((agreed) => agreed.length > 1 && agreed.includes(NEW_VERSION));
  if (several !== undefined) {
    return {
      name: 'bad-value',
      message: `An agreement has ${String(several.length)} versions, and asks for one with \`${TO_BE_GIVEN}\`. Leave one \`agreesTo\`, and stamp it again.`,
    };
  }
  const versions = valuesOf(quads, plan, HAS_VERSION);
  return versions.length > 1
    ? {
        name: 'bad-value',
        message: `The plan has ${String(versions.length)} versions. Leave one \`hasVersion\`, and stamp it again.`,
      }
    : undefined;
}

/** A fault of the page, without its line, which is none of the file. */
const ofNoLine = ({ name, message }: Fault): Fault => ({
  name,
  message: message.replace(/^Line \d+: /u, ''),
});

/** Say what a plan is due by the text of its page, or what its statements ask for that cannot be given. */
async function dueTo(
  page: PlanText,
  quads: readonly Quad[],
  address: string,
  ontology: PlanningOntology,
): Promise<Result<Due, readonly Fault[]>> {
  const fault = faultIn(quads, address);
  if (fault !== undefined) {
    return err([fault]);
  }
  const judged = await judge(page, ontology);
  return judged.ok ? ok(judged.value.due) : err(judged.error.map(ofNoLine));
}

/** Each version that the plan is due, its own and that of each agreement that asks for one. */
function givenTo(address: string, quads: readonly Quad[], due: Due, mint: Mint): Given {
  const asking = valuesOf(quads, address, HAS_AGREEMENT).filter((one) =>
    valuesOf(quads, one, AGREES_TO).includes(NEW_VERSION),
  );
  return {
    plan: address,
    isCard: due.isCard,
    agreed: new Map(asking.map((one) => [one, versionOf(due.agreed, mint)])),
    own: due.own === undefined ? undefined : versionOf(due.own, mint),
  };
}

/**
 * Give a plan in Turtle the versions that its page would be given, in the text of its file. A text
 * that has its version, or that holds no plan, comes back as it was. Where a version cannot be put
 * in its place, or an id is asked for, the reason comes back in place of the text.
 *
 * @param plan - the plan with the text of its file, and not that of its page
 */
export async function stampTurtle(
  plan: PlanText,
  mint: Mint,
  ontology: PlanningOntology,
): Promise<Result<string, readonly Fault[]>> {
  const { path, text } = plan;
  const { page: terms } = planWordsOf(ontology);
  const page = await pageAsRead({ path, text }, terms, path);
  if (!page.ok) {
    return err([page.error]);
  }
  const quads = readTurtle([{ path, text }]);
  if (!quads.ok) {
    return err([quads.error]);
  }
  // Beside its entries, a plan whose type is not known would be one of several such things, and not be found.
  const [address] = plansIn(joinEntries(quads.value, terms).quads, terms);
  if (page.value === undefined || address === undefined) {
    return ok(text);
  }
  const due = await dueTo({ ...plan, text: page.value.text }, quads.value, address, ontology);
  if (!due.ok) {
    return due;
  }
  const put = putInText(text, quads.value, givenTo(address, quads.value, due.value, mint));
  return put.ok ? put : err([put.error]);
}
