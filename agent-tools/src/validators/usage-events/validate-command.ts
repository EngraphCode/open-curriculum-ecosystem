/**
 * The check of the usage events ontology: every case of the form gives what it
 * says, every rule has a case that breaks it, the words are spelled alike, and
 * the kind of fact that an event is the home of has no other home.
 *
 * @packageDocumentation
 */

import { ok, type Result } from '@oaknational/result';

import {
  couldNotRun,
  type CommandInput,
  type CommandResult,
  type CouldNotRunError,
} from '../../plans/command-result.js';
import { onOneLine } from '../../plans/print.js';
import { checkEvent, refusalLine } from '../../usage-events/check-event.js';
import { readEventOntology, type EventOntology } from '../../usage-events/event-ontology.js';
import { RULES } from '../../usage-events/types.js';
import { checkHomes } from './check-homes.js';
import { checkWords } from './check-words.js';
import { readCases, type EventCase } from './read-cases.js';

/** Check the event of each case, and say of each that did not give what it says what it gave. */
async function runCases(
  cases: readonly EventCase[],
  ontology: EventOntology,
): Promise<Result<readonly string[], CouldNotRunError>> {
  const faults: string[] = [];
  for (const { name, event, breaks } of cases) {
    const checked = await checkEvent(event, ontology);
    if (!checked.ok) {
      return checked;
    }
    const refusal = checked.value;
    if (refusal?.rule !== breaks) {
      const got = refusal === undefined ? 'it passes' : refusalLine(event.path, refusal);
      faults.push(`${name}: expected ${breaks ?? 'a pass'}, and got: ${got}`);
    }
  }
  return ok(faults);
}

/** The rules that no case breaks, and the want of a case that passes. */
function missingCases(cases: readonly EventCase[]): readonly string[] {
  const broken = new Set(cases.map(({ breaks }) => breaks));
  return [
    ...RULES.filter((rule) => !broken.has(rule)).map((rule) => `no case breaks ${rule}`),
    ...(broken.has(undefined) ? [] : ['no case passes']),
  ];
}

/** Hold the ontology of the repository at `cwd` to its cases. */
export async function runValidateUsageEvents({
  cwd,
  fileSystem,
}: CommandInput): Promise<CommandResult> {
  const ontology = await readEventOntology(cwd, fileSystem);
  if (!ontology.ok) {
    return couldNotRun(ontology.error);
  }
  const read = await readCases(cwd, fileSystem);
  if (!read.ok) {
    return couldNotRun(read.error);
  }
  const { cases, faults } = read.value;
  const wrong = await runCases(cases, ontology.value);
  if (!wrong.ok) {
    return couldNotRun(wrong.error);
  }
  const homes = await checkHomes(cwd, fileSystem, ontology.value.terms);
  if (!homes.ok) {
    return couldNotRun(homes.error);
  }
  const found = [
    ...faults,
    ...wrong.value,
    ...missingCases(cases),
    ...checkWords(ontology.value),
    ...homes.value,
  ];
  return found.length === 0
    ? {
        exitCode: 0,
        output: [`validate-usage-events: OK (${String(cases.length)} cases as expected).`],
        errors: [],
      }
    : {
        exitCode: 1,
        output: [],
        errors: [
          `validate-usage-events: ${String(found.length)} fault(s).`,
          ...found.map((fault) => onOneLine(`- ${fault}`)),
        ],
      };
}
