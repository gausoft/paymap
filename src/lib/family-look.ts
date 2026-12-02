import type { Family } from './catalogue-types';

/** Colours and icon of each provider family, shared by its badges and its catalogue filter. */
export const FAMILY_LOOK: Readonly<Record<Family, { background: string; foreground: string; icon: string }>> = {
  aggregator: { background: '#d5ebe6', foreground: '#0a4a46', icon: '<path d="M9 2.5l6.5 3.2L9 8.9 2.5 5.7zM2.5 9.1L9 12.3l6.5-3.2M2.5 12.4L9 15.6l6.5-3.2"/>' },
  operator_api: { background: '#fbe7b4', foreground: '#6e4600', icon: '<rect x="5" y="2.5" width="8" height="13" rx="2"/><path d="M8 13h2"/>' },
  wallet: { background: '#e9def5', foreground: '#512b7c', icon: '<rect x="2.5" y="4" width="13" height="10.5" rx="2.4"/><path d="M11 9.3h4.5M12 4V3.2L4.5 5"/>' },
  orchestrator: { background: '#dae6f8', foreground: '#1d458a', icon: '<circle cx="4" cy="9" r="1.8"/><circle cx="14" cy="4" r="1.8"/><circle cx="14" cy="14" r="1.8"/><path d="M5.8 9H8c2 0 2-5 4.2-5M8 9c2 0 2 5 4.2 5"/>' },
  merchant_of_record: { background: '#f6dde8', foreground: '#82234a', icon: '<path d="M4.5 2.5h9v13l-2.2-1.4-2.3 1.4-2.3-1.4-2.2 1.4zM7 6.5h4M7 9.5h4"/>' },
  acquirer: { background: '#e6e2d6', foreground: '#453f33', icon: '<path d="M2.5 7L9 3l6.5 4zM4.5 9.5v3.5M9 9.5v3.5M13.5 9.5v3.5M2.5 15.5h13"/>' },
  switch: { background: '#dcedd5', foreground: '#2b5720', icon: '<path d="M3 6.5h11M11 3.5l3 3-3 3M15 11.5H4M7 8.5l-3 3 3 3"/>' },
};

/** The custom properties a badge or a filter reads its colours from. */
export function familyColours(family: Family): string {
  const { background, foreground } = FAMILY_LOOK[family];

  return `--family-bg: ${background}; --family-fg: ${foreground}`;
}
