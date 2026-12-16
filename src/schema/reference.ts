import { z } from 'zod';

import { MONETARY_UNIONS, REGIONS } from './constants';
import { countryCodeSchema, currencyCodeSchema, slugSchema, webUrlSchema } from './primitives';

export const countrySchema = z.strictObject({
  code: countryCodeSchema,
  name_en: z.string().min(1),
  name_fr: z.string().min(1),
  region: z.enum(REGIONS),
  monetary_union: z.enum(MONETARY_UNIONS).optional(),
  currency: currencyCodeSchema,
});

export type Country = z.infer<typeof countrySchema>;

/** An ISO 4217 currency that data files may quote amounts in. */
export const currencySchema = z.strictObject({
  code: currencyCodeSchema,
  name: z.string().min(1),
});

export type Currency = z.infer<typeof currencySchema>;

/** A consumer-facing payment brand, such as a mobile money wallet or a card scheme. */
export const brandSchema = z.strictObject({
  id: slugSchema,
  name: z.string().min(1),
  /** How the name reads where room is short. */
  short_name: z.string().min(1).max(16).optional(),
  kind: z.enum(['mobile_money', 'wallet', 'card_scheme']),
  /** Group operating the brand, informational only. */
  group: z.string().min(1).optional(),
  countries: z.array(countryCodeSchema).min(1),
  /** Earlier names of the brand, so old fee grids still resolve. */
  former_names: z.array(z.string().min(1)).optional(),
  /** Short names people type, such as "OM" for Orange Money. Read by the search only. */
  nicknames: z.array(z.string().min(1)).optional(),
});

export type Brand = z.infer<typeof brandSchema>;

export const regulatorSchema = z.strictObject({
  id: slugSchema,
  name: z.string().min(1),
  countries: z.array(countryCodeSchema).min(1),
  website: webUrlSchema,
});

export type Regulator = z.infer<typeof regulatorSchema>;

/** Other names a country is searched by: capitals, large cities, acronyms. */
export const placeSchema = z.strictObject({
  country: countryCodeSchema,
  aliases: z.array(z.string().min(1)).min(1),
});

export type Place = z.infer<typeof placeSchema>;

export const countriesFileSchema = z.array(countrySchema);
export const currenciesFileSchema = z.array(currencySchema);
export const brandsFileSchema = z.array(brandSchema);
export const regulatorsFileSchema = z.array(regulatorSchema);
export const placesFileSchema = z.array(placeSchema);
