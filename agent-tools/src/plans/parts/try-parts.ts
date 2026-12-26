/** The search for parts of a rule that no case misses, as a process. */

import { runAsProcess } from '../command-result.js';
import { runPartsCommand } from './parts-command.js';

await runAsProcess(runPartsCommand);
