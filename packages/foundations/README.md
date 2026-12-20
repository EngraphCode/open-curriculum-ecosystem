# Capability Foundations

The Capability Foundations are our own algorithms and data structures, and the parts they are built from. Each part is small, is finished and proved alone, and is composed with others to build something larger. [ADR-230](../../docs/architecture/architectural-decisions/230-own-built-algorithm-and-data-structure-foundations.md) is the decision to build and maintain them. How an element is built, what is proved of it and when it is finished is [the method](../../docs/architecture/foundations/building-an-element.md).

This folder holds them in layers. Each layer is built from the layer directly below it alone, so the whole is a strict DAG, and the lowest rests on nothing but the language. The order keeps each proof worth having: what is proved of a part stays proved in everything built from it, because nothing beneath can come to depend on what is above.

A validator holds the layers, and the folders inside them. It runs in `pnpm check` and in CI, as `pnpm --filter @oaknational/agent-tools validate-foundations-workspace-shape`. When it refuses something, it prints the name of a rule and a link to the section below that says how the thing is mended. Its rules of packages and folders are in the sections that follow. These are its three rules of the layers:

| Rule                                   | What it refuses                                                                                                                   | What it protects                                                                                                                           |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `foundations-layers-import-one-below`  | A layer that lists the package of any layer but the one directly below it                                                         | One level: a part is built only from the level directly below it, so the whole is a strict DAG and what is proved below stays proved above |
| `foundations-entered-by-the-top-layer` | A package of the rest of the repository that lists any package of the foundations but the top layer's                             | One way in: what is inside can change without changing any consumer                                                                        |
| `foundations-nothing-leaves`           | A dependency on anything outside the foundations, a development tool that is not on the closed list, and a dependency on `proofs` | Independence: the foundations rest on nothing but the language                                                                             |

## The layers and their packages

[`layers.json`](layers.json) names the layers from the bottom up, and is the one place their order is stated. A layer is a level. An element sits one level above the highest thing it imports; an element that imports nothing sits one level below what uses it. So the bottom elements of a capability's chain import nothing, by construction, and sit at no fixed layer. The names and descriptions of the layers are a guide to reading them:

| Layer        | What its elements are about                                                                         |
| ------------ | --------------------------------------------------------------------------------------------------- |
| `parts`      | Values, and places among them: what a value is, how it is made, where a place lies, how two compare |
| `steps`      | An act over values that someone else holds: one path walked, one answer carried further, one fold   |
| `structures` | A structure: what holds of it after every operation, how large it may be, what it answers           |
| `top`        | A caller from outside: what is admitted, what is answered, and what is refused                      |

Each layer is one package, in the folder of its name. The package is named `@oaknational/foundations-` and then the layer's name. The last layer in the list is the top layer, and its package is `@oaknational/foundations` alone. A layer has its package from its first element, so a name in the list can stand for a package that is not here yet. One package is here: `parts`, `@oaknational/foundations-parts`, which holds one element, `tree-arithmetic`. [Its README](parts/README.md) says what the element answers and how it is proved.

One package is no layer. `@oaknational/foundations-proofs`, in `proofs`, is where the rules place what proves the others, and no package lists it. It is not here yet: it arrives with the first thing it holds. The proofs made on a built element, over its whole domain and of its speed, are made by the tool `foundations-proof`, in [`agent-tools/src/foundations-proof/`](../../agent-tools/src/foundations-proof/).

`packages/foundations` holds `layers.json`, this README and its packages, and no other file: a file here would be in no package, so nothing would lint, type-check or mutate it. A tracked `node_modules` here is refused too, because any package could resolve a name from it that its manifest does not list.

