import type { MethodKind } from './offer-types';
import type { CoverageRow, MethodFamily, MethodGroup } from './site-types';

const FAMILY_ORDER: readonly MethodFamily[] = ['cards', 'mobile', 'wallets', 'other'];

/** Mobile money belongs to a telecom operator; a wallet is an app of its own, such as Wave or Djamo. */
const FAMILIES: Record<MethodKind, MethodFamily> = {
  card: 'cards',
  apple_pay: 'cards',
  google_pay: 'cards',
  mobile_money: 'mobile',
  wallet: 'wallets',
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

/** Whether a method is an operator the source does not name, next to operators it names. */
export function isOtherOperator(method: CoverageRow['methods'][number], siblings: CoverageRow['methods']): boolean {
  return method.kind === 'mobile_money' && method.brand === undefined && siblings.some(({ brand }) => brand !== undefined);
}
