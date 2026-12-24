import { typeSafeEntries } from '@oaknational/type-helpers';

import { GH_COMMANDS, type GhCommand } from './gh-commands.js';

/**
 * The full help of `merge-bot gh`. The commands, their options and their
 * scopes are printed from the list the parser reads, so the help follows it.
 */

function commandText([name, command]: readonly [string, GhCommand]): string {
  const options = typeSafeEntries(command.options).map(([flag, kind]) => {
    const form = kind === 'switch' ? flag : `${flag} <${kind}>`;
    return command.required.includes(flag) ? form : `[${form}]`;
  });
  const least = command.needsAnOption === true ? '\n      at least one of these' : '';
  const own = command.ownCommand === undefined ? '' : `\n      here: ${command.ownCommand}`;
  const head = `    ${name}${command.numbered ? ' <n>' : ''} (${command.scope})`;
  return `${head}\n      ${options.join(' ') || 'no options'}${least}${own}`;
}

export const GH_USAGE = `merge-bot gh [--repo <owner>/<name>] -- <gh command>
  Runs one gh command as the bot, never as the signed-in person. It mints a
  token for the one repository, at the scope in brackets, and gives it to gh
  alone; no token is printed. Without --repo the repository is the clone's own.

  It runs these commands with these options, written in full, and no others:
${typeSafeEntries(GH_COMMANDS).map(commandText).join('\n')}

  A line "here:" names the command that does this in the clone's own
  repository, where merge-bot gh refuses it. The pull request is given by its
  number. Several labels or logins go in one value, with commas between them. A
  value that begins with - is joined to its option: --title=<text>. A body goes
  in a file; the text that was checked is the text sent. A view prints its
  fields with --json; filter them in a second command. In a private
  repository, name the fields with --json.

  Once gh has run, its output and its exit code are this command's. If gh was not
  run, a line that begins "merge-bot gh:" says why, and the exit code is 1 when
  something failed (no token, say), 2 when the command was typed wrongly, and 3
  when it is refused here.
`;
