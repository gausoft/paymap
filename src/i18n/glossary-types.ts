/** Texts of the glossary page around the terms, which live in `data/glossary/`. */
export interface GlossaryStrings {
  readonly title: string;
  readonly description: string;
  readonly eyebrow: string;
  readonly heading: string;
  readonly intro: string;
  readonly searchLabel: string;
  readonly clear: string;
  readonly indexLabel: string;
  readonly showIndex: (count: number) => string;
  /** `{count}` is replaced in the browser too. */
  readonly count: { readonly one: string; readonly other: string };
  readonly forExample: string;
  readonly none: string;
  readonly source: string;
}
