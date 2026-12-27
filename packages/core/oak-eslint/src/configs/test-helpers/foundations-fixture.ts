/**
 * The rule blocks of the Capability Foundations for one of their folders, over a
 * list of layers the test holds, and what one of our rules reported, for the
 * tests that lint a text in memory.
 */
import type { TSESLint } from '@typescript-eslint/utils';

import { foundationsFolder, type FoundationsFolder } from '../foundations-folder.js';
import { foundationsRuleBlocks } from '../foundations-rules.js';
import { lintFixture } from './lint-fixture.js';

const LAYERS = ['parts', 'steps', 'structures', 'top'];

const BUILT_INS = ['fs', 'fs/promises'];

function folderNamed(name: string, layers: readonly string[]): FoundationsFolder {
  const answer = foundationsFolder(name, JSON.stringify(layers));
  if (!answer.ok) {
    throw new Error(answer.reason);
  }
  return answer.folder;
}

export function foundationsBlocks(
  name: string,
  layers: readonly string[] = LAYERS,
): TSESLint.FlatConfig.ConfigArray {
  return foundationsRuleBlocks({ folder: folderNamed(name, layers), builtinModules: BUILT_INS });
}

/** One report of a rule of ours: its line, and the section it links to. */
export interface OurReport {
  readonly line: number;
  readonly section: string | undefined;
}

const LINK = /packages\/foundations\/README\.md#(?<section>[a-z-]+)$/u;

/** What one of our rules reported, among everything a lint reported. */
export function reportsOf(
  rule: string,
  messages: readonly Pick<TSESLint.Linter.LintMessage, 'line' | 'message' | 'ruleId'>[],
): readonly OurReport[] {
  return messages
    .filter((message) => message.ruleId === `@oaknational/${rule}`)
    .map(({ line, message }) => ({ line, section: LINK.exec(message)?.groups?.section }));
}

/** A message of ours: the rule's name at its start, the README section it links to at its end. */
const OURS =
  /(?<name>foundations-[a-z-]+): .* How: packages\/foundations\/README\.md#(?<section>[a-z-]+)$/u;

/** Our own refusals of a text, each as its name and the section it links to. */
export function refusals(
  config: TSESLint.FlatConfig.ConfigArray,
  file: string,
  code: string,
): readonly string[] {
  return lintFixture(config, code, file)
    .messages.map((message) => OURS.exec(message.message)?.groups)
    .filter((groups) => groups !== undefined)
    .map(({ name, section }) => `${name} > ${section}`);
}

// ESLint loads its rules at the first lint. Doing that here, as part of the
// import, keeps the load out of the time of whichever case comes first.
lintFixture(foundationsBlocks('parts'), '', 'a/index.ts');
