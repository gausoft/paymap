/** A function that returns the value to put where `value` was read (a text, or a text written in several languages), at `path` in the part. */
export type TextReplacer = (value: unknown, path: string) => unknown;

/** Facts of each group of the profile whose note is translatable. */
const FACT_NOTES: Readonly<Record<string, readonly string[]>> = {
  integration: ['public_docs', 'sandbox', 'webhook_signature', 'official_sdks', 'public_pricing', 'pricing_route', 'status_page'],
  onboarding: ['signup', 'individuals_allowed', 'documents', 'days', 'security_deposit'],
  operations: [
    'merchant_balance', 'transaction_limits', 'recurring_payments', 'ecommerce_plugins', 'payout_requirements', 'prohibited_activities',
  ],
};

/** Facts whose value is a list of translatable texts. */
const FACT_LISTS: readonly (readonly [string, string])[] = [
  ['onboarding', 'documents'],
  ['operations', 'payout_requirements'],
  ['operations', 'prohibited_activities'],
];

/** Fields of the rows of a list that are translatable. */
const ROW_TEXTS: Readonly<Record<string, readonly string[]>> = {
  coverage: ['note'],
  fees: ['plan', 'note'],
  settlements: ['note'],
};

/**
 * Replaces, in place, every free text (whatever its form) of a provider sheet that the site shows as is (the texts `displayedTexts` returns).
 * `part` is a whole sheet or any part of it: a key it does not hold is skipped.
 */
export function replaceTexts(part: Record<string, unknown>, replace: TextReplacer): void {
  replaceField(part, 'summary', 'summary', replace);
  replaceField(asRecord(part['notice']), 'value', 'notice.value', replace);

  for (const [list, fields] of Object.entries(ROW_TEXTS)) {
    asList(part[list]).forEach((row, i) => {
      for (const field of fields) {
        replaceField(asRecord(row), field, `${list}.${i}.${field}`, replace);
      }
    });
  }

  for (const [group, facts] of Object.entries(FACT_NOTES)) {
    for (const fact of facts) {
      replaceField(asRecord(asRecord(part[group])[fact]), 'note', `${group}.${fact}.note`, replace);
    }
  }

  for (const [group, fact] of FACT_LISTS) {
    const values = asRecord(asRecord(part[group])[fact])['value'];

    asList(values).forEach((_, i) => replaceField(values as unknown[], i, `${group}.${fact}.value.${i}`, replace));
  }
}

function replaceField(holder: Record<string, unknown> | unknown[], key: string | number, path: string, replace: TextReplacer): void {
  const slot = holder as Record<string | number, unknown>;
  const value = slot[key];

  if (value !== undefined) {
    slot[key] = replace(value, path);
  }
}

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function asList(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}
