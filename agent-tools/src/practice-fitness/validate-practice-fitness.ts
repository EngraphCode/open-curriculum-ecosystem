#!/usr/bin/env node

export {
  classifyFitnessZone,
  CRITICAL_RATIO,
  estimateTokensFromContentChars,
  evaluateFitnessFile,
  extractFitnessContentText,
  FITNESS_MODE_INFORMATIONAL,
  FITNESS_MODE_STRICT,
  FITNESS_MODE_STRICT_HARD,
  formatFitnessResponseDiscipline,
  formatFitnessResult,
  getMode,
  runPracticeFitnessCheck,
  shouldInspectFitnessPath,
  worstZone,
} from './index.js';

import { isEntryModule } from '../core/entry-module.js';
import { runPracticeFitnessCheck } from './index.js';

if (isEntryModule(import.meta.url, process.argv[1])) {
  const exitCode = await runPracticeFitnessCheck();
  process.exit(exitCode);
}
