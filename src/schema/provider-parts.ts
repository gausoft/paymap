import { z } from 'zod';

import {
  CAPABILITY_KINDS,
  CARD_ORIGINS,
  DELAY_UNITS,
  FEE_DIRECTIONS,
  FEE_PAYERS, FEE_RESTRICTIONS,
  INCIDENT_TYPES,
  LICENCE_TYPES,
  METHOD_KINDS,
  PRICING_ROUTES,
  SANDBOX_ACCESS,
  SETTLEMENT_DESTINATIONS,
  SETTLEMENT_TRIGGERS,
  SIGNUP_ROUTES,
  WEBHOOK_SIGNATURES,
} from './constants';
import { countryCodeSchema as countryCode, currencyCodeSchema as currencyCode, isoDateSchema, slugSchema, webUrlSchema } from './primitives';
import { addRuleProblems, bandProblems, feeAmountProblems, limitListProblems, limitProblems } from './rules';
import { sourceKeySchema } from './source';
import { sourcedFact } from './sourced-fact';

export const moneySchema = z.strictObject({
  amount: z.number().nonnegative(),
  currency: currencyCode,
});

/** A way to pay, optionally narrowed to a brand from `data/reference/brands.json`. */
export const methodSchema = z.strictObject({
  kind: z.enum(METHOD_KINDS),
  brand: slugSchema.optional(),
});

/** Kinds that must always name the card network or the mobile money operator. */
const NAMED_KINDS: readonly string[] = ['card', 'mobile_money'];

export const coverageSchema = z.strictObject({
  country: countryCode,
  /** A merchant registered in this country can open an account. */
  merchant_onboarding: z.boolean().optional(),
  /** Omitted when no source describes it either way. */
  collection: z.boolean().optional(),
  payout: z.boolean().optional(),
  methods: z.array(methodSchema).superRefine((methods, context) => {
    methods.forEach((method, index) => {
      if (NAMED_KINDS.includes(method.kind) && method.brand === undefined) {
        context.addIssue({ code: 'custom', path: [index, 'brand'], message: `A ${method.kind} method must name its brand` });
      }
    });
  }),
  currencies: z.array(currencyCode).min(1),
  /** A limit of the source, such as a page that names no country. */
  note: z.string().min(1).optional(),
  source: sourceKeySchema,
});

/** A sourced feature beyond collection and payout, with its time limit when the source gives one. */
export const capabilitySchema = z.strictObject({
  kind: z.enum(CAPABILITY_KINDS),
  within_days: z.number().int().positive().optional(),
  source: sourceKeySchema,
});

export const licenceSchema = z.strictObject({
  country: countryCode,
  regulator: slugSchema,
  type: z.enum(LICENCE_TYPES),
  number: z.string().min(1).optional(),
  /** The entity name exactly as it appears on the register. */
  holder: z.string().min(1),
  /** The licence belongs to a partner the provider works under, as the provider's own terms name it. */
  partner: z.boolean().optional(),
  note: z.string().min(1).optional(),
  source: sourceKeySchema,
});

/** The provider was looked for in a register and not found. Never read as "unlicensed". */
export const registerAbsenceSchema = z.strictObject({
  regulator: slugSchema,
  country: countryCode.optional(),
  checked_at: isoDateSchema,
  source: sourceKeySchema,
});

/** Transaction amount band of a tiered fee: at least one bound, one currency, `from` <= `to`. */
export const bandSchema = z
  .strictObject({ from: moneySchema.optional(), to: moneySchema.optional() })
  .superRefine((band, ctx) => addRuleProblems(bandProblems(band), ctx));

export const feeSchema = z
  .strictObject({
    country: countryCode,
    method: methodSchema,
    direction: z.enum(FEE_DIRECTIONS),
    card_origin: z.enum(CARD_ORIGINS).optional(),
    percent: z.number().min(0).max(100).optional(),
    fixed: moneySchema.optional(),
    /** The source gives this only as the lowest rate ("from 1.8%"), not as what every merchant pays. */
    starting_rate: z.literal(true).optional(),
    /** The source gives this rate as approximate ("about 4.5%"). */
    approximate: z.literal(true).optional(),
    cap: moneySchema.optional(),
    minimum: moneySchema.optional(),
    /** Transaction amount band the fee applies to, for tiered pricing. */
    band: bandSchema.optional(),
    vat_included: z.boolean().optional(),
    payer: z.enum(FEE_PAYERS).optional(),
    plan: z.string().min(1).optional(),
    /** Set when `plan` names the company that processes the payment, not a tier the merchant picks. */
    plan_is_processor: z.literal(true).optional(),
    /** Set when a standard online payment does not pay this rate: left out of the home fee card. */
    restricted_to: z.enum(FEE_RESTRICTIONS).optional(),
    note: z.string().min(1).optional(),
    source: sourceKeySchema,
  })
  .superRefine((fee, ctx) => addRuleProblems(feeAmountProblems(fee), ctx));

