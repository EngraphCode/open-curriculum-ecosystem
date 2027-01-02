/** Three small templates of plans, as files of a repository in `/repo`, and the ids in a text. */

import { PROJECT_FOLDER } from '../reference/template-files.js';
import { PLAN, PLAN_BASE, VERSION_BASE } from '../vocabulary.js';
import { ontologyTree } from './ontology-tree.js';

const PREFIXES = `@prefix v: <${VERSION_BASE}> .
@prefix : <${PLAN_BASE}> .
@prefix p: <${PLAN}> .
`;

/** An id of the templates, by its last digits. */
const id = (last: string): string => `01900000-0000-7000-8000-0000000000${last}`;

const vision = `# Copy this file.

${PREFIXES}
:${id('01')}
  a p:Vision ;
  p:hasVersion v:${id('f1')} ;
  # p:title: Its name.
  p:title "Beans for all" ;
  p:visionOf :${id('e1')} ;
  p:hasAgreement :${id('02')} .

:${id('02')}
  p:agreesTo v:${id('f2')} .

:${id('03')}
  a p:Entry ;
  p:place 1 ;
  p:text "Everybody has beans." ;
  p:entryOf :${id('01')} ;
  p:ofField p:theVision .

:${id('04')}
  a p:Entry ;
  p:place 2 ;
  p:text "They grow them." ;
  p:entryOf :${id('01')} ;
  p:ofField p:theVision ;
  p:layoutBefore " " .
`;

const deliveryPlan = `${PREFIXES}
:${id('11')}
  a p:DeliveryPlan ;
  p:hasVersion v:${id('f3')} ;
  p:title "A bed of beans" ;
  p:state p:live ;
  p:workKind p:newWork ;
  p:serves :${id('12')} ;
  p:advances :${id('13')} ;
  p:hasStoppingCriterion :${id('14')} ;
  p:hasCheckpoint :${id('15')},
    :${id('16')},
    :${id('1b')} ;
  p:hasStage :${id('17')} .

:${id('12')}
  p:toPlan :${id('e2')} .

:${id('13')}
  p:place 1 ;
  p:toCriterion :${id('e3')} .

:${id('14')}
  p:place 1 .

:${id('1a')}
  a p:Entry ;
  p:place 1 ;
  p:text "Nothing grows, :and nobody waters it." ;
  p:entryOf :${id('14')} ;
  p:ofField p:text ;
  p:readAs p:asStop .

:${id('15')}
  p:place 1 ;
  p:checkpointKind p:tripwire ;
  p:limitedBy :${id('18')} .

:${id('18')}
  p:toStoppingCriterion :${id('14')} .

:${id('16')}
  p:place 2 ;
  p:checkpointKind p:afterFirstWorkPlan ;
  p:comesAfter :${id('19')} .

:${id('19')}
  p:toPlan :${id('e4')} .

:${id('1b')}
  p:place 3 ;
  p:checkpointKind p:beforePullRequest ;
  p:comesBefore :${id('1c')} .

:${id('1c')}
  p:toPullRequest :${id('1d')} .

:${id('17')}
  p:place 1 ;
  p:hasPullRequest :${id('1d')} .

:${id('1d')}
  p:place 1 ;
  p:carries :${id('1e')} .

:${id('1e')}
  p:toPlan :${id('e4')} .
`;

const workPlan = `${PREFIXES}
:${id('21')}
  a p:WorkPlan ;
  p:hasVersion v:${id('f4')} ;
  p:title "Dig the bed" ;
  p:state p:done ;
  p:estimateMinutes 8 ;
  p:serves :${id('22')} ;
  p:writes "garden/bed.ts",
    "garden/bed.test.ts" ;
  p:findsFirst :${id('23')} ;
  p:hasDecision :${id('24')} ;
  p:hasCriterion :${id('25')} ;
  p:hasGain :${id('27')} .

:${id('22')}
  p:toPlan :${id('11')} .

:${id('23')}
  p:place 1 ;
  p:path "garden/README.md" .

:${id('24')}
  p:place 1 ;
  p:question "How deep?" .

:${id('25')}
  p:place 1 ;
  p:hasProof :${id('26')} .

:${id('26')}
  p:proofKind p:test ;
  p:runs "garden/bed.test.ts" .

:${id('28')}
  a p:Entry ;
  p:place 1 ;
  p:text "The bed is deep." ;
  p:entryOf :${id('26')} ;
  p:ofField p:shows ;
  p:readAs p:asProof .

:${id('27')}
  a p:Gain ;
  p:place 1 ;
  p:who "The gardener" .
`;

const strategicPlan = `${PREFIXES}
:${id('31')}
  a p:StrategicPlan ;
  p:hasVersion v:${id('f5')} ;
  p:title "Beans in every street" ;
  p:state p:active ;
  p:hasGain :${id('32')} .

:${id('32')}
  a p:Gain ;
  p:place 1 ;
  p:who "A neighbour" .

:${id('33')}
  a p:Entry ;
  p:place 1 ;
  p:text "One asked for beans in May." ;
  p:entryOf :${id('32')} ;
  p:ofField p:happened .
`;

const at = (name: string): string => `/repo/${PROJECT_FOLDER}/plans/${name}.ttl.template`;

/** The templates of a vision, a delivery plan and a work plan, under names that do not say which is which. */
export const planTemplates: Readonly<Record<string, string>> = {
  [at('beans')]: vision,
  [at('beds/one')]: deliveryPlan,
  [at('beds/two')]: workPlan,
};

/** The template of a strategic plan, with somebody who gains and a time when it happened. */
export const strategicPlanTemplate: Readonly<Record<string, string>> = {
  [at('streets')]: strategicPlan,
};

const CONTEXT = '/repo/.agent/ontologies/planning/context.jsonld';
const TERMS = '/repo/.agent/ontologies/planning/planning.ttl';

/** The sample ontology, with the level and the words that the templates have beside it. */
export const ontologyOfTemplates: Readonly<Record<string, string>> = {
  ...ontologyTree,
  [CONTEXT]: (ontologyTree[CONTEXT] ?? '')
    .replace(
      `"version":"${PLAN}hasVersion"`,
      `"Vision":"${PLAN}Vision","version":{"@id":"${PLAN}hasVersion","@type":"@id"}`,
    )
    .replace(
      `"kind":{"@id":"${PLAN}proofKind"`,
      `"shows":"${PLAN}shows","kind":{"@id":"${PLAN}proofKind"`,
    ),
  [TERMS]: `${ontologyTree[TERMS] ?? ''}\nplan:Vision rdfs:subClassOf plan:Plan .\n`,
};

const ID = /[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[0-9a-f]{4}-[0-9a-f]{12}/gu;

/** Every id in a text, each once, in the order in which the text first has it. */
export const idsIn = (text: string): readonly string[] => [
  ...new Set(Array.from(text.matchAll(ID), ([found]) => found)),
];

/** A text below its prefixes, with a number in the place of each id, the same wherever the id stands. */
export function numbered(text: string): string {
  const ids = idsIn(text);
  return text
    .replaceAll(ID, (found) => String(ids.indexOf(found) + 1))
    .split('\n\n')
    .slice(1)
    .join('\n\n');
}
