import type { Locale } from './locales';

/** French names of the regulators in `data/reference/regulators.json`, keyed by their English name. */
const REGULATORS_FR: Readonly<Record<string, string>> = {
  'Central Bank of West African States (BCEAO)': 'Banque centrale des États de l’Afrique de l’Ouest (BCEAO)',
  'Bank of Central African States (BEAC)': 'Banque des États de l’Afrique centrale (BEAC)',
  'Central Bank of Nigeria': 'Banque centrale du Nigeria',
  'Bank of Ghana': 'Banque du Ghana',
  'Central Bank of Kenya': 'Banque centrale du Kenya',
  'South African Reserve Bank': 'Banque de réserve sud-africaine',
  'Central Bank of Egypt': 'Banque centrale d’Égypte',
  'Bank Al-Maghrib': 'Bank Al-Maghrib',
  'Central Bank of Tunisia': 'Banque centrale de Tunisie',
  'National Bank of Rwanda': 'Banque nationale du Rwanda',
  'Bank of Uganda': 'Banque de l’Ouganda',
  'Bank of Tanzania': 'Banque de Tanzanie',
  'Central Bank of the Republic of Guinea': 'Banque centrale de la République de Guinée',
  'Central Bank of the Congo': 'Banque centrale du Congo',
  'Directorate General of the Treasury, Financial and Monetary Cooperation (Cameroon)': 'Direction générale du Trésor et de la Coopération financière et monétaire (Cameroun)',
  'Bank of Algeria': 'Banque d’Algérie',
  'Central Bank of The Gambia': 'Banque centrale de Gambie',
};

/** A regulator's name in the page language: the reference data holds the English one. */
export function regulatorName(locale: Locale, name: string): string {
  return locale === 'fr' ? (REGULATORS_FR[name] ?? name) : name;
}
