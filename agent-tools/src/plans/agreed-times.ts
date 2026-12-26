/**
 * When a plan of main says that it was agreed: each time as it was typed, and the latest moment that it
 * can mean. An older form may give a day alone, or a time without its zone. No later agreement is known
 * to be later until that whole span has passed.
 *
 * @packageDocumentation
 */

import { literal, namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { Quad } from '@oaknational/graph-core/term';
import type { FrontMatterGraph, TypedValue } from '@oaknational/graph-ingest/front-matter';

import { planFinder } from './left-out.js';
import { PLAN, XSD_DATE_TIME } from './vocabulary.js';

/** What the word of a field that speaks of an agreement begins with, in every form that there has been. */
const AGREED = 'agreed';
/** A day, with what follows it of a time and a zone, wherever it stands in a value. A part of a second is not read. */
const MOMENT =
  /(\d{4}-\d\d-\d\d)(?:[Tt ](\d\d:\d\d)(:\d\d)?(?:[.,]\d+)?)?(?: ?([Zz]|UTC|GMT|[+-]\d\d:\d\d))?/gu;
/** The zone in which a clock shows a time last of all, by the rules of XML Schema. */
const LAST_ZONE = '-14:00';
const END_OF_DAY = '23:59:59';
/** What is left, in milliseconds, of a second that has begun. */
const REST_OF_SECOND = 999;

function zoneOf(zone: string | undefined): string {
  if (zone === undefined) {
    return LAST_ZONE;
  }
  return zone.includes(':') ? zone : 'Z';
}

/** Give the latest moment that a day, or a day and a time, can mean, or nothing where there is no such day. */
function latestOf([, day = '', minute, second = ':59', zone]: RegExpExecArray): readonly string[] {
  const times = [...(minute === undefined ? [] : [`${minute}${second}`]), END_OF_DAY];
  const moment = times
    .map((time) => Date.parse(`${day}T${time}${zoneOf(zone)}`))
    .find((start) => !Number.isNaN(start));
  return moment === undefined ? [] : [new Date(moment + REST_OF_SECOND).toISOString()];
}

/** Every moment that a value names, each as the latest that it can be. */
export const latestIn = (value: string): readonly string[] =>
  [...value.matchAll(MOMENT)].flatMap(latestOf);

const isOfAgreement = ({ key, under = [] }: TypedValue): boolean =>
  (under[0] ?? key).startsWith(AGREED);

/** Say of each plan the times that its agreement was typed with, whether today's form can hold them or not. */
export function agreedTimeFacts(
  graph: Pick<FrontMatterGraph, 'quads' | 'origins' | 'typed'>,
): readonly Quad[] {
  const planOf = planFinder(graph);
  return graph.typed.flatMap((file) => {
    const plan = planOf(file);
    return plan === undefined
      ? []
      : file.values.filter(isOfAgreement).flatMap(({ value }) => factsOf(plan, value));
  });
}

function factsOf(plan: Quad['subject'], value: string): readonly Quad[] {
  const moments = latestIn(value);
  return moments.length === 0
    ? []
    : [
        quad(plan, namedNode(`${PLAN}agreedAtTyped`), literal(value)),
        ...moments.map((moment) =>
          quad(plan, namedNode(`${PLAN}agreedAtLatest`), literal(moment, namedNode(XSD_DATE_TIME))),
        ),
      ];
}
