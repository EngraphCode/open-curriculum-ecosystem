/** The templates of the plans against the planning ontology, and the words of the framework's texts, as a process. */

import { randomBytes } from 'node:crypto';

import { runAsProcess, together } from '../../plans/command-result.js';
import { checkOnePerson } from '../../plans/reference/one-person.js';
import { runReferenceCommand } from '../../plans/reference/reference-command.js';
import { writeText } from '../portability/portability-fs.js';

const digits = (count: number): string => randomBytes(count).toString('hex').slice(0, count);
const mint = { now: Date.now(), digits };

await runAsProcess(async (input) => {
  const templates = await runReferenceCommand({
    ...input,
    mint,
    writeFile: async (file, text) => writeText(input.cwd, file, text, []),
  });
  return input.argv.length === 0 ? together([templates, await checkOnePerson(input)]) : templates;
});
