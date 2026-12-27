import type { CommandWord } from './gh-command-word.js';
import { basename } from '../shell/interpreter-script.js';

/**
 * Whether `xargs` may give a command an argument that the line does not show.
 * It adds its input as words at the end, unless `-I` names a mark: then each
 * mark is replaced where it stands, inside the word that holds it.
 *
 * @packageDocumentation
 */

/** Options that leave `-I` in force: switches, or a letter that takes a value, after switches or alone. */
const LEAVES_MARK = /^-(?:[0oprtx]+|[0rtx]*[IPRSsEad].*)$/u;
/** An option whose value is the next word. */
const VALUE_IS_NEXT = /^-[0rtx]*[IPRSsEad]$/u;
const NAMES_MARK = /^-[0rtx]*I/u;

/** The mark that `xargs` replaces, by the words after it; `undefined` where it has none, or an option may end it. */
function replacedMark(texts: readonly string[]): string | undefined {
  let mark: string | undefined;
  let at = 0;
  for (let text = texts[at]; text?.startsWith('-') === true; text = texts[at]) {
    if (!LEAVES_MARK.test(text)) {
      return undefined;
    }
    at += VALUE_IS_NEXT.test(text) ? 2 : 1;
    if (NAMES_MARK.test(text)) {
      mark = text.replace(NAMES_MARK, '') || texts[at - 1];
    }
  }
  return mark;
}

const FIELD_OPTION = /^(?:-[fF]=?|--(?:raw-)?field=)/u;

/** Whether the mark stands where its value could be an option, a field's name or a GraphQL document. */
function isOpenTo(mark: string, text: string): boolean {
  const value = text.replace(FIELD_OPTION, '');
  const name = value.split('=')[0] ?? '';
  return (
    value.startsWith(mark) ||
    (!name.includes('/') && name.includes(mark)) ||
    (name === 'query' && value.includes(mark))
  );
}

/** Whether the command may run with an argument that the line does not show. */
export function mayGainArguments({ appendsArgs, before, args }: CommandWord): boolean {
  if (!appendsArgs) {
    return false;
  }
  const texts = before.map((word) => word.text);
  const wrappers = texts.filter((text) => basename(text) === 'xargs');
  const at = texts.findIndex((text) => basename(text) === 'xargs');
  const mark = wrappers.length === 1 ? replacedMark(texts.slice(at + 1)) : undefined;
  return mark === undefined || args.some(({ text }) => isOpenTo(mark, text));
}
