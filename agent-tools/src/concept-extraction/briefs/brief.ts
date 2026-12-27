/** One brief: one question that a scanner asks of a section. */
export interface Brief {
  readonly kind: string;
  readonly many: string;
  /** The letter that opens the id of each finding of this kind. */
  readonly letter: string;
  readonly is: string;
  readonly rules: readonly string[];
  /** A field that only this kind has, with what goes in it. */
  readonly extra?: readonly [name: string, holds: string];
  readonly example: { readonly text: string; readonly gives: string };
  readonly nothing: { readonly text: string; readonly why: string };
}
