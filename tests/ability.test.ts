import { describe, expect, it } from 'vitest';
import { overallAbility } from '../src/lib/ability';

describe('overallAbility', () => {
  it('says yes as soon as one coverage entry says yes', () => {
    expect(overallAbility([false, undefined, true])).toBe('yes');
  });

  it('says no only when every entry says no', () => {
    expect(overallAbility([false, false])).toBe('no');
  });

  it('stays unknown when an entry is silent or there is no coverage', () => {
    expect(overallAbility([false, undefined])).toBe('unknown');
    expect(overallAbility([])).toBe('unknown');
  });
});