Every folder of `packages/foundations` is a package: a layer's, or `proofs`. It is registered under `packages` in [`pnpm-workspace.yaml`](../../pnpm-workspace.yaml), because nothing builds, lints or tests a folder that file leaves out, and no other check would say so. Its manifest gives its name, which is its folder's as above, and its class, `"workspaceClass": "capability-foundations"`. [ADR-041](../../docs/architecture/architectural-decisions/041-workspace-structure-option-a.md) places the class's workspaces under `packages/foundations`; the validator holds that placement and the declaration to each other, so a package here that does not state the class is refused, and so is a manifest anywhere else that states it.

The names are the foundations' own: a package anywhere else in the repository that takes one is refused.

A package has one manifest, at its root. The validator refuses a `package.json` anywhere else under this folder (`foundations-packages-are-the-list`), because no rule of the layers would judge it. Remove it: what its folder holds is an element of the package around it, or belongs in a package of its own that the list names.

A new layer is a new name at its place in the list and a new package. It renames nothing. A layer put into the middle of the list changes which layer the one above it may list: that layer now lists the new one.

## When the gate refuses an import

The validator reads manifests and no import: it sees what a package is given by name. A layer may list the package of the layer directly below it in the list, and that of no other layer; the first layer lists none.

An import that goes by a path shows in no manifest, so dependency-cruiser holds imports, in two rules of the root [`.dependency-cruiser.mjs`](../../.dependency-cruiser.mjs):

- `foundations-entered-by-the-top-layer` refuses an import from outside the foundations of anything in them but the top layer's build, an import of a name `@oaknational/foundations-` and then anything that is not built, and an import by a path into them, the top layer's build among it. The top layer's package is entered by its name.
- `foundations-layers-import-by-name` refuses an import by a path from one package of the foundations into another, its build among it. A package reaches another by its name, which its manifest lists and the validator judges.

The cruise reads the folders the workspace globs of `pnpm-workspace.yaml` open (`agent-tools`, `apps`, `demos` and `packages`). A file at the repository's root, or in a folder outside those, is not cruised, and an import of the foundations from one is for the review of a pull request. So is an import through a `paths` alias of a consuming workspace's `tsconfig`, which neither tool reads. Inside the foundations the lint holds what a file imports and reads: a path out of its folder, the tier's included, is refused (["An import out of its folder"](#an-import-out-of-its-folder)); so is a package its manifest does not list, and a development tool in a source file of a layer (["Only what the manifest lists"](#only-what-the-manifest-lists)); so is a name of the language that does not answer from the arguments alone, in a source file (["An answer from the arguments alone"](#an-answer-from-the-arguments-alone)); and so is a Node built-in or a name the host gives, in a source file, and a Node built-in in a test of a layer (["Nothing from the host"](#nothing-from-the-host)); and a value declared by `declare` (["No value declared without its definition"](#no-value-declared-without-its-definition)). Of what a file imports and reads, review holds what no tool can name: that an element sits one level above the highest thing it imports; that a public face offers only the names its capability's contract states; a refused name or member reached another way, through another name for its object (`const m = Math; m.random()`), by a computed key (`Math[key]`), or by a function's `constructor` handed text; and an object literal or a class of many functions, which the count of an interface's names reads as one name.

A refusal is a signal to step back and look at the design. Ask three questions of the import refused:

1. **Are the elements divided along the right conceptual boundary?** Divide the importing element where two ideas part.
2. **Can one of them be decomposed further?** Shared functionality is pulled out into a lower element, which sits one level below what uses it. If only a part of the target is shared, draw that part out alone.
3. **Is each element at the right layer?** An element sits one level above the highest thing it imports. If the target is a public face, what the importer needs of it is an element below the top layer, and the face goes on composing that element.

Where the three questions do not resolve it, stop and bring the finding to the owner.

Three answers are closed, because each is a way around the layers:

- an element that only hands the names of the layer below it up to the layer above;
- a public face that offers a name its capability's contract does not state;
- an exemption in a rule. The rules have no list of exceptions.

The validator refuses a layer that lists any layer but the one directly below it. What review holds is listed above; first among it, that an element sits one level above the highest thing it imports.

