import { CORRECTION_URL, EXPERIENCE_URL } from './site-links';

/** Correction form opened from a provider sheet, with the provider already filled in. */
export function correctionUrl(providerName: string): string {
  return prefilled(CORRECTION_URL, 'Correction', providerName);
}

/** Experience form opened from a provider sheet, with the provider already filled in. */
export function experienceUrl(providerName: string): string {
  return prefilled(EXPERIENCE_URL, 'Experience', providerName);
}

/** Same title as the form's own (`Correction: `), followed by the name a visitor reads on the sheet. */
function prefilled(formUrl: string, titlePrefix: string, providerName: string): string {
  const title = encodeURIComponent(`${titlePrefix}: ${providerName}`);

  return `${formUrl}&title=${title}&provider=${encodeURIComponent(providerName)}`;
}
