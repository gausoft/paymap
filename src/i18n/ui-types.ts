/** Every interface string of the site shell. One dictionary per locale implements it. */
export interface UiStrings {
  readonly languageName: string;
  /** Tag on a link whose page is not built yet. */
  readonly soon: string;
  readonly header: {
    readonly homeLabel: string;
    readonly mainNavLabel: string;
    /** First stop of the keyboard: straight to the page content, past the header. */
    readonly skipLabel: string;
    readonly searchLabel: string;
    readonly searchPlaceholder: string;
    readonly searchShortcut: string;
    readonly menuLabel: string;
    readonly providers: string;
    readonly compare: string;
    readonly method: string;
    readonly contribute: string;
    readonly languageLabel: string;
    readonly closeLabel: string;
  };
  readonly search: SearchStrings;
  readonly contribute: {
    readonly guided: ContributePath;
    readonly github: ContributePath;
    readonly start: string;
  };
  readonly footer: {
    readonly tagline: string;
    readonly mapLabel: string;
    readonly explore: FooterColumn;
    readonly method: FooterColumn;
    readonly contribute: FooterColumn;
    readonly licence: string;
  };
  readonly notFound: {
    readonly title: string;
    readonly text: string;
    readonly home: string;
    readonly providers: string;
  };
}

export interface FooterColumn {
  readonly title: string;
  readonly links: readonly FooterLink[];
}

export interface FooterLink {
  readonly label: string;
  /** Site path without locale prefix (`/compare`), or an absolute URL. */
  readonly href: string;
  readonly highlight?: boolean;
}

export interface SearchStrings {
  readonly dialogLabel: string;
  readonly escape: string;
  readonly providers: string;
  readonly countries: (count: number) => string;
  readonly idle: string;
  /** Read out by screen readers after each keystroke; `{count}` is replaced in the browser. */
  readonly found: { readonly one: string; readonly other: string };
  /** `{query}` is replaced in the browser by what the visitor typed. */
  readonly noResult: string;
  readonly noResultHint: string;
  readonly suggest: string;
  readonly keys: string;
}

export interface ContributePath {
  readonly eyebrow: string;
  readonly title: string;
  readonly text: string;
}
