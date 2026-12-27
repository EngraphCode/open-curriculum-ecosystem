import type { WorkflowMeta } from '../../workflow-build/workflow-meta.js';

/** The comparison of the findings with a list that there is already. */
export const meta = {
  name: 'concept-extraction-compare',
  description: 'Hold the findings against a list that there is already, in both directions',
  phases: [
    { title: 'Compare', detail: 'one comparer for each file of findings, 12 at once' },
    { title: 'Check', detail: 'judges check each gap against the text, forty to a judge' },
  ],
} as const satisfies WorkflowMeta;
