import type { MethodKind } from './offer-types';
import type { CoverageRow, MethodFamily, MethodGroup } from './site-types';

const FAMILY_ORDER: readonly MethodFamily[] = ['cards', 'mobile', 'other'];

/** Wallets stay with the other means: most are a bank's or a fintech's app, not mobile money. */
const FAMILIES: Record<MethodKind, MethodFamily> = {
  card: 'cards',
  apple_pay: 'cards',
  google_pay: 'cards',
  mobile_money: 'mobile',
  wallet: 'other',
  bank_transfer: 'other',
  ussd: 'other',
  qr: 'other',
  virtual_account: 'other',
  direct_debit: 'other',
  cash: 'other',
};

/** The methods of a country row by family, cards first, each family in data order. */
export function methodGroups(methods: CoverageRow['methods']): MethodGroup[] {
  const groups = FAMILY_ORDER.map((family) => ({ family, methods: methods.filter((method) => FAMILIES[method.kind] === family) }));

  return groups.filter((group) => group.methods.length > 0);
}
