import { z } from 'zod';

import { COUNTRY_CODE, CURRENCY_CODE, ISO_DATE, SLUG } from './constants';
import { isCalendarDate } from './rules';

export const slugSchema = z.string().regex(SLUG);

/** An `http` or `https` URL. Other schemes (`javascript:`, `data:`) are rejected. */
export const webUrlSchema = z.url({ protocol: /^https?$/ });

/** ISO 3166-1 alpha-2, resolved against `data/reference/countries.json`. */
export const countryCodeSchema = z.string().regex(COUNTRY_CODE);

/** ISO 4217, resolved against `data/reference/currencies.json`. */
export const currencyCodeSchema = z.string().regex(CURRENCY_CODE);

/** A calendar-valid `YYYY-MM-DD` date. */
export const isoDateSchema = z
  .string()
  .regex(ISO_DATE)
  .refine(isCalendarDate, { message: 'Not a valid calendar date' });
