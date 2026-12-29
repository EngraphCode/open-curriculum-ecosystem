/** Proves that a file of themes can say nothing but its scheme and its concepts, wherever the file is. */

import { describe, expect, it } from 'vitest';

import { readOntology } from './build-graph.js';
import { ontologyFiles } from './test-helpers/samples.js';
import { PLAN } from './vocabulary.js';

const LIST = `
@prefix dcterms: <http://purl.org/dc/terms/> .
@prefix owl: <http://www.w3.org/2002/07/owl#> .
@prefix plan: <${PLAN}> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
@prefix skos: <http://www.w3.org/2004/02/skos/core#> .
@prefix theme: <https://terms.example.org/theme/> .
@prefix themes: <https://terms.example.org/themes/> .
themes:garden a skos:ConceptScheme ; dcterms:identifier "1" ; rdfs:label "Garden"@en ;
  skos:definition "All of it."@en ; plan:themesOf "garden" .
theme:soil a skos:Concept ; dcterms:identifier "2" ; skos:inScheme themes:garden ;
  rdfs:label "soil"@en ; skos:definition "What seeds grow in."@en .
`;

const read = (more: string): ReturnType<typeof readOntology> =>
  readOntology({
    ...ontologyFiles,
    themes: [
      { path: 'themes.ttl', text: LIST },
      { path: 'elsewhere/more.ttl', text: LIST + more },
    ],
  });

describe('a file of themes', () => {
  it('may hold a scheme and its concepts', () => {
    expect(read('theme:water a skos:Concept ; skos:inScheme themes:garden .').ok).toBe(true);
  });

  it.each([
    ['a step', 'plan:liveToWritten a plan:Step ; plan:fromState plan:live .'],
    ['a state', 'theme:met a plan:State .'],
    ['a class', 'theme:Tier a owl:Class .'],
    ['a property', 'theme:colour a owl:DatatypeProperty .'],
    ['a label on a term of the ontology', 'plan:WorkPlan rdfs:label "Task"@en .'],
    ['a concept that is a term of the ontology', 'plan:met a skos:Concept .'],
    ['that a theme is a term of the ontology', 'theme:soil owl:sameAs plan:met .'],
    ['a kind of a class', 'theme:soil rdfs:subClassOf plan:Plan .'],
    ['a node in the place of a text', 'theme:soil rdfs:label plan:met .'],
    ['a node with no address', '[] a skos:Concept .'],
    ['whose themes a concept is', 'theme:soil plan:themesOf "garden" .'],
    ['a scheme in another scheme', 'themes:garden skos:inScheme themes:garden .'],
    ['a scheme that is not in the file', 'theme:soil skos:inScheme themes:field .'],
  ])('may not hold %s', (_, statement) => {
    const result = read(statement);

    expect(result).toMatchObject({ ok: false, error: { name: 'bad-themes' } });
    expect(!result.ok && result.error.message).toMatch(/^elsewhere\/more\.ttl: /u);
  });
});
