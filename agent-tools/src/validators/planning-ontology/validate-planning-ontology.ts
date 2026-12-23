/** The run of the planning ontology's cases as a process. It reads no clock: a case names its time. */

import { runCaseCommand } from '../../plans/case-command.js';
import { runAsProcess } from '../../plans/command-result.js';

await runAsProcess(runCaseCommand);
