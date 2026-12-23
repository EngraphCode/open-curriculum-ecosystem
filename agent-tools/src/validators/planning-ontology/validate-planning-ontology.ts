/** The check of the planning ontology as a process. It reads no clock: a case names its time. */

import { runAsProcess } from '../../plans/command-result.js';
import { runValidateCommand } from '../../plans/validate-command.js';

await runAsProcess(runValidateCommand);
