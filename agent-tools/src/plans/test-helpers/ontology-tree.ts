/** The sample ontology, its queries and its cases, as files of a repository in `/repo`. */

import { typeSafeEntries } from '@oaknational/type-helpers';

import { answerQueries } from './answer-queries.js';
import { deliveryPlanText, NOW, ontologyFiles, workPlanText } from './samples.js';

export const ONTOLOGY = '.agent/ontologies/planning';
export const CASES = `${ONTOLOGY}/cases`;
export const PAGE = '.agent/plans/impact-areas.md';

type Tree = Readonly<Record<string, string>>;

const inRepo = (files: Tree): Tree =>
  Object.fromEntries(typeSafeEntries(files).map(([file, text]) => [`/repo/${file}`, text]));

const filesIn = (
  folder: string,
  files: readonly { readonly path: string; readonly text: string }[],
): Tree =>
  Object.fromEntries(files.map(({ path, text }) => [`${ONTOLOGY}/${folder}${path}`, text]));

const THEME = `<https://example.org/oce/theme/soil> a <http://www.w3.org/2004/02/skos/core#Concept> ;
  <http://www.w3.org/2000/01/rdf-schema#label> "soil" ;
  <http://www.w3.org/2004/02/skos/core#definition> "What seeds grow in" .`;

/** The ontology's files where the commands look for them, and the page that its themes copy. */
export const ontologyTree: Tree = inRepo({
  [PAGE]: '| Area | What it covers |\n| --- | --- |\n| `soil` | What seeds grow in |\n',
  ...filesIn('', [
    ontologyFiles.context,
    ...ontologyFiles.terms,
    { path: 'themes.ttl', text: THEME },
  ]),
  ...filesIn('shapes/', ontologyFiles.shapes),
  ...filesIn('queries/rules/', ontologyFiles.ruleQueries),
  ...filesIn(
    'queries/answers/',
    typeSafeEntries(answerQueries).map(([path, text]) => ({ path, text })),
  ),
});

/** The change that breaks the rule about proofs, and the place where it is broken. */
export const BAD_PROOF = {
  at: ['alpha/work-plan.md'],
  changes: [{ in: 'alpha/work-plan.md', from: 'kind: test', to: 'kind: reading' }],
};

/** A change near it, which breaks no rule. */
export const TWIN = [{ in: 'alpha/work-plan.md', from: 'The terms load', to: 'They load' }];

/** The base set of the cases, and cases of the rule about proofs alone. */
export const caseFiles: Tree = inRepo({
  [`${CASES}/ground.json`]: JSON.stringify({ now: NOW, places: [], ids: {} }),
  [`${CASES}/themes.ttl`]: '',
  [`${CASES}/plans/alpha/delivery-plan.md.case`]: deliveryPlanText,
  [`${CASES}/plans/alpha/work-plan.md.case`]: workPlanText(),
  [`${CASES}/plans-that-ended/alpha/.DS_Store`]: '',
  [`${CASES}/records/alpha/.DS_Store`]: '',
  [`${CASES}/prints.json`]: JSON.stringify({ prints: [] }),
  [`${CASES}/rules/proofs.json`]: JSON.stringify({
    cases: [{ rule: 'proof-kind', refused: [BAD_PROOF], twins: [TWIN] }],
  }),
});
