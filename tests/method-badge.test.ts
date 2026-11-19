import { describe, expect, it } from 'vitest';

import { methodBadgeHtml } from '../src/lib/method-badge';

describe('methodBadgeHtml', () => {
  it('fills the badge with a square logo and sets a logo with its name inset', () => {
    const square = methodBadgeHtml({ key: 'card.mastercard', kind: 'card', name: 'Mastercard', logo: { src: '/m.svg', wide: false } }, 24);
    const wide = methodBadgeHtml({ key: 'card.visa', kind: 'card', name: 'Visa', logo: { src: '/v.png', wide: true } }, 24);

    expect(square).toBe('<img src="/m.svg" alt="" width="24" height="24" decoding="async" />');
    expect(wide).toContain('class="is-wide"');
  });

  it('draws the kind pictogram for a kind without brand, the escaped initial for a brand without logo', () => {
    expect(methodBadgeHtml({ key: 'mobile_money', kind: 'mobile_money', name: 'Mobile money' }, 30)).toContain('<svg');
    expect(methodBadgeHtml({ key: 'card.x', kind: 'card', name: '<b>' }, 30)).toBe('&lt;');
  });
});
