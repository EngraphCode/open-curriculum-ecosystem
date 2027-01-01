/**
 * Plan files to one graph, or to every fault in them.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import type { PlanContext } from './expand.js';
import { fitPlan } from './fit-plan.js';
import { addressOfField } from './groups.js';
import { loadPlan, type LoadedPlan, type ReadPlan } from './load-plan.js';
import { idsOf, idsStandingIn, readPlanIds, withoutNamelessParts } from './plan-ids.js';
import { readContext } from './read-context.js';
import { readAsFarAsItGoes, readFrontMatter, type PlanFileParts } from './read-front-matter.js';
import { badRepositories } from './repositories.js';
import { typedValues } from './typed-values.js';
import type {
  FrontMatterError,
  FrontMatterGraph,
  FrontMatterMap,
  FrontMatterOptions,
  LeftOutField,
  PlanFault,
  PlanOrigin,
  PlanText,
} from './types.js';

/**
 * Turn the text of plan files into one graph.
 *
 * On any fault it returns the faults of every file, and no graph. A link to an id that stands anywhere
 * in a file that could not be read is no fault, since it is not known to be broken. No link is looked up
 * where the files are read as far as they go, or are only a part of the set, and nor is one in a
 * field that `mayLeadOutside` names.
 *
 * @param files - every file of the set, since a link may point to any of them, unless `isPartOfSet` is given
 * @param options - the context, the base address and the headings a page may have
 */
export async function loadFrontMatter(
  files: readonly PlanText[],
  options: FrontMatterOptions,
): Promise<Result<FrontMatterGraph, readonly FrontMatterError[]>> {
  const context = await readContext(options);
  if (!context.ok) {
    return context;
  }
  const unnameable = badRepositories(files);
  if (unnameable.length > 0) {
    return err(unnameable);
  }
  const read = await readPlans(files, options, context.value);
  const plans = valuesOf(read);
  const unread = files.filter((_, index) => read[index]?.ok === false);
  const known = looksUpLinks(options) ? addressesKnown(plans, unread, options) : undefined;
  const loaded: Result<LoadedPlan, readonly FrontMatterError[]>[] = [];
  for (const plan of read) {
    loaded.push(
      plan.ok
        ? inFile(plan.value.origin, await loadPlan(plan.value, plans, context.value, known))
        : plan,
    );
  }
  const faults = loaded.flatMap((plan) => (plan.ok ? [] : plan.error));
  return faults.length > 0 ? err(faults) : ok(joinPlans(valuesOf(loaded), context.value));
}

/** Every address that a link may lead to: what the files give, and what is not known to be given by none. */
function addressesKnown(
  plans: readonly ReadPlan[],
  unread: readonly PlanText[],
  options: FrontMatterOptions,
): ReadonlySet<string> {
  const ids = [
    ...plans.flatMap((plan) => idsOf(plan.ids)),
    ...unread.flatMap(({ text }) => idsStandingIn(text)),
    ...(options.idsElsewhere ?? []),
  ];
  return new Set([...ids.map((id) => `${options.base}${id}`), ...addressesOutside(plans, options)]);
}

/** Every address that is typed in a field whose link may lead to something that no file gives. */
const addressesOutside = (
  plans: readonly ReadPlan[],
  { base, mayLeadOutside = new Set() }: FrontMatterOptions,
): readonly string[] =>
  plans
    .flatMap(({ frontMatter }) => typedValues(frontMatter))
    .filter(({ key }) => mayLeadOutside.has(key))
    .map(({ value }) => `${base}${value}`);

/** True where the files are the whole set, and each is read whole. */
const looksUpLinks = ({
  asFarAsItGoes = false,
  isPartOfSet = false,
}: FrontMatterOptions): boolean => !asFarAsItGoes && !isPartOfSet;

/** Read every file, and fit one of another time to the context. */
async function readPlans(
  files: readonly PlanText[],
  options: FrontMatterOptions,
  context: PlanContext,
): Promise<readonly Result<ReadPlan, readonly FrontMatterError[]>[]> {
  const read: Result<ReadPlan, readonly FrontMatterError[]>[] = [];
  for (const file of files) {
    const plan = readPlan(file, options);
    read.push(plan.ok && options.asFarAsItGoes ? ok(await fitPlan(plan.value, context)) : plan);
  }
  return read;
}