## The top layer

The top layer is the one external interface of the foundations. Its elements are the public faces, and each is the one place its capability checks what a caller hands in. Beneath it a value has been admitted, and is trusted.

A package outside this folder, the repository's root among them, may list `@oaknational/foundations` and no other package of the foundations. List that package, and import the public face you need by its subpath. If no face offers what you need, the capability's design is where that is settled: an inner package is never the way to it.

Nothing inside the foundations imports a public face, since the top layer is last in the list.

A capability may hold its proof beside its faces, in a folder named `proof` directly in the capability's folder. The proof has its `index.ts` and its test, as an element has, and the package exports it as `./proofs/<capability>`, so its specifier is `@oaknational/foundations/proofs/<capability>`. It is no public face, and not the package `proofs` ("Nothing leaves", below): it is what the instrument that proves a capability imports, and nothing else does. The lint refuses, as `foundations-proof-entry`, a specifier into `@oaknational/foundations/proofs/` in any file of the repository that a shared configuration lints, but those of [`agent-tools/src/foundations-proof/`](../../agent-tools/src/foundations-proof/). When the lint refuses one, import the capability by its public face, `@oaknational/foundations/<face>`, and leave its proof to the instrument.

## Nothing leaves

The foundations rest on nothing but the language. This is what each manifest may list:

| The manifest of    | As a dependency                            | For development alone                        |
| ------------------ | ------------------------------------------ | -------------------------------------------- |
| A layer            | The package of the layer directly below it | That package, and the tools of every package |
| Any package at all | Never `@oaknational/foundations-proofs`    | Never `@oaknational/foundations-proofs`      |

`proofs` lists the layers it proves. The validator holds its manifest to the last row alone.

- **A tool is listed outside `devDependencies`.** Move it there: it is for development alone.
- **A layer needs something from outside.** Remove the dependency, or build what is needed as an element.
- **Something needs `proofs`.** A proof is run by its own task and imported by nothing.

**The tools are one closed list**, the constant `TOOLS` of [`foundations-scope.ts`](../../agent-tools/src/validators/foundations-workspace-shape/foundations-scope.ts): what lints, compiles, builds, tests and mutates a package, each a name some package lists. A tool joins it with its reason, in the pull request that first needs it.

**No tool rests on a foundation.** Some of the tools are packages of this repository. If one of them came to depend on a foundation, itself or through a package it lists, the foundation could not be built before its tool, nor the tool before the foundation. So the validator follows what those packages list, and refuses a tool that reaches a package of the foundations. The message gives the chain of names that leads there. Remove the dependency from the tool.

## A folder at its limit

A folder holds at most five TypeScript files, seven files of any kind, and seven folders. The limits count what git tracks. A test is a TypeScript file, and so is a declaration file.

The root of a package is full from its birth. It holds `package.json`, `README.md`, `eslint.config.ts`, `tsconfig.json`, `tsconfig.build.json`, `vitest.config.ts` and `stryker.config.json`, and no other file: the validator judges the files at a package's root by these names. What else a tool needs goes in `package.json`, as the options of `tsup` do, and everything else belongs in a folder. A package's root holds seven folders at most, as any folder does.

Two counts are caps. `packages/foundations` holds seven packages at most, `proofs` among them, so the foundations have six layers at most: a package is never nested. The top layer holds seven capabilities at most, and each folder at its root is a capability. Work beyond either cap is built in a layer, or offered by a capability, there is.

Any other folder at its limit that needs one thing more holds more than one idea. Divide along conceptual boundaries. Each boundary is a folder, and each folder has one strictly defined interface. So find where the ideas part, name each for what it is, and give each its folder. Files moved into a folder to bring a count down leave the ideas where they were.

**An element is divided into parts.** Here an element that arranged values and also moved one of them along a path has become two parts, and its own interface:

