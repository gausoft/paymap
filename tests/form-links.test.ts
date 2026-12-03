import { describe, expect, it } from 'vitest';
import { experienceUrl } from '../src/lib/form-links';

describe('form links', () => {
  it('prefills the experience form with the provider name and the form title', () => {
    const url = new URL(experienceUrl('FedaPay'));

    expect(url.searchParams.get('template')).toBe('experience.yml');
    expect(url.searchParams.get('provider')).toBe('FedaPay');
    expect(url.searchParams.get('title')).toBe('Experience: FedaPay');
  });
});
