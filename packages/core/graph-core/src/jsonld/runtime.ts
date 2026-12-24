// The default import is the one plain `node` can link: jsonld is CommonJS.
import jsonld from 'jsonld';
import type {
  ContextDefinition as NativeJsonLdContext,
  JsonLdDocument as NativeJsonLdDocument,
  NodeObject as NativeJsonLdObject,
  Options as JsonLdOptions,
} from 'jsonld';

export type JsonLdRuntimeDocument = NativeJsonLdDocument;
export type JsonLdRuntimeContext = NativeJsonLdContext;
export type JsonLdRuntimeFrame = Parameters<typeof jsonld.frame>[1];
export type JsonLdRuntimeObject = NativeJsonLdObject;

type JsonLdDocumentLoader = NonNullable<JsonLdOptions.Expand['documentLoader']>;
type JsonLdFrameOptions = JsonLdOptions.Expand & JsonLdOptions.Frame;

interface JsonLdRuntime {
  expand(
    document: JsonLdRuntimeDocument,
    options?: JsonLdOptions.Expand,
  ): ReturnType<typeof jsonld.expand>;
  compact(
    document: JsonLdRuntimeDocument,
    context: JsonLdRuntimeContext,
    options?: JsonLdOptions.Compact,
  ): ReturnType<typeof jsonld.compact>;
  frame(
    document: JsonLdRuntimeDocument,
    frame: JsonLdRuntimeFrame,
    options?: JsonLdFrameOptions,
  ): Promise<unknown>;
}

/** The library itself, seen only as the three functions that are used here. */
export const jsonLdRuntime: JsonLdRuntime = jsonld;

// jsonld's documentLoader contract refuses a URL by REJECTING the returned
// promise — that is the third party's error protocol, which we honour rather
// than trying to make the vendor speak Result (ADR-088). The rejection is
// translated to a typed Result at our boundary (processor.ts `runProcessor`'s
// try/catch -> err(processorFailure)). Expressed as `Promise.reject` rather
// than a `throw` statement so the refusal is not an invisible throw.
//
// Every call to jsonld in the graph packages passes this one loader, because
// jsonld's default loader fetches any remote `@context` it meets.
export const noRemoteDocumentLoader: JsonLdDocumentLoader = (url: string): Promise<never> =>
  Promise.reject(new Error(`Refused to load ${url}: the graph packages load no remote document.`));

export const noRemoteExpandOptions = {
  documentLoader: noRemoteDocumentLoader,
} satisfies JsonLdOptions.Expand;

export const noRemoteCompactOptions = {
  documentLoader: noRemoteDocumentLoader,
} satisfies JsonLdOptions.Compact;

export const noRemoteFrameOptions = {
  documentLoader: noRemoteDocumentLoader,
  explicit: false,
} satisfies JsonLdFrameOptions;