```text
an-element/
  index.ts               offers the names it offered before
  index.unit.test.ts
  arrangement/
    index.ts
    index.unit.test.ts
  path/
    index.ts
    index.unit.test.ts
```

Nothing that imports the element changes, because its `index.ts` goes on offering the same names. A part holds files, and parts of its own where its ideas part again, at any depth; every part has its `index.ts` and its test.

**A layer is divided into folders of elements.** Such a folder is a division. It holds elements, or divisions where its ideas part again, at any depth, and no file of its own. A layer holds seven elements at its root. The eighth brings the first division: every element moves into a folder named for the idea it shares with the others there.

```text
a-layer/
  answers/
    a-result/
    an-error/
  places/
    a-tree/
```

The package's `exports` names each element by its name alone, so `./a-result` stays `./a-result`, served now from `./dist/answers/a-result/`, and no import of the layer's elements changes when it is divided.

## One interface a folder

An element is a folder that offers one thing. It sits at the root of its package, or in a division where the package is divided, and it may be divided into parts, each a folder of its own. Every element and every part has exactly one interface file, `index.ts`, and beside it at least one test file, whose name ends `.unit.test.ts` or `.integration.test.ts`: the two names the test configuration runs. The validator refuses a file whose name ends `.test.ts` under any other name, since no run would read it.

The interface declares what the folder offers, or offers by name what the folder's other files and its parts declare. Whatever is outside the folder imports the interface and no other file of it, so what is inside can change freely.

