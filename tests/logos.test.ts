import { describe, expect, it } from 'vitest';

import { checkDataset } from '../src/lib/check-dataset';
import { brandLogoSchema, logoSchema, methodLogoSchema } from '../src/schema/logo';
import { dataset, provider } from './fixtures/build';

const MARK = {
  provider: 'acme-pay',
  variant: 'mark',
  file: 'logos/acme-pay-mark.svg',
  url: 'https://acme.example/icon.svg',
  observed_at: '2026-11-19',
} as const;

const BRAND_MARK = {
  brand: 'mtn-momo',
  variant: 'mark',
  file: 'logos/brands/mtn-momo-mark.png',
  url: 'https://mtn.example/icon.png',
  observed_at: '2026-11-19',
} as const;

function logoIssues(logos: Array<Record<string, unknown>>): string[] {
  const data = { ...dataset(provider()), logos: logos.map((logo) => logoSchema.parse(logo)) };

  return checkDataset(data)
    .filter((issue) => issue.file === 'data/reference/logos.json')
    .map((issue) => `${issue.path}: ${issue.message}`);
}

describe('logoSchema', () => {
  it('requires the download URL and its date', () => {
    expect(logoSchema.safeParse({ ...MARK, url: undefined }).success).toBe(false);
    expect(logoSchema.safeParse({ ...MARK, observed_at: '2026-02-30' }).success).toBe(false);
  });

  it('accepts only image files under logos/', () => {
    expect(logoSchema.safeParse({ ...MARK, file: 'logos/acme-pay-mark.ico' }).success).toBe(false);
    expect(logoSchema.safeParse({ ...MARK, file: '../acme-pay-mark.svg' }).success).toBe(false);
  });
});

describe('checkLogos', () => {
  it('accepts one mark and one wordmark per provider', () => {
    expect(logoIssues([MARK, { ...MARK, variant: 'wordmark', file: 'logos/acme-pay-wordmark.png' }])).toEqual([]);
  });

  it('reports an unknown provider, a duplicate and a misnamed file', () => {
    expect(logoIssues([MARK, MARK, { ...MARK, provider: 'ghost-pay', file: 'logos/acme-pay-mark.png' }])).toEqual([
      '1: Duplicate mark for "acme-pay"',
      '2.provider: Unknown provider "ghost-pay"',
      '2.file: File must be named "logos/ghost-pay-mark.<ext>"',
    ]);
  });
});

function brandLogoIssues(logos: Array<Record<string, unknown>>): string[] {
  const data = { ...dataset(provider()), brandLogos: logos.map((logo) => brandLogoSchema.parse(logo)) };

  return checkDataset(data)
    .filter((issue) => issue.file === 'data/reference/brand-logos.json')
    .map((issue) => `${issue.path}: ${issue.message}`);
}

describe('brandLogoSchema', () => {
  it('accepts only image files under logos/brands/', () => {
    expect(brandLogoSchema.safeParse(BRAND_MARK).success).toBe(true);
    expect(brandLogoSchema.safeParse({ ...BRAND_MARK, file: 'logos/mtn-momo-mark.png' }).success).toBe(false);
  });
});

describe('checkBrandLogos', () => {
  it('reports an unknown brand, a duplicate and a misnamed file', () => {
    expect(brandLogoIssues([BRAND_MARK, BRAND_MARK, { ...BRAND_MARK, brand: 'ghost-money' }])).toEqual([
      '1: Duplicate mark for "mtn-momo"',
      '2.brand: Unknown brand "ghost-money"',
      '2.file: File must be named "logos/brands/ghost-money-mark.<ext>"',
    ]);
  });
});

const METHOD_LOGO = {
  kind: 'apple_pay',
  variant: 'wordmark',
  file: 'logos/methods/apple-pay-wordmark.svg',
  url: 'https://apple.example/mark.zip',
  observed_at: '2026-11-19',
} as const;

function methodLogoIssues(logos: Array<Record<string, unknown>>): string[] {
  const data = { ...dataset(provider()), methodLogos: logos.map((logo) => methodLogoSchema.parse(logo)) };

  return checkDataset(data)
    .filter((issue) => issue.file === 'data/reference/method-logos.json')
    .map((issue) => `${issue.path}: ${issue.message}`);
}

describe('methodLogoSchema', () => {
  it('accepts a known kind with a file under logos/methods/', () => {
    expect(methodLogoSchema.safeParse(METHOD_LOGO).success).toBe(true);
    expect(methodLogoSchema.safeParse({ ...METHOD_LOGO, kind: 'carrier_pigeon' }).success).toBe(false);
    expect(methodLogoSchema.safeParse({ ...METHOD_LOGO, file: 'logos/brands/apple-pay-wordmark.svg' }).success).toBe(false);
  });
});

describe('checkMethodLogos', () => {
  it('spells the kind with hyphens in the file name and reports duplicates', () => {
    expect(methodLogoIssues([METHOD_LOGO])).toEqual([]);
    expect(methodLogoIssues([METHOD_LOGO, { ...METHOD_LOGO, file: 'logos/methods/apple-pay.svg' }])).toEqual([
      '1: Duplicate wordmark for "apple_pay"',
      '1.file: File must be named "logos/methods/apple-pay-wordmark.<ext>"',
    ]);
  });
});

describe('checkProviderMarks', () => {
  const verified = provider({ status: 'verified', verified_at: '2026-12-03' });
  const message = 'A verified provider needs a "mark" logo';

  function markIssues(record: Record<string, unknown>, logos: Array<Record<string, unknown>>): string[] {
    const data = { ...dataset(record), logos: logos.map((logo) => logoSchema.parse(logo)) };

    return checkDataset(data)
      .filter((issue) => issue.message === message)
      .map((issue) => issue.file);
  }

  it('refuses a verified provider without a logo', () => {
    expect(markIssues(verified, [])).toEqual(['data/providers/acme-pay.json']);
    expect(markIssues(verified, [{ ...MARK, provider: 'ghost-pay', file: 'logos/ghost-pay-mark.svg' }])).toEqual(['data/providers/acme-pay.json']);
    expect(markIssues(verified, [{ ...MARK, variant: 'wordmark', file: 'logos/acme-pay-wordmark.png' }])).toEqual(['data/providers/acme-pay.json']);
  });

  it('accepts a verified provider with its mark, and a draft without one', () => {
    expect(markIssues(verified, [MARK])).toEqual([]);
    expect(markIssues(provider(), [])).toEqual([]);
  });
});