function readPlan(
  { repository, path, pathInGraph, text, idBefore, isRecord = false }: PlanText,
  { headings, asFarAsItGoes = false, mayBeEmpty = new Set() }: FrontMatterOptions,
): Result<ReadPlan, readonly FrontMatterError[]> {
  const origin = { repository, path };
  const known = isRecord ? undefined : headings;
  const read = asFarAsItGoes ? partsAsFar(text, known) : readFrontMatter(text, known);
  if (!read.ok) {
    return inFile(origin, read);
  }
  const ids = readPlanIds(read.value.frontMatter);
  if (!ids.ok) {
    return inFile(origin, ids);
  }
  const said = { origin, pathInGraph, ids: ids.value, idBefore, isRecord };
  return ok({
    leftOut: [],
    ...read.value,
    ...setApart(read.value.frontMatter, mayBeEmpty),
    ...said,
  });
}

/** Take out each field that is an empty list and may be one, and give its word. */
function setApart(
  { fields, ...rest }: FrontMatterMap,
  mayBeEmpty: ReadonlySet<string>,
): Pick<ReadPlan, 'frontMatter' | 'leftEmpty'> {
  const isEmpty = ({ key, value }: FrontMatterMap['fields'][number]): boolean =>
    mayBeEmpty.has(key) && value.kind === 'list' && value.items.length === 0;
  return {
    frontMatter: { ...rest, fields: fields.filter((field) => !isEmpty(field)) },
    leftEmpty: fields.filter(isEmpty).map(({ key }) => key),
  };
}

/** Read what a file has of today's form, or say why it cannot be told what it says. */
function partsAsFar(
  text: string,
  headings: readonly string[] | undefined,
): Result<PlanFileParts & Pick<ReadPlan, 'leftOut'>, readonly PlanFault[]> {
  const read = readAsFarAsItGoes(text, headings);
  if (!read.ok) {
    return read;
  }
  const { parts, faults, unreadable } = read.value;
  if (unreadable.length > 0) {
    return err(unreadable);
  }
  const named = withoutNamelessParts(parts.frontMatter);
  return ok({ ...parts, frontMatter: named.frontMatter, leftOut: [...faults, ...named.faults] });
}

/** Name the file beside each of its faults. */
function inFile<T>(
  origin: PlanOrigin,
  result: Result<T, readonly PlanFault[]>,
): Result<T, readonly FrontMatterError[]> {
  return result.ok ? result : err(result.error.map((fault) => ({ ...fault, ...origin })));
}

function valuesOf<T, E>(results: readonly Result<T, E>[]): readonly T[] {
  return results.flatMap((result) => (result.ok ? [result.value] : []));
}

/** Say beside a field that is left out which property it is, where the context has one for it. */
function withProperty(fault: PlanFault, context: unknown): Omit<LeftOutField, keyof PlanOrigin> {
  const { key, under = [] } = fault;
  const property = addressOfField(key === undefined ? under : [...under, key], context);
  return property === undefined ? fault : { ...fault, property };
}

/** One graph of all the plans, and the file of every subject in it. */
function joinPlans(plans: readonly LoadedPlan[], { context }: PlanContext): FrontMatterGraph {
  const origins = new Map<string, PlanOrigin>();
  for (const { origin, subjects } of plans) {
    for (const subject of subjects) {
      origins.set(subject, origin);
    }
  }
  const pages = new Map(plans.map(({ address, forms }) => [address, forms]));
  return {
    quads: plans.flatMap(({ quads }) => quads),
    origins,
    pages,
    typed: plans.map(({ origin, values }) => ({ ...origin, values })),
    leftOut: plans.flatMap(({ origin, leftOut }) =>
      leftOut.map((fault) => ({ ...withProperty(fault, context), ...origin })),
    ),
  };
}
