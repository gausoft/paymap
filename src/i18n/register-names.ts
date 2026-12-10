import type { Locale } from './locales';

/** French titles of the register snapshots in `data/registers`, keyed by their English title. */
const REGISTERS_FR: Readonly<Record<string, string>> = {
  'UMOA list of e-money and payment institutions': 'Liste de l’UMOA des établissements de monnaie électronique et de paiement',
  'UMOA list of licensed payment institutions': 'Liste de l’UMOA des établissements de paiement agréés',
};

/** A register's title in the page language: the data holds the English one. */
export function registerName(locale: Locale, name: string): string {
  return locale === 'fr' ? (REGISTERS_FR[name] ?? name) : name;
}
