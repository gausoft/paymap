import type { BrandLogo, Logo, MethodLogo } from '../schema/logo';
import type { Provider } from '../schema/provider';
import { reporter } from './check-reference-data';
import { BRAND_LOGOS_FILE, LOGOS_FILE, METHOD_LOGOS_FILE } from './data-paths';
import type { Issue, KnownIds } from './dataset-types';

/** Each logo belongs to a known provider, once per variant, under the file name its entry implies. */
export function checkLogos(logos: Logo[], known: KnownIds, issues: Issue[]): void {
  const report = reporter(issues, LOGOS_FILE);
  const seen = new Set<string>();

  logos.forEach((logo, i) => {
    const key = `${logo.provider}-${logo.variant}`;

    if (!known.providers.has(logo.provider)) {
      report(`${i}.provider`, `Unknown provider "${logo.provider}"`);
    }

    if (seen.has(key)) {
      report(String(i), `Duplicate ${logo.variant} for "${logo.provider}"`);
    }
    seen.add(key);

    if (!logo.file.startsWith(`logos/${key}.`)) {
      report(`${i}.file`, `File must be named "logos/${key}.<ext>"`);
    }
  });
}

/** A verified sheet is never published with the letter badge: it needs the provider's square mark. */
export function checkProviderMarks(logos: Logo[], file: string, provider: Provider, issues: Issue[]): void {
  const hasMark = logos.some((logo) => logo.provider === provider.slug && logo.variant === 'mark');

  if (provider.status === 'verified' && !hasMark) {
    reporter(issues, file)('status', 'A verified provider needs a "mark" logo');
  }
}

/** Each brand logo belongs to a brand of `brands.json`, once per variant, under the file name its entry implies. */
export function checkBrandLogos(logos: BrandLogo[], known: KnownIds, issues: Issue[]): void {
  const report = reporter(issues, BRAND_LOGOS_FILE);
  const seen = new Set<string>();

  logos.forEach((logo, i) => {
    const key = `${logo.brand}-${logo.variant}`;

    if (!known.brands.has(logo.brand)) {
      report(`${i}.brand`, `Unknown brand "${logo.brand}"`);
    }

    if (seen.has(key)) {
      report(String(i), `Duplicate ${logo.variant} for "${logo.brand}"`);
    }
    seen.add(key);

    if (!logo.file.startsWith(`logos/brands/${key}.`)) {
      report(`${i}.file`, `File must be named "logos/brands/${key}.<ext>"`);
    }
  });
}

/** Each method logo appears once per kind and variant, under the file name its entry implies. */
export function checkMethodLogos(logos: MethodLogo[], issues: Issue[]): void {
  const report = reporter(issues, METHOD_LOGOS_FILE);
  const seen = new Set<string>();

  logos.forEach((logo, i) => {
    const key = `${logo.kind.replaceAll('_', '-')}-${logo.variant}`;

    if (seen.has(key)) {
      report(String(i), `Duplicate ${logo.variant} for "${logo.kind}"`);
    }
    seen.add(key);

    if (!logo.file.startsWith(`logos/methods/${key}.`)) {
      report(`${i}.file`, `File must be named "logos/methods/${key}.<ext>"`);
    }
  });
}
