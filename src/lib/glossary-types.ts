/** How a term is drawn: its icon on a coloured disc. */
export interface GlossaryLook {
  readonly background: string;
  readonly foreground: string;
  readonly icon: string;
}

/** What the search knows of a term. Every text is already normalised. */
export interface GlossaryEntry {
  readonly id: string;
  /** Name, other names and keywords. */
  readonly names: string;
  /** Definition and example. */
  readonly body: string;
}
