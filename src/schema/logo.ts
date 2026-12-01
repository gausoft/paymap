import { z } from 'zod';

import { BRAND_LOGO_FILE, LOGO_FILE, LOGO_SHAPES, LOGO_VARIANTS, METHOD_KINDS, METHOD_LOGO_FILE } from './constants';
import { isoDateSchema, slugSchema, webUrlSchema } from './primitives';

/**
 * A provider logo served by the site. Logos are trademarks of their owners: each one comes from
 * the provider's own website, press kit or official social media page, identifies the provider only, and is removed on request.
 */
export const logoSchema = z.strictObject({
  provider: slugSchema,
  /** `mark`: the square symbol shown in place of the letter badge. `wordmark`: the full logo with the name. */
  variant: z.enum(LOGO_VARIANTS),
  /** Path under `public/`, named `logos/<provider>-<variant>.<ext>`. */
  file: z.string().regex(LOGO_FILE),
  /** The exact URL the file was downloaded from, on a domain of the provider, or its official social media page. */
  url: webUrlSchema,
  observed_at: isoDateSchema,
  /** `round`: the file is a disc on transparent corners, drawn with a wider margin so it sits inside the tile. */
  shape: z.enum(LOGO_SHAPES).optional(),
});

export type Logo = z.infer<typeof logoSchema>;
export type LogoVariant = Logo['variant'];

export const logosFileSchema = z.array(logoSchema);

/**
 * The logo of a payment brand from `data/reference/brands.json`, such as a mobile money wallet,
 * under the same rules: taken from the brand's or its operator's own website, removed on request.
 */
export const brandLogoSchema = z.strictObject({
  brand: slugSchema,
  variant: z.enum(LOGO_VARIANTS),
  /** Path under `public/`, named `logos/brands/<brand>-<variant>.<ext>`. */
  file: z.string().regex(BRAND_LOGO_FILE),
  url: webUrlSchema,
  observed_at: isoDateSchema,
});

export type BrandLogo = z.infer<typeof brandLogoSchema>;

export const brandLogosFileSchema = z.array(brandLogoSchema);

/**
 * The logo of a way to pay that is a product rather than a brand of `brands.json`, such as
 * Apple Pay, under the same rules: taken from its owner's website, removed on request.
 */
export const methodLogoSchema = z.strictObject({
  kind: z.enum(METHOD_KINDS),
  variant: z.enum(LOGO_VARIANTS),
  /** Path under `public/`, named `logos/methods/<kind>-<variant>.<ext>`, the kind spelt with hyphens. */
  file: z.string().regex(METHOD_LOGO_FILE),
  url: webUrlSchema,
  observed_at: isoDateSchema,
});

export type MethodLogo = z.infer<typeof methodLogoSchema>;

export const methodLogosFileSchema = z.array(methodLogoSchema);
