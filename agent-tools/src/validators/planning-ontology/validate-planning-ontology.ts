/** The check of the planning ontology as a process. It reads no clock: the cases name their time. */

import { runCasesCommand } from '../../plans/cases/cases-command.js';
import { runAsProcess } from '../../plans/command-result.js';

await runAsProcess(runCasesCommand);
