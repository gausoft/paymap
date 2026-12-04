/** Kinds of actors a provider can be. A provider may belong to several. */
export const FAMILIES = [
  'switch',
  'acquirer',
  'operator_api',
  'wallet',
  'aggregator',
  'orchestrator',
  'merchant_of_record',
] as const;

/** Whether a record has been checked against its sources by a maintainer. */
export const RECORD_STATUSES = ['draft', 'verified'] as const;

/** The provider's own life cycle as a business. */
export const LIFECYCLES = ['active', 'beta', 'acquired', 'merged', 'closed', 'suspended'] as const;

export const SOURCE_KINDS = [
  'regulator_register',
  'official_page',
  'official_docs',
  'press',
  'integrator_evidence',
  'third_party',
] as const;

export const CONFIDENCE_LEVELS = ['high', 'medium', 'low'] as const;

export const REGIONS = ['north', 'west', 'central', 'east', 'southern'] as const;

export const MONETARY_UNIONS = ['uemoa', 'cemac'] as const;

export const METHOD_KINDS = [
  'card',
  'mobile_money',
  'wallet',
  'bank_transfer',
  'ussd',
  'qr',
  'virtual_account',
  'direct_debit',
  'cash',
  'apple_pay',
  'google_pay',
] as const;

export const FEE_DIRECTIONS = [
  'collection',
  'payout',
  'withdrawal',
  'refund',
  'chargeback',
  'fx',
  'subscription',
  'setup',
] as const;

/** What a provider lets a merchant do besides collecting and paying out. */
export const CAPABILITY_KINDS = ['bulk_payout', 'refund', 'payout_reversal'] as const;

export const CARD_ORIGINS = ['local', 'regional', 'international'] as const;

export const FEE_PAYERS = ['merchant', 'customer', 'configurable'] as const;
export const FEE_RESTRICTIONS = ['in_person', 'merchant_app', 'segment'] as const;

export const LICENCE_TYPES = [
  'payment_institution',
  'e_money_institution',
  'bank',
  'payment_service_provider',
  'mobile_money_operator',
  'switch',
  'other',
] as const;

export const SANDBOX_ACCESS = ['self_serve', 'after_kyc', 'none'] as const;

/** How a merchant asks for an account: `online` on its own, `on_request` by contacting the provider first. */
export const SIGNUP_ROUTES = ['online', 'on_request'] as const;

/** Where a provider that publishes no fee table says its fees are found. */
export const PRICING_ROUTES = ['sales', 'local_operator', 'dashboard'] as const;

/** `shared_secret`: a static secret echoed in a header, not a signature of the payload. */
export const WEBHOOK_SIGNATURES = ['hmac', 'asymmetric', 'shared_secret', 'ip_allowlist', 'none'] as const;

/**
 * Where collected money becomes the merchant's: `balance` is the merchant's account with the
 * provider, the others are accounts the merchant holds elsewhere; `any` when the source names none.
 */
export const SETTLEMENT_DESTINATIONS = ['balance', 'mobile_money', 'bank_account', 'any'] as const;

/** `on_request`: the merchant asks for a withdrawal; `automatic`: the provider sends it on its own. */
export const SETTLEMENT_TRIGGERS = ['automatic', 'on_request'] as const;

/** `business_hours`: working hours, whose length per day the sources do not state. */
export const DELAY_UNITS = ['minutes', 'hours', 'business_hours', 'days', 'business_days'] as const;

export const INCIDENT_TYPES = ['outage', 'fraud', 'breach', 'sanction', 'payout_delay'] as const;

export const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const COUNTRY_CODE = /^[A-Z]{2}$/;

export const CURRENCY_CODE = /^[A-Z]{3}$/;

export const LOGO_VARIANTS = ['mark', 'wordmark'] as const;

export const LOGO_SHAPES = ['round'] as const;

/** `logos/<slug>-<variant>.<ext>`, raster or vector formats every browser shows. */
export const LOGO_FILE = /^logos\/[a-z0-9]+(?:-[a-z0-9]+)*\.(?:svg|png|webp|jpg)$/;

/** `logos/brands/<brand>-<variant>.<ext>`, same formats. */
export const BRAND_LOGO_FILE = /^logos\/brands\/[a-z0-9]+(?:-[a-z0-9]+)*\.(?:svg|png|webp|jpg)$/;

/** `logos/methods/<kind>-<variant>.<ext>`, the kind spelt with hyphens, same formats. */
export const METHOD_LOGO_FILE = /^logos\/methods\/[a-z0-9]+(?:-[a-z0-9]+)*\.(?:svg|png|webp|jpg)$/;

/** Icons a glossary term can show, drawn in `src/lib/glossary-look.ts`. */
export const GLOSSARY_ICONS = [
  'bank',
  'bell',
  'box',
  'calendar',
  'card',
  'cash',
  'check',
  'code',
  'coins',
  'dispute',
  'download',
  'flask',
  'globe',
  'hash',
  'id-card',
  'key',
  'link',
  'lock',
  'pen',
  'percent',
  'phone',
  'pulse',
  'qr',
  'repeat',
  'seal',
  'search',
  'shield',
  'shop',
  'stack',
  'to-bank',
  'undo',
  'upload',
  'window',
] as const;

export type GlossaryIcon = (typeof GLOSSARY_ICONS)[number];

/** Colours of a glossary section. */
export const GLOSSARY_TONES = ['money', 'methods', 'actors', 'rules', 'technical'] as const;

export type GlossaryTone = (typeof GLOSSARY_TONES)[number];
