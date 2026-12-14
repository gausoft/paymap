import type { Locale } from '../i18n/locales';

/** Everyday words of one language that the other does not use. Names of places are left out. */
const WORDS: Readonly<Record<Locale, ReadonlySet<string>>> = {
  fr: new Set(
    'bonjour bonsoir salut coucou merci je j tu il ils elle elles nous vous est sont suis le la les un une des du au aux et mais pour par avec sans dans sur que qu qui quoi quel quelle quels combien comment mes mon ma ses son sa ce cette pas ne veux peux peut vends vendre paie paient payer encaisser recevoir frais entreprise'.split(' '),
  ),
  en: new Set(
    'hello hi thanks thank the is are am do does can could i you my your we they it and but for with without of what which who how much many when does did want need sell selling pay paying get receive fees company'.split(' '),
  ),
};

/** The language a message is written in, or `null` when its words do not tell. */
export function writtenIn(message: string): Locale | null {
  const words = message.toLowerCase().split(/[^\p{L}]+/u);
  const count = (locale: Locale): number => words.filter((word) => WORDS[locale].has(word)).length;
  const french = count('fr');
  const english = count('en');

  if (french === english) return null;

  return french > english ? 'fr' : 'en';
}
