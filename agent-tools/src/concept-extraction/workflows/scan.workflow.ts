/**
 * The scan: one scanner for each section and each brief.
 *
 * @remarks
 * The findings are read from the workflow's journal by `concept-extraction join`, so a run that is
 * cut short loses nothing that was found. `part` and `parts` share one scan out over several
 * workflows side by side; `only` runs again the pairs that failed.
 *
 * @packageDocumentation
 */

import { runCapped } from '../../corpus-analysis/run-orchestration.js';
import type {
  HarnessAgent,
  HarnessLog,
  HarnessParallel,
  HarnessPhase,
} from '../../corpus-analysis/workflows/harness-types.js';
import { BRIEFS, renderBrief } from '../briefs.js';
import { AT_ONCE, countArg, listArg, numbered, powerArg, textArg } from './run-args.js';
import { scanSchema } from './schemas.js';

declare const agent: HarnessAgent;
declare const parallel: HarnessParallel;
declare const phase: HarnessPhase;
declare const log: HarnessLog;
declare const args: unknown;

interface ScanTotals {
  readonly scans: number;
  readonly findings: number;
  readonly failed: readonly string[];
}

export async function main(): Promise<ScanTotals> {
  phase('Scan');
  const folder = textArg(args, 'folder');
  const run = { subject: textArg(args, 'subject'), reader: textArg(args, 'audience') };
  const scanner = powerArg(args, 'scanner');
  const part = countArg(args, 'part', 1);
  const parts = countArg(args, 'parts', 1);
  const kinds = listArg(args, 'kinds');
  const only = listArg(args, 'only');
  const pairs = numbered('s', countArg(args, 'sections'))
    .flatMap((section) =>
      BRIEFS.map((brief) => ({ section, brief, name: `${section} ${brief.kind}` })),
    )
    .filter(({ brief }) => kinds.length === 0 || kinds.includes(brief.kind))
    .filter(({ name }) => only.length === 0 || only.includes(name))
    .filter((_, i) => i % parts === part - 1);
  log(`${pairs.length} scans, ${AT_ONCE} at once`);
  const results = await runCapped(
    pairs,
    AT_ONCE,
    ({ section, brief, name }) =>
      agent(
        `${renderBrief(brief, run)}
## The section

Read this one file whole with the Read tool, and open nothing else: ${folder}/sections/${section}.md
What stands above the line "=== TEXT ===" tells you where the section belongs. Use it to understand the text and for \`lead_in\`. Take findings only from below that line.
Return section "${section}", kind "${brief.kind}" and your findings.`,
        {
          label: name,
          phase: 'Scan',
          agentType: 'concept-scanner',
          ...scanner,
          schema: scanSchema(section, brief.kind, brief.extra?.[0]),
        },
      ),
    parallel,
  );
  return {
    scans: pairs.length,
    findings: results.reduce((sum, one) => sum + (one?.findings.length ?? 0), 0),
    failed: pairs.filter((_, i) => !results[i]).map(({ name }) => name),
  };
}
