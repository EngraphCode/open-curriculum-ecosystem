/** The templates of the plans against the planning ontology, and the words of the framework's texts, as a process. */

import { runAsProcess, together } from '../../plans/command-result.js';
import { checkOnePerson } from '../../plans/reference/one-person.js';
import { runReferenceCommand } from '../../plans/reference/reference-command.js';
import { writeText } from '../portability/portability-fs.js';

await runAsProcess(async (input) => {
  const templates = await runReferenceCommand({
    ...input,
    writeFile: async (file, text) => writeText(input.cwd, file, text, []),
  });
  return input.argv.length === 0 ? together([templates, await checkOnePerson(input)]) : templates;
});