/**
 * How long collected money takes to reach the merchant, as one source states it. A provider
 * whose pages disagree gets one entry per statement, so the sheet shows both.
 */
export const settlementSchema = z
  .strictObject({
    /** Set when the delay holds only under a condition, or another page contradicts it. */
    conditional: z.literal(true).optional(),
    /** Omitted when the source names no country. */
    country: countryCode.optional(),
    destination: z.enum(SETTLEMENT_DESTINATIONS),
    trigger: z.enum(SETTLEMENT_TRIGGERS).optional(),
    min: z.number().int().nonnegative(),
    max: z.number().int().nonnegative(),
    unit: z.enum(DELAY_UNITS),
    note: z.string().min(1).optional(),
    source: sourceKeySchema,
  })
  .refine((delay) => delay.min <= delay.max, { message: 'Settlement `min` must not exceed `max`', path: ['max'] });

export const integrationSchema = z.strictObject({
  public_docs: sourcedFact(z.boolean()).optional(),
  sandbox: sourcedFact(z.enum(SANDBOX_ACCESS)).optional(),
  webhook_signature: sourcedFact(z.enum(WEBHOOK_SIGNATURES)).optional(),
  official_sdks: sourcedFact(z.array(z.string().min(1))).optional(),
  public_pricing: sourcedFact(z.boolean()).optional(),
  pricing_route: sourcedFact(z.enum(PRICING_ROUTES)).optional(),
  status_page: sourcedFact(webUrlSchema.nullable()).optional(),
  docs_url: webUrlSchema.optional(),
});

/** A delay in days, from the shortest to the longest the source gives. */
export const dayRangeSchema = z
  .strictObject({ min: z.number().int().nonnegative(), max: z.number().int().nonnegative() })
  .refine((days) => days.min <= days.max, { message: '`min` must not exceed `max`', path: ['max'] });

export const onboardingSchema = z.strictObject({
  signup: sourcedFact(z.enum(SIGNUP_ROUTES)).optional(),
  /** `countries` limits the answer to those countries, when the source speaks of them only. */
  individuals_allowed: sourcedFact(z.boolean()).extend({ countries: z.array(countryCode).min(1).optional() }).optional(),
  documents: sourcedFact(z.array(z.string().min(1))).optional(),
  days: sourcedFact(dayRangeSchema).optional(),
  security_deposit: sourcedFact(z.boolean()).optional(),
});

/** Smallest and largest amount of one payment, for one country when the source narrows it. */
export const transactionLimitSchema = z
  .strictObject({
    country: countryCode.optional(),
    minimum: moneySchema.optional(),
    maximum: moneySchema.optional(),
  })
  .superRefine((limit, ctx) => addRuleProblems(limitProblems(limit), ctx));

/** How an account works once open: limits, payout requirements, what it may sell. */
export const operationsSchema = z.strictObject({
  /** Whether collected money lands on a balance held at the provider, withdrawn on request. */
  merchant_balance: sourcedFact(z.boolean()).optional(),
  transaction_limits: sourcedFact(
    z
      .array(transactionLimitSchema)
      .min(1)
      .superRefine((limits, ctx) => addRuleProblems(limitListProblems(limits), ctx)),
  ).optional(),
  recurring_payments: sourcedFact(z.boolean()).optional(),
  /** E-commerce plugins the provider publishes. An empty list means none. */
  ecommerce_plugins: sourcedFact(z.array(z.string().min(1))).optional(),
  /** What a merchant must set up before sending money, such as an allowlisted server address. */
  payout_requirements: sourcedFact(z.array(z.string().min(1)).min(1)).optional(),
  /** Activities the terms refuse, in the provider's own words. */
  prohibited_activities: sourcedFact(z.array(z.string().min(1)).min(1)).optional(),
});

export const incidentSchema = z.strictObject({
  date: isoDateSchema,
  type: z.enum(INCIDENT_TYPES),
  countries: z.array(countryCode),
  summary: z.string().min(1),
  source: sourceKeySchema,
});
