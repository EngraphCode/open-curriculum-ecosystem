import type { WorkflowMeta } from '../../workflow-build/workflow-meta.js';

/** The scan: one scanner for each section and each brief. */
export const meta = {
  name: 'concept-extraction-scan',
  description: 'Scan every section of the texts with each brief, one small agent for each pair',
  phases: [{ title: 'Scan', detail: 'one section and one brief for each agent, 12 at once' }],
} as const satisfies WorkflowMeta;
