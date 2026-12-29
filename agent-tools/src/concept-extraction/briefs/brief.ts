/** One brief: one question that a scanner asks of a section. */
export interface Brief {
  readonly kind: string;
  readonly many: string;
  /** Whether a scan looks for this kind only where it names it. If not, it is a usual kind. */
  readonly onRequest: boolean;
  readonly is: string;
  readonly rules: readonly string[];
  /** A field that only this kind has, with what goes in it. */
  readonly extra?: readonly [name: string, holds: string];
  readonly example: { readonly text: string; readonly gives: string };
  readonly nothing: { readonly text: string; readonly why: string };
}
