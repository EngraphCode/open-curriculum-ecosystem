/**
 * The rules of the foundations that a manifest can break: a layer is built from
 * the layer directly below it in the list and nothing else, the estate enters by
 * the top layer's package, and the tools a package is developed with are a
 * closed list.
 *
 * @remarks
 * These rules read manifests and no import: they see what a package is given by
 * name, and not an import that goes by a path. Pure: the list of layers, the tools and the
 * manifests are handed in. Each name a manifest lists is answered once, by the
 * first rule it breaks, however many fields list it; and since it is judged by
 * its name, a specifier that is no version or range is refused too.
 *
 * @packageDocumentation
 */

import { type ScanFile } from '../../core/tracked-file-scan.js';

import { type Finding } from './foundations-findings.js';
import {
  isFoundationsName,
  kindOfManifest,
  packageNameOfLayer,
  PROOFS_PACKAGE,
  TEST_SUPPORT_PACKAGE,
  TOP_LAYER_PACKAGE,
  type FoundationsLayers,
  type ManifestKind,
} from './foundations-layers.js';
import {
  LISTS_PROOFS,
  listedAs,
  MISPLACED,
  namedAsAFoundation,
  notATool,
  outsideDevelopment,
  unreadable,
  type Breach,
} from './foundations-manifest-breaches.js';
import { readManifest, type ListedName } from './foundations-manifest-reading.js';
import { type FoundationsTools } from './foundations-tools.js';

/**
 * Judge every manifest given by the rules of its kind.
 *
 * @param layers - The list of layers.
 * @param tools - The closed list of tools.
 * @param manifests - Every `package.json` of the repository, the root's among them.
 * @returns One finding for each manifest that is misplaced or cannot be read, or
 * that takes a name of the foundations elsewhere, and one for each name a
 * manifest lists and may not.
 */
export function checkManifests(
  layers: FoundationsLayers,
  tools: FoundationsTools,
  manifests: readonly ScanFile[],
): readonly Finding[] {
  return manifests.flatMap((manifest) =>
    breachesOf(layers, tools, manifest).map((breach) => ({ ...breach, path: manifest.path })),
  );
}

function breachesOf(
  layers: FoundationsLayers,
  tools: FoundationsTools,
  manifest: ScanFile,
): readonly Breach[] {
  const kind = kindOfManifest(layers, manifest.path);
  if (kind.kind === 'misplaced') {
    return [MISPLACED];
  }
  const reading = readManifest(manifest);
  if (!reading.ok) {
    return [unreadable(reading.error)];
  }
  const { name, listed } = reading.value;
  const ofItsName =
    kind.kind === 'estate' && name !== undefined && isFoundationsName(name)
      ? [namedAsAFoundation(name)]
      : [];
  return [
    ...ofItsName,
    ...listed.flatMap((each) => {
      const breach = breachOfListing(layers, tools, kind, each);
      const unchecked = each.unchecked.map((specifier) => listedAs(each.name, specifier));
      return breach === undefined ? unchecked : [breach, ...unchecked];
    }),
  ];
}

/** What is wrong with one name a manifest lists, by the kind of the manifest. */
function breachOfListing(
  layers: FoundationsLayers,
  tools: FoundationsTools,
  kind: ManifestKind,
  listed: ListedName,
): Breach | undefined {
  if (listed.name === PROOFS_PACKAGE) {
    return LISTS_PROOFS;
  }
  switch (kind.kind) {
    case 'layer':
      return breachOfLayer(layers, tools, kind.layer, listed);
    case 'test-support':
      return breachOfTestSupport(tools, listed);
    case 'estate':
      return breachOfEstate(listed);
    // These are held to the rule above alone.
    case 'proofs':
    case 'unlisted-folder':
    case 'misplaced':
      return undefined;
    default: {
      const exhaustive: never = kind;
      return exhaustive;
    }
  }
}

/**
 * What a layer may list: the layer directly below it, and nothing of the layers
 * for the first; and for development, test-support and the tools too.
 */
function breachOfLayer(
  layers: FoundationsLayers,
  tools: FoundationsTools,
  layer: string,
  { name, onlyForDevelopment }: ListedName,
): Breach | undefined {
  const place = layers.names.findIndex((each) => packageNameOfLayer(layers, each) === name);
  if (place !== -1) {
    const own = layers.names.indexOf(layer);
    return place === own - 1 ? undefined : notTheLayerBelow(layers, name, layer, own);
  }
  const isForDevelopment = name === TEST_SUPPORT_PACKAGE || tools.every.includes(name);
  if (isForDevelopment) {
    return onlyForDevelopment ? undefined : outsideDevelopment(name);
  }
  if (!onlyForDevelopment) {
    return {
      rule: 'foundations-nothing-leaves',
      what: `lists ${name}, and a layer depends on nothing but the layer directly below it.`,
      cure:
        'The foundations rest on nothing but the language. Remove the dependency, or build what ' +
        'is needed as an element.',
    };
  }
  return notATool(name);
}

/** What `test-support` may list: the tools, its own among them, for development alone. */
function breachOfTestSupport(
  tools: FoundationsTools,
  { name, onlyForDevelopment }: ListedName,
): Breach | undefined {
  if (isFoundationsName(name)) {
    return {
      rule: 'foundations-nothing-leaves',
      what: `lists ${name}: test-support depends on no layer.`,
      cure: 'Have the test hand the helper the values it needs.',
    };
  }
  const isTool = tools.every.includes(name) || tools.testSupport.includes(name);
  if (!isTool) {
    return notATool(name);
  }
  return onlyForDevelopment ? undefined : outsideDevelopment(name);
}

/** What the estate may list of the foundations: the top layer's package. */
function breachOfEstate({ name }: ListedName): Breach | undefined {
  if (!isFoundationsName(name) || name === TOP_LAYER_PACKAGE) {
    return undefined;
  }
  return {
    rule: 'foundations-entered-by-the-top-layer',
    what: `lists ${name}, a package inside the foundations.`,
    cure:
      `The only external interface is the top layer's package, ${TOP_LAYER_PACKAGE}. List that ` +
      'package and import the public face you need by its subpath; if no face offers it, the ' +
      "capability's design is where that is settled.",
  };
}

/**
 * The refusal of a layer that lists a layer other than the one directly below it.
 *
 * @param layers - The list of layers.
 * @param name - The package of a layer that the manifest lists.
 * @param layer - The layer whose manifest it is.
 * @param own - The place of that layer in the list.
 */
function notTheLayerBelow(
  layers: FoundationsLayers,
  name: string,
  layer: string,
  own: number,
): Breach {
  const below = layers.names[own - 1];
  return {
    rule: 'foundations-layers-import-one-below',
    what:
      below === undefined
        ? `lists ${name}; ${layer} is the first layer in packages/foundations/layers.json, and lists no layer.`
        : `lists ${name}; ${layer} may list one layer, ${packageNameOfLayer(layers, below)}, the layer directly below it in packages/foundations/layers.json.`,
    cure:
      'A layer imports only from the layer directly below it. Look again at whether the elements ' +
      'are divided along the right conceptual boundary, whether one can be decomposed further, ' +
      'and whether each sits at the right layer: one level above the highest thing it imports. ' +
      'What more than one element needs is pulled out into a lower element. Where that does not ' +
      'resolve it, stop and bring the finding to the owner. An element that only hands names up ' +
      'from the layer below is never the mend.',
  };
}
