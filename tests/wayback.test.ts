import { describe, expect, it } from 'vitest';

import { acceptCopyUrl, closestCopy, copyDate } from '../src/lib/wayback-url';

const copy = 'https://web.archive.org/web/20261104230500/https://www.fedapay.com/pricing';

describe('acceptCopyUrl', () => {
  it('upgrades an http copy address to https', () => {
    expect(acceptCopyUrl(copy.replace('https://web', 'http://web'))).toBe(copy);
  });

  it('refuses anything that is not an archive.org copy', () => {
    expect(acceptCopyUrl('https://evil.example/web/20261104230500/https://x.com')).toBeUndefined();
    expect(acceptCopyUrl('https://web.archive.org/save/https://x.com')).toBeUndefined();
    expect(acceptCopyUrl('')).toBeUndefined();
  });
});

describe('copyDate', () => {
  it('reads the day out of the copy address', () => {
    expect(copyDate(copy)).toBe('2026-11-04');
  });
});

describe('closestCopy', () => {
  it('takes the closest available copy', () => {
    expect(closestCopy({ archived_snapshots: { closest: { available: true, url: copy } } })).toBe(copy);
  });

  it('returns nothing when there is no copy or the answer is odd', () => {
    expect(closestCopy({ archived_snapshots: {} })).toBeUndefined();
    expect(closestCopy({ archived_snapshots: { closest: { available: false, url: copy } } })).toBeUndefined();
    expect(closestCopy(null)).toBeUndefined();
  });
});
