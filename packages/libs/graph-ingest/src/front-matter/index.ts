/**
 * Front-matter ingestion entrypoint: Markdown files whose YAML front matter
 * describes them, to quads (ADR-221 §1).
 *
 * Give {@link loadFrontMatter} the text of every file and a JSON-LD context,
 * and it returns one graph, or every fault with the file it is in. It reads no
 * file, fetches nothing, and knows neither a kind of plan nor an address.
 *
 * @packageDocumentation
 */

export { markOfExactText, markOfText } from './content-mark.js';
export { lateFrontMatters } from './late-front-matter.js';
export type { LateFrontMatter } from './late-front-matter.js';
export { loadFrontMatter } from './load-front-matter.js';
export type { PageForms } from './page-form.js';
export { idsStandingIn } from './plan-ids.js';
export { showsWords } from './page-tokens.js';
export { splitFile } from './split-file.js';
export { PLAN_FILE_ERROR_NAMES } from './types.js';
export type {
  FileFault,
  FrontMatterError,
  FrontMatterGraph,
  FrontMatterOptions,
  LeftOutField,
  PlanFileErrorName,
  PlanOrigin,
  PlanText,
  TypedFile,
} from './types.js';
