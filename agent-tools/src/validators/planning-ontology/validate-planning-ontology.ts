/**
 * The check of the planning ontology as a process. It reads no clock: the cases name their time.
 *
 * All the cases are judged on several threads, and those of a few rules on one. Each thread runs this file
 * again, for a share of the cases.
 */

import { availableParallelism } from 'node:os';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';

import { runCasesCommand, runShare } from '../../plans/cases/cases-command.js';
import {
  partOf,
  runHere,
  shareAnswered,
  shareAsked,
  type RunShares,
  type Share,
} from '../../plans/cases/share-cases.js';
import type { Choice } from '../../plans/cases/choose-cases.js';
import { runAsProcess } from '../../plans/command-result.js';
import { nodeFileSystem } from '../../plans/file-system.js';

/** A computer that others work on too is not taken whole. */
const MOST_THREADS = 4;

/** Judge one share on a thread of its own. One that ends without an answer is an error. */
const onThread = async (
  choice: Choice,
  share: Share,
): Promise<Awaited<ReturnType<typeof runShare>>> =>
  new Promise((resolve, reject) => {
    const thread = new Worker(new URL(import.meta.url), { workerData: { choice, share } });
    thread.on('message', (answer: unknown) => {
      const read = shareAnswered.safeParse(answer);
      if (read.success) {
        resolve(read.data);
      } else {
        reject(read.error);
      }
    });
    thread.on('error', reject);
    // After an answer this changes nothing.
    thread.on('exit', (code) => {
      reject(new Error(`A thread of the cases ended with ${String(code)} and no answer.`));
    });
  });

/** Judge a share of the cases side by side. A choice of a few is quicker on one thread, which reads the ontology once. */
const sideBySide: RunShares = async (choice, share, runOne) => {
  if (choice.rules.length > 0 || choice.families.length > 0) {
    return runHere(choice, share, runOne);
  }
  const of = Math.min(MOST_THREADS, availableParallelism());
  return Promise.all(
    Array.from({ length: of }, async (_, at) => onThread(choice, partOf(share, { at, of }))),
  );
};

if (isMainThread) {
  await runAsProcess(async (input) => runCasesCommand(input, sideBySide));
} else {
  const { choice, share } = shareAsked.parse(workerData);
  const judged = await runShare({ cwd: process.cwd(), fileSystem: nodeFileSystem }, choice, share);
  parentPort?.postMessage(
    judged.ok
      ? judged
      : { ok: false, error: { name: judged.error.name, message: judged.error.message } },
  );
}
