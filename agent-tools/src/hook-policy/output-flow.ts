import type { PlacedCommand } from './command-place.js';

/**
 * Which commands of a line give their output to another by standing in its
 * pipeline, in its substitution, or at the head or the end of its loop.
 *
 * @packageDocumentation
 */

type Line = readonly PlacedCommand[];

/** The commands that stand in the same words as one, itself included. */
function besides(line: Line, { within }: PlacedCommand): Line {
  return line.filter((other) => other.within === within);
}

/** The commands of the loop that begins with a command, up to the first `done`; none where no loop does. */
export function loopFrom(line: Line, start: PlacedCommand): Line {
  if (!/^(?:for|while|until)$/u.test(start.words[0]?.text ?? '')) {
    return [];
  }
  const beside = besides(line, start);
  const rest = beside.slice(beside.indexOf(start));
  const end = rest.findIndex(({ words }) => words[0]?.text === 'done');
  return end === -1 ? rest : rest.slice(0, end + 1);
}

/** Whether a text holds a variable, `$name` or `${name…}`. */
export function namesVariable(text: string, name: string): boolean {
  return [...text.matchAll(/\$\{?(\w+)/gu)].some(([, found]) => found === name);
}

/** A test of whether the output of a command goes to one that `takes` accepts, itself included. */
export function outputGoesTo(
  line: Line,
  takes: (command: PlacedCommand) => boolean,
): (command: PlacedCommand) => boolean {
  const loops = line.map((start) => loopFrom(line, start)).filter((loop) => loop.some(takes));
  const goes = (command: PlacedCommand): boolean => {
    const beside = besides(line, command);
    const at = beside.indexOf(command);
    const end = beside.findIndex(({ words }, index) => index >= at && words.at(-1)?.piped !== true);
    const before = beside[at - 1];
    return (
      beside
        .slice(at, end === -1 ? undefined : end + 1)
        .some(
          (run) => takes(run) || loops.some((loop) => loop[0] === run || loop.at(-1) === run),
        ) ||
      (before?.words.at(-1)?.text === '<' && goes(before)) ||
      (command.within !== undefined && goes(command.within))
    );
  };
  return goes;
}
