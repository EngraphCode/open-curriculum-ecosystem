/** Proves, over a tree in memory, that the files and folders that the planning command opens are all written down. */

import { map, mapErr } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { provedUnder } from '../../plans/test-helpers/proved.js';
import { deliveryPlanText, ontologyFiles } from '../../plans/test-helpers/samples.js';
import { treeOf } from '../../plans/test-helpers/tree.js';
import { findOpened } from './planning-run-reads.js';

const ONTOLOGY = '.agent/ontologies/planning';
const CASES = `${ONTOLOGY}/cases`;
const CASE = `${CASES}/rules/one/case.json`;
const PAGE = '.agent/plans/impact-areas.md';
const RULE = `${ONTOLOGY}/shapes/edges.ttl`;

const files: Readonly<Record<string, string>> = {
  [`/repo/${PAGE}`]: '| Area | What it covers |\n| --- | --- |\n| `soil` | What seeds grow in |\n',
  [`/repo/${ONTOLOGY}/context.jsonld`]: ontologyFiles.context.text,
  [`/repo/${ONTOLOGY}/planning.ttl`]: ontologyFiles.terms.map(({ text }) => text).join('\n'),
  [`/repo/${ONTOLOGY}/themes.ttl`]: `<https://example.org/t> a <http://www.w3.org/2004/02/skos/core#Concept> ;
    <http://www.w3.org/2000/01/rdf-schema#label> "soil" ;
    <http://www.w3.org/2004/02/skos/core#definition> "What seeds grow in" .`,
  ...Object.fromEntries(
    ontologyFiles.shapes.map(({ path, text }) => [`/repo/${ONTOLOGY}/shapes/${path}`, text]),
  ),
  [`/repo/${ONTOLOGY}/queries/rules/.DS_Store`]: '',
  ...provedUnder(`/repo/${CASES}`),
  [`/repo/${CASES}/base/themes.ttl`]: '',
  [`/repo/${CASES}/base/alpha/delivery-plan.md`]: deliveryPlanText,
  [`/repo/${CASE}`]: JSON.stringify({ rows: [7], passes: true }),
};

describe('findOpened', () => {
  it.each([
    ['a case', CASE],
    ['the folder of the parts', `${CASES}/parts`],
    ['a file of rules', RULE],
    ['the page of themes', PAGE],
  ])('names %s, from the root of the repository', async (_, place) => {
    const opened = await findOpened('/repo', treeOf(files));

    expect(map(opened, (places) => places.includes(place))).toEqual({ ok: true, value: true });
  });

  it.each([
    [PAGE, 'impact-areas.md'],
    [`${ONTOLOGY}/context.jsonld`, 'context.jsonld'],
  ])('is refused where %s is not there, and says so', async (gone, name) => {
    const rest = Object.fromEntries(
      Object.entries(files).filter(([file]) => file !== `/repo/${gone}`),
    );
    const opened = await findOpened('/repo', treeOf(rest));

    expect(mapErr(opened, (why) => why.includes(name))).toEqual({
      ok: false,
      error: true,
    });
  });
});
