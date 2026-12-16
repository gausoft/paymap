/** Properties attached to an event: plain values only. */
export type EventData = Record<string, string | number | boolean>;

/** The part of the counter's script this site calls. */
export interface UmamiTracker {
  track(name: string, data?: EventData): void;
}

/** What the counter is about to send; `name` is set for an event and absent for a pageview. */
export interface SendPayload {
  url?: string;
  name?: string;
  [key: string]: unknown;
}

declare global {
  interface Window {
    /** Absent until the script has loaded, and on any domain the counter ignores. */
    umami?: UmamiTracker;
    /** Read by the counter's script when it loads. */
    umamiConfig?: { beforeSend: (type: string, payload: SendPayload) => SendPayload | false };
  }
}

/** Where a search was typed. */
export type SearchPlace = 'window' | 'catalogue';

/** A click that leaves the site, or fetches an open data file. */
export type LinkEvent = { name: 'outbound_click'; data: { host: string } } | { name: 'download'; data: { file: string } };
