/**
 * The forms an import may take in a package of the Capability Foundations, by
 * its text: one whole option of `no-restricted-imports` for each kind of file.
 *
 * @remarks
 * A later entry of a rule replaces an earlier one, so each option is whole, and
 * a test file's keeps what the shared test rules refuse. Four ways to import are
 * no business of this rule, which never sees them: `strict` refuses `require`,
 * `import x = require()`, a type query of an import, and a dynamic `import()`.
 */
import { testRules } from '../test-rules.js';
import type { FoundationsFolder } from './foundations-folder.js';

const OUT_OF_ITS_FOLDER =
  'foundations-import-forms: this import reaches beside its folder, past an interface or into ' +
  'its own parent. Import a file of this folder as ./name.js, the interface of a folder directly ' +
  'inside it as ./name/index.js, or an element of the layer directly below by the subpath of ' +
  'its package. How: packages/foundations/README.md#an-import-out-of-its-folder';

const TEST_PAST_THE_INTERFACE =
  'foundations-import-forms: a test enters its folder through ./index.js and names no other file ' +
  'of it. Test what the folder offers through its interface. ' +
  'How: packages/foundations/README.md#an-import-out-of-its-folder';

const OWN_PACKAGE =
  'foundations-own-package: this file imports its own package. A layer is one level, and an ' +
  'element imports only from the level directly below: if one element needs another, one of ' +
  'them belongs to another layer. Place each one level above the highest thing it imports. ' +
  'How: packages/foundations/README.md#an-import-of-its-own-package';

const BUILT_IN =
  'foundations-nothing-from-the-host: a source file of the foundations imports a Node built-in, ' +
  "which is not the language's own. What only a runtime can do, such as reading a file, the " +
  'calling application passes in as a parameter to the top-level capability that needs it; what ' +
  'the language itself can do is built as an element. ' +
  'How: packages/foundations/README.md#nothing-from-the-host';

const BUILT_IN_IN_A_TEST =
  'foundations-nothing-from-the-host: a test of the foundations imports a Node built-in, which ' +
  'can read a file, start a process or run text that no import of the element names. Test the ' +
  'element through its interface with values the test writes. ' +
  'How: packages/foundations/README.md#nothing-from-the-host';

interface RestrictedPattern {
  readonly regex: string;
  readonly caseSensitive: true;
  readonly message: string;
}

function refused(regex: string, message: string): RestrictedPattern {
  return { regex, caseSensitive: true, message };
}

/** Every relative import but `./name.js` and `./name/index.js`; `./index.js` is refused. */
const RELATIVE_IN_SOURCE = String.raw`^\.(?!/(?!index\.js$)[^/]+\.js$)(?!/[^/.]+/index\.js$)`;

/** Every relative import but `./index.js`. */
const RELATIVE_IN_A_TEST = String.raw`^\.(?!/index\.js$)`;

const A_TEST = String.raw`\.test\.js$`;

/** An import by address: a path from the root, a subpath import, or a URL. */
const BY_ADDRESS = '^(?:/|#|file:|data:)';

/**
 * The options of `no-restricted-imports` for a package's source files, its
 * tests, and the files at its root that configure a tool.
 *
 * @param folder - The package's folder.
 * @param builtinModules - The names of Node's own modules, without their prefix.
 * @returns One whole option for each kind of file.
 */
export function importForms(folder: FoundationsFolder, builtinModules: readonly string[]) {
  const isProofs = folder.kind === 'proofs';
  const builtIns = (message: string) => ({
    paths: isProofs ? [] : builtinModules.map((name) => ({ name, message })),
    patterns: isProofs ? [] : [refused('^node:', message)],
  });
  const ownPackage = isProofs ? [] : [refused(`^${folder.packageName}(?:/|$)`, OWN_PACKAGE)];
  const inEveryFileButATest = [
    refused(RELATIVE_IN_SOURCE, OUT_OF_ITS_FOLDER),
    refused(A_TEST, OUT_OF_ITS_FOLDER),
    refused(BY_ADDRESS, OUT_OF_ITS_FOLDER),
  ];

  return {
    configuration: { patterns: inEveryFileButATest },
    source: {
      paths: builtIns(BUILT_IN).paths,
      patterns: [...inEveryFileButATest, ...ownPackage, ...builtIns(BUILT_IN).patterns],
    },
    test: {
      paths: builtIns(BUILT_IN_IN_A_TEST).paths,
      patterns: [
        ...testRules['no-restricted-imports'][1].patterns,
        refused(RELATIVE_IN_A_TEST, TEST_PAST_THE_INTERFACE),
        refused(BY_ADDRESS, TEST_PAST_THE_INTERFACE),
        ...ownPackage,
        ...builtIns(BUILT_IN_IN_A_TEST).patterns,
      ],
    },
  };
}
