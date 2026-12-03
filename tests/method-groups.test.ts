import { describe, expect, it } from 'vitest';

import { isOtherOperator, methodGroups } from '../src/lib/method-groups';

describe('methodGroups', () => {
  it('puts cards first, then mobile money, wallets and the rest, each in data order', () => {
    const groups = methodGroups([
      { kind: 'ussd' },
      { kind: 'mobile_money', brand: 'mtn-momo' },
      { kind: 'card', brand: 'visa' },
      { kind: 'apple_pay' },
      { kind: 'wallet' },
    ]);

    expect(groups.map((group) => [group.family, group.methods.map((method) => method.brand ?? method.kind)])).toEqual([
      ['cards', ['visa', 'apple_pay']],
      ['mobile', ['mtn-momo']],
      ['wallets', ['wallet']],
      ['other', ['ussd']],
    ]);
  });

  it('tells an unnamed operator apart from the named ones only', () => {
    const named = { kind: 'mobile_money', brand: 'mtn-momo' } as const;
    const unnamed = { kind: 'mobile_money' } as const;

    expect(isOtherOperator(unnamed, [named, unnamed])).toBe(true);
    expect(isOtherOperator(named, [named, unnamed])).toBe(false);
    expect(isOtherOperator(unnamed, [unnamed])).toBe(false);
  });

  it('leaves out a family without methods', () => {
    expect(methodGroups([{ kind: 'bank_transfer' }]).map((group) => group.family)).toEqual(['other']);
    expect(methodGroups([])).toEqual([]);
  });
});
