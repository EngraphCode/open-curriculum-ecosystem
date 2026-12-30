/** One set of goals in Turtle, and the terms by which it is read, for the tests of goals. */

import { unwrap } from '@oaknational/result';

import { readTurtle } from '../read-turtle.js';
import { PLAN, PLAN_BASE } from '../vocabulary.js';
import type { GoalFile } from '../goals/read-goals.js';

const START = `${PLAN_BASE}01a2d000-0000-7000-8000-0000000000`;

/** The address of a part of the sample, by its last two digits. */
export const partOfSample = (digits: string): string => `${START}${digits}`;

/** One goal with two statements, what shows it met, the plan that carries it, and one signature. */
export const GOALS = `@prefix g: <${START}> .
@prefix plan: <${PLAN}> .
g:00 a plan:GoalSet ; plan:hasGoal g:01 ; plan:hasGoalSignature g:51 .
g:01 a plan:Goal ; plan:goalPlace 1 ;
  plan:hasGoalStatement g:11 , g:12 ; plan:metWhen g:13 ; plan:carriedBy g:14 .
g:11 a plan:GoalStatement ; plan:goalPlace 1 ; plan:goalText "Tools are found." .
g:12 a plan:GoalStatement ; plan:goalPlace 2 ; plan:goalText "Nobody asks." .
g:13 a plan:GoalStatement ; plan:goalPlace 1 ; plan:goalText "A visitor finds one." .
g:14 a plan:GoalCarrier ; plan:carryingPlan g:99 ; plan:carriesInPart true .
g:51 a plan:GoalSignature ; plan:coversGoal g:01 ; plan:signedMark "new" .
`;

/** The sample as a file, with other text where a test gives one. */
export const goalFile = (text: string = GOALS, path = 'goals/2027-01-05.ttl'): GoalFile => ({
  repository: 'alpha',
  path,
  text,
});

/** The terms for the parts that a set of goals may hold, as Turtle. */
export const GOAL_TERMS = `@prefix plan: <${PLAN}> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
plan:Goal rdfs:subClassOf plan:GoalPart .
plan:GoalStatement rdfs:subClassOf plan:GoalPart .
plan:GoalCarrier rdfs:subClassOf plan:GoalPart .
plan:GoalSignature rdfs:subClassOf plan:GoalPart .`;

/** The same, as they are read. */
export const TERMS = unwrap(readTurtle([{ path: 'planning.ttl', text: GOAL_TERMS }]));
