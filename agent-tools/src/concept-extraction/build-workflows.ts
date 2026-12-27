/**
 * Builds the four workflow scripts, each one self-contained file, with the build that the
 * corpus-analysis workflows use.
 *
 * @packageDocumentation
 */

import {
  buildStageArtefact,
  type StageDefinition,
  type WorkflowBuildConfig,
} from '../workflow-build/workflow-builder.js';
import { meta as compareMeta } from './workflows/compare.meta.js';
import { meta as judgeMeta } from './workflows/judge.meta.js';
import { meta as scanMeta } from './workflows/scan.meta.js';
import { meta as scoreMeta } from './workflows/score.meta.js';

const FROM = 'src/concept-extraction/workflows';

const STAGES: readonly StageDefinition[] = [
  { name: 'scan', entry: `${FROM}/scan.workflow.ts`, meta: scanMeta },
  { name: 'judge', entry: `${FROM}/judge.workflow.ts`, meta: judgeMeta },
  { name: 'compare', entry: `${FROM}/compare.workflow.ts`, meta: compareMeta },
  { name: 'score', entry: `${FROM}/score.workflow.ts`, meta: scoreMeta },
];

/** These workflows take their data as arguments and write their schemas out: nothing is inlined. */
const nothingInlined = { name: 'nothing-inlined', setup: () => undefined };

const CONFIG: WorkflowBuildConfig = {
  outDir: 'dist/concept-extraction/workflows',
  agentSchemasPlugin: nothingInlined,
  makeRunDataPlugin: () => nothingInlined,
};

/** Each script with its file name. Throws where one breaks the harness's contract. */
export async function buildWorkflows(): Promise<
  readonly { readonly file: string; readonly source: string }[]
> {
  return Promise.all(
    STAGES.map(async (stage) => {
      const built = await buildStageArtefact({ config: CONFIG, stage });
      if (!built.ok) {
        throw built.error;
      }
      return { file: `${stage.name}.workflow.mjs`, source: built.value };
    }),
  );
}
