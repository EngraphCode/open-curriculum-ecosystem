import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Whether the hooks that a checkout keeps in `.husky/` are installed where git
 * looks for them. Git names the checkout and the folder of its hooks.
 *
 * @packageDocumentation
 */

/** What the guard asks about the hooks of the checkout that a command acts in. */
export interface CheckoutHooks {
  /** The top of the checkout that holds `folder`, where a hook it keeps is not installed. */
  readonly checkoutLacking: (folder: string) => string | undefined;
  /** The names staged in a checkout, from its top. */
  readonly stagedNames: (checkout: string) => readonly string[] | undefined;
}

/** What {@link CheckoutHooks} is read from. */
interface HooksSources {
  /** What git prints when it is run in a folder; `undefined` where it fails. */
  readonly git: (folder: string, ...args: readonly string[]) => string | undefined;
  readonly exists: (path: string) => boolean;
  /** The value of `HUSKY` in the session; at `0`, an install makes no hooks. */
  readonly husky: string | undefined;
}

/** The hooks that git runs for the commands the guard judges (`githooks(5)`). */
const HOOKS = ['pre-commit', 'pre-merge-commit', 'prepare-commit-msg', 'commit-msg', 'pre-push'];

/** Two paths, each on its line; the first may hold a line break. */
const PLACES = /^(?<checkout>.+)\n(?<installed>[^\n]+)\n$/su;

/** Read the hooks of checkouts from these sources. */
export function checkoutHooksOf({ git, exists, husky }: HooksSources): CheckoutHooks {
  return {
    checkoutLacking: (folder) => {
      if (husky === '0') {
        return undefined;
      }
      const asked = ['--path-format=absolute', '--show-toplevel', '--git-path', 'hooks'];
      const { checkout, installed } =
        PLACES.exec(git(folder, 'rev-parse', ...asked) ?? '')?.groups ?? {};
      if (checkout === undefined || installed === undefined) {
        return undefined;
      }
      const isLacking = (hook: string): boolean =>
        exists(join(checkout, '.husky', hook)) && !exists(join(installed, hook));
      return HOOKS.some(isLacking) ? checkout : undefined;
    },
    stagedNames: (checkout) =>
      git(checkout, 'diff', '--cached', '--name-only', '--no-renames', '-z')
        ?.split('\0')
        .filter(Boolean),
  };
}

/** The time for one question: a line can ask four, and the guard has five seconds in all. */
const GIT_TIMEOUT_MS = 1000;
const MAX_OUTPUT_BYTES = 64 * 1024 * 1024;

/** Ask git in a folder; it takes no lock, and starts no program that the config names to watch the files. */
function git(folder: string, ...args: readonly string[]): string | undefined {
  const { status, stdout } = spawnSync(
    'git',
    ['--no-optional-locks', '-c', 'core.fsmonitor=false', '-C', folder, ...args],
    {
      encoding: 'utf8',
      timeout: GIT_TIMEOUT_MS,
      maxBuffer: MAX_OUTPUT_BYTES,
    },
  );
  return status === 0 ? stdout : undefined;
}

/** The hooks of the checkouts on disk, in a session with this environment. */
export function diskCheckoutHooks(environment: NodeJS.ProcessEnv): CheckoutHooks {
  return checkoutHooksOf({ git, exists: existsSync, husky: environment.HUSKY });
}
