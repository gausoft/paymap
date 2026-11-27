import { describe, expect, it } from 'vitest';

import { methodGroups } from '../src/lib/method-groups';

describe('methodGroups', () => {
  it('puts cards first, then mobile money, then the rest, each in data order', () => {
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
      ['other', ['ussd', 'wallet']],
    ]);
  });

  it('leaves out a family without methods', () => {
    expect(methodGroups([{ kind: 'bank_transfer' }]).map((group) => group.family)).toEqual(['other']);
    expect(methodGroups([])).toEqual([]);
  });
});
