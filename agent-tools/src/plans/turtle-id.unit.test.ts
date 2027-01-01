/** Proves which id a text of Turtle gives its plan, where the text has a fault and cannot be parsed. */

import { describe, expect, it } from 'vitest';

import { idsInTurtle } from './turtle-id.js';
import { PLAN, PLAN_BASE } from './vocabulary.js';

const OWN = '01900000-0000-7000-8000-000000000001';
const OTHER = '01900000-0000-7000-8000-000000000002';
const LEVELS = new Set([`${PLAN}Initiative`, `${PLAN}WorkPlan`]);
const PREFIXES = `@prefix : <${PLAN_BASE}> .\n@prefix p: <${PLAN}> .\n`;
const PLAN_OF_OTHER = `:${OTHER} a p:WorkPlan ;`;

const idsIn = (text: string): readonly string[] => idsInTurtle(`${PREFIXES}${text}`, LEVELS);

describe('the id that a text of Turtle with a fault gives its plan', () => {
  it.each([
    ['on one line', `:${OWN} a p:WorkPlan ; a b`],
    ['with its level on the next line', `:${OWN}\n  a p:Initiative ;\n  p:title "A" ; a b`],
    ['after a part with a type of its own', `:${OTHER} a p:Gain .\n:${OWN} a p:WorkPlan ; a b`],
    ['after a link to another plan', `:${OTHER} p:serves :${OWN} .\n:${OWN} a p:WorkPlan ; a b`],
  ])('is found %s', (_, text) => {
    expect(idsIn(text)).toStrictEqual([OWN]);
  });

  it('is each of them where it holds two plans', () => {
    expect(idsIn(`:${OWN} a p:WorkPlan .\n${PLAN_OF_OTHER}`)).toStrictEqual([OWN, OTHER]);
  });

  it.each([
    ['a comment', `# ${PLAN_OF_OTHER}`],
    ['a comment after a statement', `:${OWN} p:title "A" . # ${PLAN_OF_OTHER}`],
    ['a text', `:${OWN} p:title "${PLAN_OF_OTHER}" .`],
    ['a text in single marks', `:${OWN} p:title '${PLAN_OF_OTHER}' .`],
    ['a text with a mark in it', `:${OWN} p:title "a \\" ${PLAN_OF_OTHER}" .`],
    ['a text of several lines', `:${OWN} p:summary """One "line".\n${PLAN_OF_OTHER}\n""" .`],
    ['a text that is not closed', `:${OWN} p:summary """One line.\n${PLAN_OF_OTHER}\n`],
    ['the same words with another prefix', `v${PLAN_OF_OTHER}`],
  ])('is not taken from %s', (_, text) => {
    expect(idsIn(text)).toStrictEqual([]);
  });

  it('is found after a text that holds the mark of a comment', () => {
    expect(idsIn(`:${OTHER} p:title "A # b" . :${OWN} a p:WorkPlan ;`)).toStrictEqual([OWN]);
  });
});
