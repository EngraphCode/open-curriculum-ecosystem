import { CLOSED_REPOSITORIES_FILE, type ClosedRepositories } from './closed-repositories.js';
import { readCommand, type CommandReading } from './command-reading.js';
import { someCommandWord } from './gh-owner-write.js';
import { OF_THE_CLONE, writtenRepositories } from './gh-write-target.js';
import type { CommandPlace } from './primary-branch-switch.js';
import { repositoryNamed } from './repository-name.js';

/**
 * Whether a command line writes, with `gh` or with the bot's own command, to a
 * repository that this clone closes for writes, whatever token it carries.
 *
 * @packageDocumentation
 */

/** Whether a line makes such a write; the list is read once a write is found. */
export function writesToClosed(reading: CommandReading, place?: CommandPlace): boolean {
  const closed = place?.closed;
  const isClosed = (repository: string, folder: () => string | undefined): boolean => {
    const names = closed?.names() ?? 'unreadable';
    if (repository === OF_THE_CLONE) {
      return closed?.hasRemoteIn(folder()) === true;
    }
    return names !== 'unreadable' && names.has(repositoryNamed(repository));
  };
  return (
    closed !== undefined &&
    someCommandWord(
      reading.commands(),
      (command, level) =>
        writtenRepositories(command, level.reading).some((name) => isClosed(name, level.folder)),
      place?.folder,
    )
  );
}

/** What the guard says of a `gh` write that it passes with the list unread. */
const UNREAD_LIST =
  `[hook-policy] ${CLOSED_REPOSITORIES_FILE}, at this clone's primary checkout, could not be read, ` +
  'so the guard did not judge whether this command writes to a repository that the clone closes for writes.';

/** The note on a command that writes to a repository where the list cannot be read; `undefined` for any other. */
export function unreadListNote(command: string, closed: ClosedRepositories): string | undefined {
  // Most commands name neither, and are not read again.
  if (!/gh|merge-bot/u.test(command)) {
    return undefined;
  }
  const writes = someCommandWord(
    readCommand(command).commands(),
    (word, level) => writtenRepositories(word, level.reading).length > 0,
  );
  return writes && closed.names() === 'unreadable' ? UNREAD_LIST : undefined;
}
