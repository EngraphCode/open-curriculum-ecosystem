/**
 * Invented answer queries over the two sample plans, by the name of the file of each. They have
 * the columns of the ontology's own, and conditions that are no more than a test needs.
 */

const PREFIX = 'PREFIX plan: <https://example.org/oce/planning#>';
const NOTHING_BLOCKED = `${PREFIX}
SELECT ?plan ?reason WHERE { ?plan plan:blockedBy ?reason }`;

export const answerQueries: Readonly<Record<string, string>> = {
  'candidates.rq': `${PREFIX}
SELECT ?plan ?title WHERE { ?plan a plan:WorkPlan ; plan:title ?title }`,
  'blocked-missing.rq': NOTHING_BLOCKED,
  'blocked-ordering.rq': NOTHING_BLOCKED,
  'blocked-pull-request.rq': NOTHING_BLOCKED,
  'blocked-conflict.rq': NOTHING_BLOCKED,
  'live-plans.rq': `${PREFIX}
SELECT ?plan ?title (1 AS ?open) (0 AS ?taken) (0 AS ?closed) WHERE {
  ?plan a plan:DeliveryPlan ; plan:title ?title }`,
  'taken.rq': `${PREFIX}
SELECT ?plan ?title (CONCAT("Ash since ", STR(?at)) AS ?detail) ?under WHERE {
  ?plan plan:takenAt ?at ; plan:title ?title ; plan:serves ?under }`,
  'acting.rq': `${PREFIX}
SELECT ?plan ?title ("stale" AS ?reason) (CONCAT("Ash since ", STR(?at)) AS ?detail) WHERE {
  ?plan plan:takenAt ?at ; plan:title ?title . FILTER(?at < <urn:value:now>) }`,
  'serves.rq': `${PREFIX}
SELECT ?plan ?title ?top ?parent ?order ?slot WHERE {
  ?plan plan:title ?title . OPTIONAL { ?plan plan:serves ?parent }
  OPTIONAL { ?plan a plan:DeliveryPlan . BIND("restores" AS ?top) } }`,
};
