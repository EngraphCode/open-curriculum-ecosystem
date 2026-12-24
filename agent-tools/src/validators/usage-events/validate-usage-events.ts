/** The check of the usage events ontology as a process. */

import { runAsProcess } from '../../plans/command-result.js';
import { runValidateUsageEvents } from './validate-command.js';

await runAsProcess(runValidateUsageEvents);