A test enters through the interface too: it imports `./index.js`, and no other file of its folder. Code that a test cannot reach that way is code no caller can reach. The validator sees that such a file is there, and the lint refuses in it every path but `./index.js` (["An import out of its folder"](#an-import-out-of-its-folder)).

A package is entered through its `exports`, which names each of its elements by its name, and nothing else. The name is the address; the form names the folder the element sits in, at any depth:

```json
{
  "./an-element": {
    "types": "./dist/a-division/an-element/index.d.ts",
    "import": "./dist/a-division/an-element/index.js"
  }
}
```

So no two elements of a package share a name, and the validator refuses a package where two do.

There is no `.` entry: an importer names the element it composes. The top layer's `exports` also names the proof of each capability that has one, as `./proofs/<capability>`, in the form that names its folder, `./dist/<capability>/proof/`; the `exports` of no other package names one (["The top layer"](#the-top-layer)). No other field opens another way in: the validator refuses `main`, `module`, `browser`, `types`, `typings`, `typesVersions`, `bin` and `imports` in the manifest of a package that holds elements, and any of those or `exports` under `publishConfig`. An element joins `exports` when it arrives, and leaves it when it goes.

A package's root holds folders and the files that configure its tools ("A folder at its limit", above). Its only TypeScript files are `eslint.config.ts` and `vitest.config.ts`; a source file there belongs in an element.

Everything is written in TypeScript. A JavaScript file is refused, because no type check would read it.

`proofs` holds what proves the others and offers nothing, so this section does not bind it, and a fixture there may be JavaScript.

## Where an element sits

In the top layer, a public face sits in the folder of the capability it is the face of, and never at the package's root. Its specifier is `@oaknational/foundations/<face>` from its birth, and no later face, and no division of its capability, changes it. The folder of a capability holds faces, or divisions of them, and no file of its own.

In every other package that holds elements, they all sit at the root, or they all sit in divisions. A package with some of each has two ways to look for an element. So it is with a division, at any depth: it holds elements, or it holds divisions, and the validator refuses one that holds both. When a layer is first divided, every element moves ("A folder at its limit", above).

The lint refuses, as `foundations-element-address`, any specifier into the foundations but a package and one element's name, `@oaknational/foundations-<layer>/<element>`, in any file of the repository that a shared configuration lints: a division, a path past the element, a file and a package named alone are refused. On the top's package alone it admits `@oaknational/foundations/proofs/<capability>` too. A file that no shared configuration lints is not held.

The name of an element is the specifier an importer writes after the package's name, and the name of a division is part of the path its form names. So each is lower-case letters, digits and hyphens, and opens with a letter, as a layer's is.

## One configuration for every package

Every package here is linted by one configuration, with nothing ignored but what a build makes. Its `eslint.config.ts` is this text, to the byte:

```ts
import { createFoundationsWorkspaceConfig } from '@oaknational/eslint-plugin-standards';

export default createFoundationsWorkspaceConfig({ dir: import.meta.dirname });
```

Its `lint` script is `eslint --max-warnings 0 .`. A package holds no other ESLint configuration, in any folder, because ESLint takes a file's configuration from the folder nearest to it. And nothing is tracked in the folders the configuration ignores at a package's root, `dist`, `coverage`, `reports`, `.turbo`, `.stryker-tmp` and `node_modules`, nor in a `node_modules` anywhere, because no rule would read it.

When the lint refuses something, mend the code. A rule that is wrong for every package here is changed once, in the shared configuration.

The root pipeline runs every package that holds elements alike, so the validator holds what it runs to one text each, those of `parts`. The scripts:

| Script       | Its one text                                |
| ------------ | ------------------------------------------- |
| `build`      | `tsup && tsc --project tsconfig.build.json` |
| `type-check` | `tsc --project tsconfig.json --noEmit`      |
| `lint`       | `eslint --max-warnings 0 .`                 |
| `lint:fix`   | `eslint --max-warnings 0 --fix .`           |
| `test`       | `vitest run --coverage`                     |
| `mutate`     | `stryker run`                               |

The configurations at the root are each the text of the same file in [`parts`](parts/), to the byte:

- `vitest.config.ts`, so coverage fails under 100% in every package;
- `stryker.config.json`, so every source file is mutated, and a mutant that survives fails the run;
- `tsconfig.json`, so every file is type-checked at the strictness of the tier;
- `tsconfig.build.json`, so the declarations of every interface are emitted.

The `tsup` block of `package.json` holds the settings `parts` has beside its `entry`, so every package is built alike. A package that changed any of these would drop or loosen a gate and stay green.

The validator does not hold three things here, because no one text can: the `tsup` block's `entry`, which names the package's own interfaces (`exports` is held to the elements, "One interface a folder"); the `clean` script, which runs no gate; and the fields of `package.json` that only describe the package, such as `description`, `keywords` and `repository`.

A new package also needs one thing outside its folder that the validator does not read: its block in the root [`knip.config.ts`](../../knip.config.ts), which makes each element's `index.ts` an entry, as the block of `parts` does. Knip reads the package's `tsconfig.json`, which names no build folder, so it cannot map the `exports` into `dist` back to the elements; without the block the elements are entries only through their tests.

## An import out of its folder

A file of the foundations imports by a path in one of two forms, and the lint refuses every other path, as `foundations-import-forms`:

- a file of its own folder, as `./name.js`;
- the interface of a folder directly inside its own, as `./name/index.js`.

Everything else is imported by a package's name: an element of the layer directly below by its package's name and the element's subpath, and in a test or a tool's configuration a tool the manifest lists. Which names are lawful is held by ["Only what the manifest lists"](#only-what-the-manifest-lists) and, for the layers, by the validator.

So a source file imports no path that climbs out of its folder with `..`, its own folder's `./index.js`, a file inside another folder's interface, or a test file. Nor does it import anything by address: a path from the root, a subpath import that opens with `#`, or a `file:` or `data:` URL. The files at a package's root that configure a tool are held to the same forms. A test imports one file of its folder, `./index.js`, and nothing by address.

When the lint refuses an import, import the interface of the folder that offers what is needed. When that folder stands beside the importer's, or above it, the importer needs something of its own layer or of a higher one: ask the three questions of ["When the gate refuses an import"](#when-the-gate-refuses-an-import).

## An import of its own package

A layer is one level, and an element imports only from the level directly below. So no element imports another element of its own layer. The lint refuses an import of a file's own package by its name, in source and in tests, as `foundations-own-package`; with ["An import out of its folder"](#an-import-out-of-its-folder), that closes every way one element reaches another. The files at a package's root that configure a tool are not held to it: they are no element, and the validator holds them to the text of `parts`' own. `proofs` is held to the forms of a path and not to this rule, since it offers nothing.

When one element needs another, one of the two belongs to another layer. Place each one level above the highest thing it imports. Where both need the same thing, pull it out as a lower element that both are built from.

## Only what the manifest lists

A file imports, as a type or as a value, only what its package's manifest lists, as ["Nothing leaves"](#nothing-leaves) allows it to be listed. The lint refuses, as `import-x/no-extraneous-dependencies`:

- in a source file of a layer, a package that the manifest lists for development alone, every tool among them, and a package it does not list;
- in a test, a tool's configuration, and every file of `proofs`, a package the manifest does not list at all.

A listing as an optional or a peer dependency counts as none. The rule is the import plugin's, not one of this repository's, so its message carries no link here: it names the package, and says where the manifest lists it, if anywhere.

When the lint refuses one in a source file, the source needs what only tests need: move the code that uses it into the test. When the package is listed nowhere, either the manifest lacks a tool the closed list allows, which ["Nothing leaves"](#nothing-leaves) says how to add, or the file needs something from outside, which the foundations never import: build it as an element.

## An answer from the arguments alone

An element answers from its arguments alone, so the same call gives the same answer wherever it runs, and a test can hold it still. Some names of the language answer from something else: the clock, the locale, chance, the collector or shared memory. A source file of a layer reads none of them, and the lint refuses, as `foundations-answer-from-the-arguments`:

- `Date`, `Intl`, `WeakRef`, `FinalizationRegistry`, `Atomics` and `SharedArrayBuffer`;
- `Math.random`;
- the members `localeCompare`, `toLocaleString`, `toLocaleDateString`, `toLocaleTimeString`, `toLocaleUpperCase` and `toLocaleLowerCase`.

A test may read them. The files that configure a tool are not held to this rule, and nor is `proofs`. When the lint refuses one, take the value as a parameter, and let the caller read it.

## Nothing from the host

The foundations rest on nothing but the language, so they run unchanged wherever the language runs. A source file of a layer takes nothing from the host, and the lint refuses, as `foundations-nothing-from-the-host`:

- an import of a Node built-in, by its bare name or with `node:`;
- every name Node gives a program beyond the language's own, as the `globals` package lists them (`process`, `setTimeout`, `structuredClone`, `URL`, `TextEncoder`, `Temporal` and the rest), and `import.meta`;
- `globalThis`, through which every one of those names is reached.

A test of a layer imports no Node built-in either, by its bare name or with `node:`, since one can read a file, start a process or run text that no import of the element names; a test may read the other names above. The files that configure a tool are not held to any of it, and nor is `proofs`. When the lint refuses one in a source file, ask what is wanted of the host. Where it is a value, take it as a parameter, and let the caller read it. Where it is something only a runtime can do, such as reading a file, the calling application injects it: it passes it in as a parameter to the top-level capability that needs it. Where it is something the language itself can do, build it as an element. In a test, write the values the test needs.

## No value declared without its definition

A declaration by `declare` says that a value exists which the file does not define. `declare const performance: { now(): number }` would let a file read a name the host gives, and the refusal of ["Nothing from the host"](#nothing-from-the-host) would not see it, since the name is then declared in the file. So the lint refuses, as `foundations-no-declare`, in every file of every package, tests and tool configuration among them, `declare` before a `const`, `let`, `var`, `function`, `class`, `enum`, `namespace` or `module`, and `declare global`. A function's overloads, an interface and a type declare no value, and are lawful.

When the lint refuses one, define the value, or take it as a parameter and let the caller hand it in.

## Nothing that waits

A failure that a caller can meet is a value, in the return type, so nothing in the foundations rejects. The lint refuses, as `foundations-no-async`, an async function of any form, `await`, `for await` and `await using`, the names `Promise`, `PromiseLike` and `Awaited` wherever they are written, and a member named `then`, `catch` or `finally` wherever it is read. A function that returns a promise under another name is refused by `@typescript-eslint/promise-function-async`, which reads its type. Both hold every file of the layers, tests and tool configuration among them. `proofs` starts processes, so it may wait for one.

When the lint refuses one of these, write the element as plain synchronous code. What must wait belongs to a tool or a library above the foundations: let it wait there, and hand the element the value.

## No property that runs code

Reading a property of a value the foundations made runs no code, so a read cannot throw. The lint refuses, as `foundations-no-accessor`, in every file of a layer:

- a `get` or `set` member, in a class, an object or a type, and an `accessor` field;
- `defineProperty`, `defineProperties`, `__defineGetter__` and `__defineSetter__`;
- `Object.create` with a second argument, or read from `Object` without being called there, or unpacked from it in a declaration;
- the name `Proxy`.

`proofs` is not held to it. When the lint refuses one of these, compute the value once and store it as a data property, or offer a function that is called by name.

## An interface with many names

An interface offers ten names at most, types among them. The lint counts the distinct names each `index.ts` exports, as `foundations-interface-names`. The overloads of a function are one name, and so are a value and a type that share one.

An interface that offers many names holds more than one idea. Step back and ask where the ideas part:

- Where the element holds two ideas, divide it into two elements.
- Where its names share something smaller than any of them, draw that out as a complete unit, a lower element one level below what uses it, and build the element from it.

Moving names to a second file that the interface exports again changes nothing: they are counted where they are offered.

## What the types say

Four rules of the lint read types, and hold a file to what its types say:

- A `switch` over a closed set of names has a case for every one of them; a `default` does not stand in for one (`@typescript-eslint/switch-exhaustiveness-check`).
- A condition is a boolean. A value that may be absent is compared with `undefined` or `null`, so that 0 and the empty string are never taken for absence (`@typescript-eslint/strict-boolean-expressions`).
- A condition that can only go one way is refused. A read by index may find nothing, and the types say so, so the test for `undefined` after one stays (`@typescript-eslint/no-unnecessary-condition`).
- A private field that is never written again is `readonly` (`@typescript-eslint/prefer-readonly`).

A report names the rule and the line. Write the line as the rule asks.

In every file of the foundations, `eval`, `new Function` and a string handed to a timer are refused (`no-eval`, `no-new-func`, and `@typescript-eslint/no-implied-eval`, which reads types). Write the code as code. Text handed to a function's `constructor` is for review ("When the gate refuses an import").

## No comment excuses a line

Every line of the foundations meets the coverage gate and the mutation gate whole. A comment that a tool reads to excuse a line from either would pass the gate and leave the line unproved, so the lint refuses one in every file of every package, as `foundations-no-gate-exemption`:

- Stryker's directives, `Stryker disable` and `Stryker restore`, at the head of a comment;
- the coverage tool's hints, `ignore` after `v8`, `c8`, `istanbul` or `node:coverage`, then `if`, `else`, `next` or `file` at the head of a comment, and `start` or `stop` anywhere in a line, since the tool reads those two in code and strings as well.

A comment that names the tools in prose is lawful. ESLint's own comments change no rule here, since inline configuration is off ("One configuration for every package"), and a comment that quiets the compiler is refused, with a reason or without.

When the lint refuses one, remove it and write the test that kills the mutant or reaches the line. Code that no test can reach is code no caller reaches: remove it.

## How speed is judged

A claim about an element's speed is a measurement on one machine, and every machine has a systematic uncertainty: how far two timings of the same work can differ there for reasons no batch of runs averages away. So a timing run is given two things and defaults neither: the machine's name, and that machine's uncertainty as a fraction. The figure is an estimate made for the machine, and the run carries it as one.

Every ratio of one time to another comes to one of three verdicts against that limit:

- **faster beyond the limit**, where the ratio is below one by more than the limit;
- **slower beyond the limit**, where it is above one by more than the limit;
- **no difference this machine can show**, where it lies within the limit, the limit included.

The scatter of one batch narrows nothing: a ratio within the limit is no difference, however steady the runs were. It can show the limit too small: the element and the expression by hand each run as two copies, from files of their own, and a batch whose two copies of one side differ by more than the limit has shown that the limit is too small for that batch. A criterion whose line, the difference it asks about, lies within the limit cannot be judged on that machine. The tool takes no criterion's line: the builder reports such a criterion as not judged on that machine.

Every batch carries a control, to show that the run can see a difference it should see. The control does more work than the expression by hand and reports its time as though it did not, by an amount derived from the stated uncertainty: twice the limit, so its line always lies beyond it (10% at ±5%). The batch reports the control's planted size, its measured ratio and whether it was seen, which is to say measured slower beyond the limit. A batch whose control was not seen, or whose two copies of one side differ by more than the limit, judges nothing, and says why in place of a verdict, with the gap and the limit where the copies are the cause; where both hold, it names both, the copies first. Copies that differ by the limit exactly still judge. Judged or not, a batch reports its ratio, the gap between its copies, its control and its slow processes.

Every run is reported whole: its first line names the command and its arguments, the commit, whether the tree held uncommitted changes, the version of Node, and the machine, with what the host reports of its processor, cores, architecture, platform and memory. Runs from different machines are never set side by side: the tool's `compare` command refuses two runs whose machines differ in any of those, and a file that holds more than one run.

Speed is a report. No gate, hook or CI job runs a timing, and no verdict fails a build.

## What the checker reads

The validator reads what git tracks, as it is written, and nothing that a build makes. It must be able to read all of it, or a breach could hide in what it could not read. `foundations-read-whole` refuses:

- **`layers.json` or this README, when it is not tracked**, and a `layers.json` that is not a JSON array of the layers' names, each once. While the list cannot be read, no other rule is judged.
- **A `package.json`, anywhere in the repository, that is not a JSON object** whose dependency fields are objects of strings.
- **A dependency listed by anything but a version or a range**, alone or after `workspace:`, in any manifest of the repository. The rules know a package by its name, and an alias, a path, an address or a tag can put another package behind that name. List the package by its own name, with a version or with `workspace:*`.
- **An override in `pnpm-workspace.yaml` that names a package of the foundations**, or a folder of theirs, and one that puts another package behind the name of a tool on the closed list. It would change what a name installs in every manifest at once. Remove it, or give the tool a version or a range. An override of anything else is not judged.
- **An entry of `packageExtensions` in `pnpm-workspace.yaml` that names a package of the foundations**, which would give it a dependency its manifest does not list. Remove it.
- **A pnpmfile**: a tracked `.pnpmfile.cjs` or `.pnpmfile.mjs` anywhere, or a `pnpmfile` or `globalPnpmfile` setting in `pnpm-workspace.yaml`. Its code can change any manifest as pnpm reads it. Remove it.
- **A `pnpm-workspace.yaml` whose `packages` cannot be read**, once, with the reason; no package is then judged against it.
- **A symbolic link or a submodule**, at `packages/foundations` or under it. Track the file itself.
- **A link to a section this README does not have**, in the source of the validator, of the shared lint plugin, [`packages/core/oak-eslint`](../core/oak-eslint/README.md), or of `.dependency-cruiser.mjs`. Every refusal says where its mend is explained, so a section and the links to it change together.
