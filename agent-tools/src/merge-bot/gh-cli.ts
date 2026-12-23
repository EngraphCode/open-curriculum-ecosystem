import { err, ok, type Result } from '@oaknational/result';

import { BODY_FLAG, ghArgv, parseGhArgs, type GhRequest } from './gh-args.js';
import { COPILOT_REVIEW_COMMAND } from './gh-commands.js';
import { realGhRunner, runGhAsBot, type GhRunInput, type GhRunner } from './gh-run.js';
import { GH_USAGE } from './gh-usage.js';
import { bodyRefusal, readBody } from './pull-request-body.js';
import type { PushMint } from './push-mint.js';
import { realTokenFileStore, type TokenFileStore } from './push-token-file.js';
import {
  resolveBotIdentity,
  type BotIdentity,
  type BotRepository,
  type MergeBotResolveInput,
} from './resolve-identity.js';

/**
 * The `merge-bot gh` action: one gh command from a closed list, run as the
 * bot, in one plain command line. The list is `gh-commands.ts`, the argv
 * contract `gh-args.ts`, and the one place a token meets gh `gh-run.ts`.
 *
 * In the clone's own repository the other actions of `merge-bot` open,
 * comment, mark ready and merge, each with checks gh does not make, so there
 * this action refuses those commands and names the action that does them.
 *
 * Everything that can refuse is settled before the mint. Exit map: gh's own
 * code once it ran; before that 1 operational failure, 2 usage, 3 refusal.
 *
 * @packageDocumentation
 */

/** The action's composition surface. */
export interface GhActionInput {
  readonly identityInput: MergeBotResolveInput;
  readonly mint: PushMint;
  /** What starts gh; defaults to the installed one. */
  readonly ghRunner?: GhRunner;
  /** Makes, fills and removes gh's private directory; defaults to the filesystem. */
  readonly tokenFiles?: TokenFileStore;
  /** The caller's environment, of which gh sees a part; defaults to this process's. */
  readonly baseEnv?: GhRunInput['baseEnv'];
  readonly readFileImpl?: (path: string) => Promise<string>;
  readonly stdout: Pick<NodeJS.WriteStream, 'write'>;
  readonly stderr: Pick<NodeJS.WriteStream, 'write'>;
}

/** Why gh is not run, and the exit code that says so. */
interface Stop {
  readonly exit: 1 | 2 | 3;
  readonly message: string;
}

/** The bot in the repository asked for, and whether that is the clone's own. */
interface Target {
  readonly identity: BotIdentity;
  readonly own: boolean;
}

function nameOf(repository: BotRepository): string {
  return `${repository.owner}/${repository.repoName}`;
}

function resolveTarget(repo: string | undefined, input: MergeBotResolveInput): Target | Stop {
  const own = resolveBotIdentity({}, input);
  if (!own.ok) {
    return { exit: 2, message: own.error.message };
  }
  const asked = repo === undefined ? own : resolveBotIdentity({ repo }, input);
  if (!asked.ok) {
    return { exit: 2, message: asked.error.message };
  }
  return {
    identity: asked.value,
    own: nameOf(asked.value).toLowerCase() === nameOf(own.value).toLowerCase(),
  };
}

function asksCopilot({ options }: GhRequest): boolean {
  return options.some(
    ({ name, value }) =>
      name === '--add-reviewer' &&
      value?.split(',').some((login) => /^@?copilot\b/iu.test(login.trim())) === true,
  );
}

/** The refusal of a command that another action does in the clone's own repository. */
function ownCommandStop(request: GhRequest): Stop | undefined {
  const command = asksCopilot(request) ? COPILOT_REVIEW_COMMAND : request.command.ownCommand;
  return command === undefined
    ? undefined
    : {
        exit: 3,
        message: `in this repository that is done with: ${command} (see its --help)`,
      };
}

/** The body's text, read once and checked; undefined where the command sends none. */
async function checkedBody(
  request: GhRequest,
  target: Target,
  readFileImpl: GhActionInput['readFileImpl'],
): Promise<Result<string | undefined, Stop>> {
  const path = request.options.find(({ name }) => name === BODY_FLAG)?.value;
  if (path === undefined) {
    return ok(undefined);
  }
  const body = await readBody(path, readFileImpl);
  if (!body.ok) {
    return err({ exit: 1, message: body.error.message });
  }
  const message = bodyRefusal({ flag: BODY_FLAG, path }, body.value, request.name === 'pr comment');
  if (message === undefined) {
    return ok(body.value);
  }
  const from =
    target.own || body.value.trim() === ''
      ? ''
      : `; run that from a clone of ${nameOf(target.identity)}`;
  return err({ exit: 3, message: `${message}${from}` });
}

/** Mint at the command's scope, for the one repository gh is told, and run gh. */
async function mintAndRun(
  request: GhRequest,
  identity: BotIdentity,
  body: string | undefined,
  input: GhActionInput,
): Promise<number | Stop> {
  const minted = await input.mint({ ...identity, scope: request.command.scope });
  if (!minted.ok) {
    return { exit: 1, message: `${minted.error.message}; gh was not run` };
  }
  const ended = await runGhAsBot({
    args: ghArgv(request, nameOf(identity)),
    body,
    token: minted.value.token,
    baseEnv: input.baseEnv ?? process.env,
    runner: input.ghRunner ?? realGhRunner,
    store: input.tokenFiles ?? realTokenFileStore(),
    output: {
      stdout: (text) => {
        input.stdout.write(text);
      },
      stderr: (text) => {
        input.stderr.write(text);
      },
    },
  });
  if (!ended.ok) {
    return { exit: 1, message: ended.error.message };
  }
  if (ended.value.signal !== null) {
    input.stderr.write(`merge-bot gh: gh was killed by ${ended.value.signal}\n`);
  }
  return ended.value.exitCode;
}

async function runRequest(request: GhRequest, input: GhActionInput): Promise<number | Stop> {
  const target = resolveTarget(request.repo, input.identityInput);
  if ('exit' in target) {
    return target;
  }
  const stop = target.own ? ownCommandStop(request) : undefined;
  if (stop !== undefined) {
    return stop;
  }
  const body = await checkedBody(request, target, input.readFileImpl);
  return body.ok ? mintAndRun(request, target.identity, body.value, input) : body.error;
}

export async function runGhAction(rest: readonly string[], input: GhActionInput): Promise<number> {
  if (rest[0] === '--help' || rest[0] === '-h') {
    input.stdout.write(GH_USAGE);
    return 0;
  }
  const request = parseGhArgs(rest);
  const outcome: number | Stop = request.ok
    ? await runRequest(request.value, input)
    : { exit: 2, message: `${request.error.message}\n  help: merge-bot gh --help` };
  if (typeof outcome === 'number') {
    return outcome;
  }
  input.stderr.write(`merge-bot gh: ${outcome.message}\n`);
  return outcome.exit;
}
