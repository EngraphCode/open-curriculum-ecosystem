import { checkoutHooksOf } from '../checkout-hooks.js';
import type { CommandPlace } from '../primary-branch-switch.js';
import { posixPath } from './posix-path.js';

/** What stands in the one checkout of a test, and what git and the session say of it. */
export interface Told {
  /** The top of the checkout, which is also the folder of the command. */
  readonly checkout?: string;
  /** The hooks it keeps in `.husky/`. */
  readonly kept?: readonly string[];
  /** Those installed where git looks for them. */
  readonly installed?: readonly string[];
  /** What git prints of the staged names; `null` where it fails. */
  readonly staged?: string | null;
  /** The value of `HUSKY` in the session. */
  readonly husky?: string;
}

const INSTALLED = '/installed';

/** The place of a command run at the top of that checkout; git answers there, and in no other folder. */
export function placeIn(given: Told): CommandPlace {
  const told = { checkout: '/lane', kept: ['pre-commit'], installed: [], staged: '', ...given };
  const files = new Set([
    ...told.kept.map((hook) => `${posixPath(told.checkout)}/.husky/${hook}`),
    ...told.installed.map((hook) => `${INSTALLED}/${hook}`),
  ]);
  return {
    folder: told.checkout,
    primary: { holds: () => false, defaultBranch: () => 'main' },
    hooks: checkoutHooksOf({
      git: (folder, subcommand) => {
        if (posixPath(folder) !== posixPath(told.checkout)) {
          return undefined;
        }
        return subcommand === 'diff'
          ? (told.staged ?? undefined)
          : `${told.checkout}\n${INSTALLED}\n`;
      },
      exists: (path) => files.has(posixPath(path)),
      husky: told.husky,
    }),
  };
}
