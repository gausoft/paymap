/** Texts of the privacy page: what the site measures, and what it does not. */
export interface PrivacyStrings {
  readonly title: string;
  readonly description: string;
  readonly eyebrow: string;
  readonly heading: string;
  /** The one-sentence promise shown under the heading. */
  readonly intro: string;
  readonly measuredTitle: string;
  /** Paragraphs of the section, in reading order. */
  readonly measured: readonly string[];
}
