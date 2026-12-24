/**
 * What a run of every case is held to, for the two rules that the samples have as
 * shapes: a part that breaks each of them, and the list that asks for both and for
 * row 7, which a test's own case has to cite.
 */

const FILE = 'alpha/delivery-plan.md';

const PARTS = [
  {
    file: FILE,
    part: 'edges',
    change: { set: [{ kind: 'maybe', plan: '11111111-1111-4111-8111-111111111111' }] },
    breaks: { 'edge-kind': { severity: 'error', places: [FILE] } },
  },
  {
    file: FILE,
    part: 'criteria',
    change: { set: [{ id: '#c1', text: 'It loads', proofs: [{ kind: 'hope', shows: 'It' }] }] },
    breaks: { 'proof-kind': { severity: 'error', places: [`${FILE} [proofs]`] } },
  },
];

const LIST = { rows: [7], rules: { 'edge-kind': 'error', 'proof-kind': 'error' } };

/** The files of the parts and of the first list, under the folder of all cases. */
export function provedUnder(cases: string): Readonly<Record<string, string>> {
  return {
    [`${cases}/parts/work.json`]: JSON.stringify(PARTS),
    [`${cases}/lists/stage-1.json`]: JSON.stringify(LIST),
  };
}
