import type { MethodKind } from './offer-types';

/**
 * Pictograms drawn for the site, one per kind of payment method, on a 24 px grid with a
 * 1.6 px round stroke in the current colour. Mobile money is a phone with a coin and a
 * signal: readable without its label. Apple Pay and Google Pay share the contactless sign.
 * Constant markup, safe to inject.
 */
export const METHOD_ICONS: Record<MethodKind, string> = {
  mobile_money:
    '<path d="M13.5 11V4.3A2.3 2.3 0 0 0 11.2 2H5.8a2.3 2.3 0 0 0-2.3 2.3v13.4A2.3 2.3 0 0 0 5.8 20h4.7"/><path d="M7.2 5h2.6"/><circle cx="16.5" cy="16" r="4.5"/><circle cx="16.5" cy="16" r="1.8"/><path d="M17 3.5a5 5 0 0 1 3.5 3.5"/><path d="M16.6 6.6a1.8 1.8 0 0 1 1 1"/>',
  card: '<rect x="2.5" y="5.5" width="19" height="13" rx="2.5"/><path d="M2.5 10h19"/><path d="M6 15h4"/>',
  wallet:
    '<path d="M4 7.5h14.5a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2H16"/><circle cx="16.5" cy="13.5" r="1.2"/>',
  bank_transfer: '<path d="M3 9.5 12 4l9 5.5"/><path d="M5.5 10.5v6.5M10 10.5v6.5M14 10.5v6.5M18.5 10.5v6.5"/><path d="M3 19.5h18"/>',
  ussd:
    '<rect x="5.5" y="2.5" width="13" height="19" rx="2.4"/><path d="M9.5 8.5h.01M14.5 8.5h.01M9.5 12.5h.01M14.5 12.5h.01M9.5 16.5h.01M14.5 16.5h.01" stroke-width="2.4"/>',
  qr: '<rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1"/><path d="M14 14h2.5v2.5M20.5 14v.01M14 20.5h.01M18 18h2.5v2.5"/>',
  virtual_account: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M7 9.5h10M7 14.5h6"/>',
  direct_debit: '<path d="M4.5 12a7.5 7.5 0 0 1 13-5.1"/><path d="M18 3.5v3.8h-3.8"/><path d="M19.5 12a7.5 7.5 0 0 1-13 5.1"/><path d="M6 20.5v-3.8h3.8"/>',
  cash: '<rect x="2.5" y="6.5" width="19" height="11" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 12h.01M18 12h.01" stroke-width="2.4"/>',
  apple_pay:
    '<path d="M7.5 9.5a3.5 3.5 0 0 1 0 5"/><path d="M11 7a7 7 0 0 1 0 10"/><path d="M14.5 4.5a10.5 10.5 0 0 1 0 15"/><path d="M18 2.5a13 13 0 0 1 0 19"/>',
  google_pay:
    '<path d="M7.5 9.5a3.5 3.5 0 0 1 0 5"/><path d="M11 7a7 7 0 0 1 0 10"/><path d="M14.5 4.5a10.5 10.5 0 0 1 0 15"/><path d="M18 2.5a13 13 0 0 1 0 19"/>',
};

/** The full svg element of a pictogram, decorative: its label sits next to it. */
export function methodIconSvg(kind: MethodKind, size: number): string {
  return `<svg class="method-icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${METHOD_ICONS[kind]}</svg>`;
}
