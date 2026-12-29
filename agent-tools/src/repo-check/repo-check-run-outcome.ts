/**
 * What came of a gate that ran its tool several times, as pure functions over
 * the runs' arguments and exit statuses.
 *
 * @packageDocumentation
 */

/**
 * One exit status for a gate that ran its tool several times: the first
 * failure, so every chunk's findings are shown and the gate still fails.
 *
 * @param statuses - Each run's exit status, in run order.
 * @returns 0 when every run passed or none ran; otherwise the first non-zero
 *   status.
 */
export function combinedExitCode(statuses: readonly number[]): number {
  return statuses.find((status) => status !== 0) ?? 0;
}

/**
 * The exit code of a run that has ended. The system gives a killed run no exit
 * status, and a run that never finished has proved nothing, so it failed.
 */
export function exitCodeOfEnd(end: { readonly status: number | null }): number {
  return end.status ?? 1;
}

/** The files a planned run is given: every argument after the first `--`. */
export function filesOfRun(args: readonly string[]): readonly string[] {
  return args.slice(args.indexOf('--') + 1);
}

/**
 * One line for each run that failed. The runs of a check end in any order and a
 * killed one prints nothing itself, so the gate says which run it was.
 *
 * @param runs - Each run's arguments, in run order.
 * @param statuses - Each run's exit status, in the same order.
 * @returns The run's place, its exit status, and its first and last file.
 */
export function failedRunLines(
  runs: readonly (readonly string[])[],
  statuses: readonly number[],
): readonly string[] {
  return runs.flatMap((args, index) => {
    const status = statuses[index];
    const files = filesOfRun(args);
    return status === 0
      ? []
      : [
          `run ${index + 1} of ${runs.length} failed, exit ${status}: ${files.at(0)} to ${files.at(-1)}`,
        ];
  });
}
