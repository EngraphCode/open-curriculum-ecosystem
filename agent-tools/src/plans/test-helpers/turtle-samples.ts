/** The invented delivery plan and work plan of the samples, as the command reads them: in Turtle. */

import { PLAN, PLAN_BASE } from '../vocabulary.js';
import { CRITERION, DELIVERY_PLAN, PROOF, WORK_PLAN, type WorkPlanFields } from './samples.js';

/** What a plan in Turtle opens with. */
export const PLAN_PREFIXES = `@prefix : <${PLAN_BASE}> .
@prefix p: <${PLAN}> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .
`;

/** The same delivery plan, as Turtle. */
export const deliveryPlanTurtle = `${PLAN_PREFIXES}
:${DELIVERY_PLAN} a p:DeliveryPlan ;
  p:title "The terms" ;
  p:summary "One list of terms that every plan uses." ;
  p:intent "They agree." .
`;

/** The same work plan, as Turtle. */
export const workPlanTurtle = ({
  proofKind = 'test',
  agreedAt = '2026-01-01T09:00:00Z',
}: WorkPlanFields = {}): string => `${PLAN_PREFIXES}
:${WORK_PLAN} a p:WorkPlan ;
  p:title "Write the terms" ;
  p:serves :${DELIVERY_PLAN} ;
  p:hasCriterion :${CRITERION} ;
  p:agreedAt "${agreedAt}"^^xsd:dateTime ;
  p:summary "They are written down." .
:${CRITERION} p:text "The terms load" ; p:hasProof :${PROOF} .
:${PROOF} p:proofKind p:${proofKind} .
`;
