import { describe, expect, it } from 'vitest';
import { correctionUrl, experienceUrl } from '../src/lib/form-links';

describe('form links', () => {
  it('prefills the correction form with the provider name and the form title', () => {
    const url = new URL(correctionUrl('Jèko Pay'));

    expect(url.searchParams.get('template')).toBe('correction.yml');
    expect(url.searchParams.get('provider')).toBe('Jèko Pay');
    expect(url.searchParams.get('title')).toBe('Correction: Jèko Pay');
  });

  it('prefills the experience form the same way', () => {
    const url = new URL(experienceUrl('FedaPay'));

    expect(url.searchParams.get('template')).toBe('experience.yml');
    expect(url.searchParams.get('provider')).toBe('FedaPay');
    expect(url.searchParams.get('title')).toBe('Experience: FedaPay');
  });
});
