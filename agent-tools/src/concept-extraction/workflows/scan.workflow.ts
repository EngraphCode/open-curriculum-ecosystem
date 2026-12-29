/**
 * The scan: one scanner for each section and each brief, or one for each section with all the briefs.
 *
 * @remarks
 * The findings are read from the workflow's journal by `concept-extraction join`, so a run that is
 * cut short loses nothing that was found. `part` and `parts` share one scan out over several
 * workflows side by side; `only` runs again the pairs that failed.
 *
 * @packageDocumentation
 */

import { runCapped } from '../../corpus-analysis/run-orchestration.js';
import type { DerivedJsonSchema } from '../../corpus-analysis/workflows/agent-schemas.js';
import type {
  HarnessAgent,
  HarnessLog,
  HarnessParallel,
  HarnessPhase,
} from '../../corpus-analysis/workflows/harness-types.js';
import { renderAllKinds, renderBrief } from '../briefs.js';
import { WORDS_ASKED_FOR } from '../coverage.js';
import { BRIEF_FORMS, chooseScans } from './accounting.js';
import { AT_ONCE, choiceArg, countArg, listArg, powerArg, textArg } from './run-args.js';
import { allKindsSchema, scanSchema } from './schemas.js';

declare const agent: HarnessAgent;
declare const parallel: HarnessParallel;
declare const phase: HarnessPhase;
declare const log: HarnessLog;
declare const args: unknown;

type Scan = ReturnType<typeof chooseScans>[number];

interface ScanTotals {
  readonly scanners: number;
  /**
   * The pairs of a section and a brief whose scanner did not come back, as `only` takes them. Only
   * the join sees who did not open the section.
   */
  readonly failed: readonly string[];
}

const sectionPrompt = (path: string, answer: string): string => `
## The section

Read this one file whole with the Read tool, and open nothing else: ${path}
What stands above the line "=== TEXT ===" tells you where the section belongs. Use it to understand the text and for \`lead_in\`. Take findings only from below that line.
In \`first_words\`, copy the first ${WORDS_ASKED_FOR} words that stand below that line, or all of them where there are fewer: they show that you read the text. If you could not open or read the file, write "not read" there and give no findings.
${answer}`;

export async function main(): Promise<ScanTotals> {
  phase('Scan');
  const folder = textArg(args, 'folder');
  const run = { subject: textArg(args, 'subject'), reader: textArg(args, 'audience') };
  const scanner = powerArg(args, 'scanner');
  const form = choiceArg(args, 'brief', BRIEF_FORMS, 'all-kinds');
  const scans = chooseScans({
    brief: form,
    sections: countArg(args, 'sections'),
    kinds: listArg(args, 'kinds'),
    only: listArg(args, 'only'),
    part: countArg(args, 'part', 1),
    parts: countArg(args, 'parts', 1),
  });
  const start = (prompt: string, label: string, schema: DerivedJsonSchema): Promise<unknown> =>
    agent(prompt, { label, phase: 'Scan', agentType: 'concept-scanner', ...scanner, schema });
  const scanOne = ({ section, briefs }: Scan): Promise<unknown> => {
    const path = `${folder}/sections/${section}.md`;
    const [brief] = briefs;
    if (form === 'all-kinds' || brief === undefined) {
      const answer = `Return section "${section}", those words and your findings, each in the list of its kind.`;
      return start(
        renderAllKinds(briefs, run) + sectionPrompt(path, answer),
        `${section}, ${briefs.length} kinds`,
        allKindsSchema(section, briefs),
      );
    }
    const answer = `Return section "${section}", kind "${brief.kind}", those words and your findings.`;
    return start(
      renderBrief(brief, run) + sectionPrompt(path, answer),
      `${section} ${brief.kind}`,
      scanSchema(section, brief),
    );
  };
  log(`${scans.length} scanners, ${AT_ONCE} at once`);
  const results = await runCapped(scans, AT_ONCE, scanOne, parallel);
  return {
    scanners: scans.length,
    failed: scans.filter((_, i) => !results[i]).flatMap(({ pairs }) => pairs),
  };
}
