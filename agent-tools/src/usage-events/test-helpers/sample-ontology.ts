/**
 * A small ontology of usage events, as text: a few fields, their words, and one
 * rule of each sort that the ontology's own has. No test reads a file.
 */

const USAGE = 'https://terms.example.org/usage-events#';
const FOLDER = '/repo/.agent/ontologies/usage-events';

const CONTEXT = {
  '@version': 1.1,
  '@base': 'https://terms.example.org/usage-events/',
  id: '@id',
  type: '@type',
  UsageEvent: `${USAGE}UsageEvent`,
  serves: {
    '@id': `${USAGE}serves`,
    '@type': '@vocab',
    '@context': { '@base': 'https://terms.example.org/planning/', none: `${USAGE}none` },
  },
  run: { '@id': `${USAGE}run`, '@type': '@vocab', '@context': { review: `${USAGE}review` } },
  role: { '@id': `${USAGE}role`, '@type': '@vocab', '@context': { reviewer: `${USAGE}reviewer` } },
  started_at: {
    '@id': `${USAGE}startedAt`,
    '@type': 'http://www.w3.org/2001/XMLSchema#dateTime',
  },
  ended_at: {
    '@id': `${USAGE}endedAt`,
    '@type': 'http://www.w3.org/2001/XMLSchema#dateTime',
  },
  turns: `${USAGE}turns`,
  tokens: `${USAGE}tokens`,
  model: `${USAGE}model`,
  effort: { '@id': `${USAGE}effort`, '@type': '@vocab', '@context': { medium: `${USAGE}medium` } },
  input: `${USAGE}input`,
};

const PREFIXES = `
@prefix usage: <${USAGE}> .
@prefix rule: <https://terms.example.org/usage-events-shapes#> .
@prefix rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
@prefix sh: <http://www.w3.org/ns/shacl#> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .
`;

const TERMS = `${PREFIXES}
usage:UsageEvent rdfs:label "UsageEvent" .
usage:serves rdfs:label "serves" . usage:run rdfs:label "run" . usage:role rdfs:label "role" .
usage:startedAt rdfs:label "started_at" . usage:endedAt rdfs:label "ended_at" .
usage:input rdfs:label "input" . usage:turns rdfs:label "turns" .
usage:tokens rdfs:label "tokens" . usage:model rdfs:label "model" . usage:effort rdfs:label "effort" .
usage:none a usage:Absence ; rdfs:label "none" .
usage:review a usage:RunKind ; rdfs:label "review" .
usage:medium a usage:Effort ; rdfs:label "medium" .
`;

const ROLES = `${PREFIXES}
usage:reviewer a usage:Role ; rdfs:label "reviewer" .
`;

const SHAPES = `${PREFIXES}
rule:event a sh:NodeShape ;
  sh:targetSubjectsOf usage:heldIn ;
  sh:property rule:field-value-type , rule:field-value-serves , rule:field-value-run ,
    rule:field-value-role , rule:field-value-started-at , rule:field-value-turns .
rule:field-value-type a sh:PropertyShape ;
  sh:path rdf:type ; sh:hasValue usage:UsageEvent ; sh:message "type" .
rule:field-value-serves a sh:PropertyShape ;
  sh:path usage:serves ; sh:minCount 1 ;
  sh:pattern "^https://terms.example.org/(planning/[0-9a-f-]{36}|usage-events#none)$" ;
  sh:message "serves" .
rule:field-value-run a sh:PropertyShape ;
  sh:path usage:run ; sh:minCount 1 ; sh:class usage:RunKind ; sh:message "run" .
rule:field-value-role a sh:PropertyShape ;
  sh:path usage:role ; sh:minCount 1 ; sh:class usage:Role ; sh:message "role" .
rule:field-value-started-at a sh:PropertyShape ;
  sh:path usage:startedAt ; sh:pattern "Z$" ; sh:message "started_at" .
rule:field-value-turns a sh:PropertyShape ;
  sh:path usage:turns ; sh:datatype xsd:integer ; sh:message "turns" .
rule:field-value-input a sh:PropertyShape ;
  sh:targetObjectsOf usage:tokens ;
  sh:path usage:input ; sh:datatype xsd:integer ; sh:message "input" .
rule:field-value-effort a sh:PropertyShape ;
  sh:targetObjectsOf usage:tokens ;
  sh:path usage:effort ; sh:minCount 1 ; sh:class usage:Effort ; sh:message "effort" .
rule:open-string-model a sh:PropertyShape ;
  sh:targetObjectsOf usage:tokens ;
  sh:path usage:model ; sh:pattern "^claude-[a-z0-9-]+$" ; sh:message "model" .
`;

/** A rule as a query: the offenders that `where` finds, with this message. */
export function queryText(where: string, message: string): string {
  return `PREFIX usage: <${USAGE}>
PREFIX sh: <http://www.w3.org/ns/shacl#>
SELECT ?subject (sh:Violation AS ?severity) (${message} AS ?message) WHERE { ${where} }`;
}

/** The files of the sample, by their whole paths, for a repository at `/repo`. */
export const ONTOLOGY_FILES: Readonly<Record<string, string>> = {
  [`${FOLDER}/context.jsonld`]: JSON.stringify({ '@context': CONTEXT }),
  [`${FOLDER}/usage-events.ttl`]: TERMS,
  [`${FOLDER}/roles.ttl`]: ROLES,
  [`${FOLDER}/shapes/event.ttl`]: SHAPES,
  [`${FOLDER}/queries/form/field-value-time.rq`]: queryText(
    '?subject usage:endedAt ?end . BIND(YEAR(?end) AS ?year) FILTER(!BOUND(?year))',
    '"ended_at"',
  ),
};

/** The path of a file of the ontology, as {@link ONTOLOGY_FILES} has it. */
export function inOntology(file: string): string {
  return `${FOLDER}/${file}`;
}
