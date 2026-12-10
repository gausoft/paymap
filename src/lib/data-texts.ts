import type { Provider } from '../schema/provider';
import { replaceTexts } from './translatable-texts';

/** Free text of a provider that its sheet shows as is: summary, notice, coverage notes, fee plans and notes, settlement notes, fact notes, onboarding documents, payout requirements and refused activities. The fields are those `replaceTexts` walks. */
export function displayedTexts(provider: Provider): string[] {
  const texts: string[] = [];

  replaceTexts(structuredClone(provider) as unknown as Record<string, unknown>, (text) => {
    if (typeof text === 'string') {
      texts.push(text);
    }

    return text;
  });

  return [...new Set(texts)];
}
