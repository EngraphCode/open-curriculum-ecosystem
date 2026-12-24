/** The templates of the plans against the planning ontology, as a process. */

import { runAsProcess } from '../../plans/command-result.js';
import { runReferenceCommand } from '../../plans/reference/reference-command.js';
import { writeText } from '../portability/portability-fs.js';

await runAsProcess(async (input) =>
  runReferenceCommand({
    ...input,
    writeFile: async (file, text) => writeText(input.cwd, file, text, []),
  }),
);
