import type { WorkflowMeta } from '../../workflow-build/workflow-meta.js';

/** The scan: one scanner for each section and each brief, or for each section alone. */
export const meta = {
  name: 'concept-extraction-scan',
  description:
    'Scan every section of the texts for the kinds of thing asked for, by one agent a kind or one for all',
  phases: [
    { title: 'Scan', detail: 'one section for each agent, with one brief or with all, 12 at once' },
  ],
} as const satisfies WorkflowMeta;
