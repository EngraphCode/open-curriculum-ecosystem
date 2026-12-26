import type { WorkflowMeta } from '../../workflow-build/workflow-meta.js';

/** The reading and the judging, in one workflow, since the judges settle what the readers name. */
export const meta = {
  name: 'concept-extraction-judge',
  description: 'Readers look for doubts and for the same concept, and judges settle those',
  phases: [
    { title: 'Read', detail: 'one reader for each file of findings, 12 at once' },
    { title: 'Judge', detail: 'one judge for each three files' },
  ],
} as const satisfies WorkflowMeta;
