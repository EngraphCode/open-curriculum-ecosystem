/**
 * Invented answer queries over the two sample plans, by the name of the file of each. They have
 * the columns of the ontology's own, and conditions that are no more than a test needs.
 */

const PREFIX = 'PREFIX plan: <https://example.org/oce/planning#>';

export const answerQueries: Readonly<Record<string, string>> = {
  'requests.rq': `${PREFIX}
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
SELECT ?repository ?standing (false AS ?isNamed) WHERE {
  ?request a plan:Request ; plan:readFrom ?repository ; plan:standing/rdfs:label ?standing }`,
  'requests-not-looked-up.rq': `${PREFIX}
SELECT ?plan ?title ?id WHERE { ?plan plan:title ?title ; plan:asksFor ?id }`,
  'request-list.rq': `${PREFIX}
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
SELECT ?id ?standing ?at ?words WHERE {
  ?request a plan:Request ; plan:standing/rdfs:label ?standing ;
    plan:hasWording [ plan:text ?words ; plan:saidAt|plan:saidOn ?said ] .
  BIND(STRAFTER(STR(?request), "/planning/") AS ?id) BIND(STR(?said) AS ?at) } ORDER BY ?at ?words`,
  'events.rq': `${PREFIX}
SELECT ?plan ?title ?event ?count ?done WHERE { ?plan plan:happened ?event ; plan:title ?title BIND(3 AS ?count) BIND(3 AS ?done) }`,
  'not-advanced.rq': `${PREFIX}
SELECT ?plan ?title ?text WHERE { ?plan plan:notAdvanced ?text ; plan:title ?title }`,
  'goals-in-force.rq': `${PREFIX}
SELECT ?set ?since ?goal ?place ?text WHERE { ?set plan:inForceSince ?since }`,
  'candidates.rq': `${PREFIX}
SELECT ?plan ?title WHERE { ?plan a plan:WorkPlan ; plan:title ?title }`,
  'blocked.rq': `${PREFIX}
SELECT ?plan ?title ?reason ?other ?otherTitle WHERE { ?plan plan:blockedBy ?reason }`,
  'live-plans.rq': `${PREFIX}
SELECT ?plan ?title (1 AS ?open) (0 AS ?done) (0 AS ?stopped) WHERE {
  ?plan a plan:DeliveryPlan ; plan:title ?title }`,
  'idle.rq': `${PREFIX}
SELECT ?plan ?title WHERE { ?plan a plan:StrategicPlan ; plan:title ?title }`,
  'yielded.rq': `${PREFIX}
SELECT ?plan ?title ?alone WHERE { ?plan plan:yieldedPlace ?title BIND(true AS ?alone) }`,
  'unwritten-proofs.rq': `${PREFIX}
SELECT ?plan ?title ("It is lent." AS ?criterion) ("test" AS ?kind) ("alpha/tests/a.test.ts" AS ?file) WHERE { ?plan a plan:DeliveryPlan ; plan:title ?title }`,
  'without-an-agreement.rq': `${PREFIX}
SELECT ?plan ?title ("bug fix" AS ?kind) ("open" AS ?state) ?thing ?thingTitle (false AS ?covered) WHERE {
  ?plan plan:restores/plan:toThing ?thing ; plan:title ?title . ?thing plan:title ?thingTitle }`,
  'map.rq': `${PREFIX}
SELECT ?plan ?title ?parent WHERE { ?plan plan:title ?title . OPTIONAL { ?plan plan:serves ?parent } }`,
};
