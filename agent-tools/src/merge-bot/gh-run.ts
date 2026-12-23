import { join } from 'node:path';

import { err, ok, type Result } from '@oaknational/result';
import { typeSafeEntries } from '@oaknational/type-helpers';

import { runFileBackedChild } from '../core/file-backed-child.js';
import { BODY_FLAG } from './gh-args.js';
import type { TokenFileStore } from './push-token-file.js';

/**
 * The one place `merge-bot gh` gives a token to gh.
 *
 * gh acts as the signed-in person whenever `GH_TOKEN` is empty. Two things
 * stand against that. A value that does not have a token's shape stops here,
 * before gh starts. And gh is given a fresh configuration directory of its
 * own, where it finds no signed-in account, so a gh with no token stops too.
 *
 * A body is written into that directory from the text that was checked, and gh
 * is given that path, so what the caller's file holds later is never sent.
 *
 * gh's environment is built from a short list of names, never filtered: no
 * other token variable, host, debug switch, pager or editor of the caller
 * reaches it.
 *
 * @packageDocumentation
 */

type Environment = Readonly<Record<string, string | undefined>>;

/** Where gh's two streams go. */
interface GhOutput {
  readonly stdout: (text: string) => void;
  readonly stderr: (text: string) => void;
}

/** How gh ended; `128` with the signal named where it was killed. */
export interface GhEnd {
  readonly exitCode: number;
  readonly signal: NodeJS.Signals | null;
}

/** Starts gh, once; an error says that it could not be started. */
export type GhRunner = (
  args: readonly string[],
  env: Environment,
  output: GhOutput,
) => Promise<Result<GhEnd, Error>>;

/** A stream's sink that writes its bytes as text. */
function textSink(write: (text: string) => void): { write: (content: Buffer) => void } {
  return {
    write: (content) => {
      write(content.toString('utf8'));
    },
  };
}

/** The real gh, by name on `PATH`, its streams kept apart and replayed whole when it ends. */
export const realGhRunner: GhRunner = async (args, env, output) => {
  try {
    const { exitCode, signal } = await runFileBackedChild({
      command: 'gh',
      args,
      cwd: process.cwd(),
      env,
      replaySinks: { stdout: textSink(output.stdout), stderr: textSink(output.stderr) },
    });
    return ok({ exitCode, signal });
  } catch (error) {
    return err(error instanceof Error ? error : new Error(String(error)));
  }
};

/** An installation token's characters, and more of them than any placeholder has. */
const TOKEN_SHAPE = /^[\w.-]{20,}$/u;

/** The caller's variables gh may see, in capitals: where things are, the locale, the network. */
const PASSED: ReadonlySet<string> = new Set(
  [
    'PATH HOME USER LOGNAME TMPDIR LANG LC_ALL LC_CTYPE TZ',
    'HTTP_PROXY HTTPS_PROXY NO_PROXY SSL_CERT_FILE SSL_CERT_DIR',
    'SYSTEMROOT USERPROFILE LOCALAPPDATA TEMP TMP PATHEXT',
  ].flatMap((names) => names.split(' ')),
);

function ghEnvironment(base: Environment, token: string, configDir: string): Environment {
  return {
    ...Object.fromEntries(typeSafeEntries(base).filter(([name]) => PASSED.has(name.toUpperCase()))),
    GH_TOKEN: token,
    GH_CONFIG_DIR: configDir,
    GH_PROMPT_DISABLED: '1',
    GH_PAGER: 'cat',
    GH_NO_UPDATE_NOTIFIER: '1',
    GH_TELEMETRY: 'false',
  };
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** Make gh's private configuration directory; a full or unwritable disk is a value, not a throw. */
function makeConfigDir(store: Pick<TokenFileStore, 'mkdtemp'>): Result<string, Error> {
  try {
    return ok(store.mkdtemp('merge-bot-gh-'));
  } catch (error) {
    return err(
      new Error(`cannot make gh's private configuration directory: ${messageOf(error)}`, {
        cause: error,
      }),
    );
  }
}

/** gh's argv, with the checked body written to a file of its own where there is one. */
function argsWithBody(
  { args, body, store }: GhRunInput,
  dir: string,
): Result<readonly string[], Error> {
  if (body === undefined) {
    return ok(args);
  }
  const path = join(dir, 'body.md');
  try {
    store.writeFile(path, body, 0o600);
    return ok([...args, `${BODY_FLAG}=${path}`]);
  } catch (error) {
    return err(
      new Error(`cannot write the body for gh, so gh was not run: ${messageOf(error)}`, {
        cause: error,
      }),
    );
  }
}

/** What a run of gh as the bot needs. */
export interface GhRunInput {
  readonly args: readonly string[];
  /** The text gh sends, as it was checked; undefined where the command sends none. */
  readonly body: string | undefined;
  readonly token: string;
  readonly baseEnv: Environment;
  readonly output: GhOutput;
  readonly runner: GhRunner;
  readonly store: TokenFileStore;
}

/** Run gh once as the bot; an error says that gh did not run. */
export async function runGhAsBot(input: GhRunInput): Promise<Result<GhEnd, Error>> {
  const { token, output, store } = input;
  if (!TOKEN_SHAPE.test(token)) {
    return err(new Error('the mint gave no usable token, so gh was not run'));
  }
  const configDir = makeConfigDir(store);
  if (!configDir.ok) {
    return configDir;
  }
  const without = (text: string): string => text.replaceAll(token, '[token]');
  try {
    const args = argsWithBody(input, configDir.value);
    if (!args.ok) {
      return args;
    }
    return await input.runner(args.value, ghEnvironment(input.baseEnv, token, configDir.value), {
      stdout: (text) => {
        output.stdout(without(text));
      },
      stderr: (text) => {
        output.stderr(without(text));
      },
    });
  } finally {
    removeConfigDir(store, configDir.value, output);
  }
}

/** A directory left behind is said and changes nothing: gh has already done its work. */
function removeConfigDir(
  store: Pick<TokenFileStore, 'remove'>,
  dir: string,
  output: GhOutput,
): void {
  try {
    store.remove(dir);
  } catch (error) {
    output.stderr(
      `warning: gh's private configuration directory was not removed: ${messageOf(error)}\n`,
    );
  }
}
