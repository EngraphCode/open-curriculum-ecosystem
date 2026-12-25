/**
 * Statusline emission composition: payload logging, misconfiguration
 * warnings, the choice of logo, planning, the allowance save, and rendering in
 * their contract order.
 *
 * @remarks
 * Extracted from the bin so the composition contracts are testable through
 * injected deps (ADR-078): the raw payload is logged BEFORE planning
 * (malformed and noop payloads are exactly the invocations a diagnosis
 * needs), and a warning about a setting precedes EVERY outcome — noop,
 * render, and render-throw alike. The bin composes the real deps and
 * writes the returned string.
 *
 * @packageDocumentation
 */

import { chooseLogo, type CalendarDay, type LogoCatalogue } from './logo-choice.js';
import { type Logo } from './logo.js';
import { BOLD, RED, RESET } from './statusline-ansi.js';
import { configWarningLine, resolveDebugLogConfig } from './statusline-debug-log.js';
import { planStatuslineExecution, type StatuslinePlan } from './statusline-identity-input.js';

/** The render-plan inputs the injected renderer receives. */
export type RenderInputs = Extract<StatuslinePlan, { kind: 'render' }>['inputs'];

/**
 * The injected composition surface, faked in tests and composed with the
 * real environment, clock, log appender, and renderer by the bin.
 */
export interface EmitDeps {
  readonly env: Readonly<Record<string, string | undefined>>;
  readonly nowIso: () => string;
  /** The local calendar day, on which holiday logos depend. */
  readonly today: () => CalendarDay;
  readonly catalogue: LogoCatalogue;
  readonly appendEntry: (path: string, payload: string, nowIso: string) => void;
  /** Saves the payload's allowance figures for its session; never throws. */
  readonly saveAllowance: (inputs: RenderInputs, nowIso: string) => void;
  /** Renders the statusline beside the chosen logo, or without a logo column. */
  readonly render: (inputs: RenderInputs, logo: Logo | undefined) => string;
}

/**
 * Compose the full statusline output for one stdin payload.
 *
 * @param rawJson - The stdin payload exactly as received, pre-parse.
 * @param deps - The injected composition surface.
 * @returns Everything the adapter writes for this invocation: the
 * warning for each setting that is set but invalid (the log destination, the
 * logo), then the rendered statusline or — on a renderer fault — a loud fault
 * token; empty only for a clean noop.
 */
export function emitStatusline(rawJson: string, deps: EmitDeps): string {
  const debugLog = resolveDebugLogConfig(deps.env);
  if (debugLog.kind === 'enabled') {
    deps.appendEntry(debugLog.path, rawJson, deps.nowIso());
  }
  const { logo, warnings: logoWarnings } = chooseLogo(
    {
      org: deps.env.PRACTICE_STATUSLINE_ORG,
      enableHolidays: deps.env.PRACTICE_STATUSLINE_ENABLE_HOLIDAYS,
    },
    deps.today(),
    deps.catalogue,
  );
  const warningPrefix = [
    ...(debugLog.kind === 'invalid' ? [debugLog.warning] : []),
    ...logoWarnings,
  ]
    .map((warning) => configWarningLine(warning, { red: RED, bold: BOLD, reset: RESET }))
    .join('');
  const plan = planStatuslineExecution(rawJson, {
    ...(deps.env.PRACTICE_AGENT_SESSION_ID_CLAUDE === undefined
      ? {}
      : { PRACTICE_AGENT_SESSION_ID_CLAUDE: deps.env.PRACTICE_AGENT_SESSION_ID_CLAUDE }),
    ...(deps.env.CLAUDE_CODE_REMOTE_SESSION_ID === undefined
      ? {}
      : { CLAUDE_CODE_REMOTE_SESSION_ID: deps.env.CLAUDE_CODE_REMOTE_SESSION_ID }),
  });
  if (plan.kind === 'noop') {
    return warningPrefix;
  }
  deps.saveAllowance(plan.inputs, deps.nowIso());
  try {
    return warningPrefix + deps.render(plan.inputs, logo);
  } catch (error) {
    // Fail loud, never blank: the fault token joins the warning rather than
    // replacing it, so a misconfiguration stays visible through a renderer
    // fault.
    return `${warningPrefix}${RED}${BOLD}⚠ statusline: ${String(error)}${RESET}`;
  }
}
