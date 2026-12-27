import type { WorkflowMeta } from '../../workflow-build/workflow-meta.js';

/** The scoring of a scan against the original texts: an option, for a new kind of text. */
export const meta = {
  name: 'concept-extraction-score',
  description: 'Score the scan of some texts against the originals, above all by what it missed',
  phases: [{ title: 'Score', detail: 'one judge for each group of texts' }],
} as const satisfies WorkflowMeta;
