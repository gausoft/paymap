import type { Provider } from '../schema/provider';

/**
 * Licences granted to the provider itself. A licence it works under, held by a partner bank or
 * institution, stays on the sheet with the partner's name but earns no seal: the seal would read
 * as the provider being licensed.
 */
export function ownLicences(provider: Provider): Provider['licences'] {
  return provider.licences.filter((licence) => licence.partner !== true);
}

/** Regulators that licensed the provider itself, once each. */
export function ownRegulators(provider: Provider): string[] {
  return [...new Set(ownLicences(provider).map((licence) => licence.regulator))];
}
