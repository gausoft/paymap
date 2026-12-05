import type { CountryPageStrings } from './country-page-types';

/** Countries taking "au"; Madagascar takes "à", the others "en". */
const AU = new Set(['SN', 'BJ', 'TG', 'NE', 'ML', 'BF', 'CM', 'KE', 'GH', 'NG', 'CG', 'CD', 'RW', 'GA', 'MW', 'MZ', 'LR', 'SS', 'BW', 'LS', 'TD']);

const PHRASES: Readonly<Record<string, string>> = {
  card: 'la carte bancaire', mobile_money: 'le mobile money', wallet: 'un portefeuille mobile', bank_transfer: 'le virement bancaire',
};

const INLINE: Readonly<Record<string, string>> = { card: 'carte bancaire', mobile_money: 'mobile money', wallet: 'portefeuille mobile', bank_transfer: 'virement bancaire' };

const count = (value: number): string => (value === 1 ? '1 service' : `${value} services`);

export const COUNTRY_PAGE_FR: CountryPageStrings = {
  allCountries: 'Tous les pays',
  inCountry: (code, name) => `${AU.has(code) ? 'au' : code === 'MG' ? 'à' : 'en'} ${name}`,
  heading: (inCountry) => `Encaisser en ligne ${inCountry}`,
  title: (inCountry) => `Encaisser en ligne ${inCountry} : les services de paiement · Paymap`,
  description: (services, inCountry, topics) => `Comparez ${services} pour encaisser ${inCountry} : ${topics}.`,
  feesTopic: 'frais publiés',
  individualsTopic: 'ouverture aux particuliers',
  intro: (value, methods) => `${value === 1 ? '1 service permet' : `${value} services permettent`} d’y encaisser, avec ${methods}.`,
  count,
  filter: (value) => (value === 1 ? 'Voir dans la liste' : `Filtrer les ${value} services`),
  pickHeading: 'Avec quel moyen ?',
  pickLabel: 'Moyen de paiement',
  card: 'Carte',
  inline: (key, name) => INLINE[key] ?? name,
  fees: (amount) => `Frais sur ${amount}`,
  individuals: 'Particuliers',
  individualsShort: 'Partic.',
  yes: 'Oui',
  no: 'Non',
  noRate: 'Pas de tarif en ligne comparable',
  unknown: 'Information non vérifiée',
  vat: { included: 'TTC', excluded: 'HT', unknown: 'TVA ?' },
  help: {
    title: 'Comment lire ces frais',
    text: 'Tarif en ligne le plus bas de chaque service, hors retrait. HT : taxes en plus. TTC : taxes comprises. TVA ? : la source ne le dit pas. ≈ : tarif donné comme approximatif. * : le service ne précise pas le réseau. ? : pas de tarif en ligne comparable, ou information non vérifiée.',
    read: (date) => `Tarifs lus le ${date}.`,
    readBetween: (from, to) => `Tarifs lus du ${from} au ${to}.`,
  },
  questions: {
    heading: 'Questions fréquentes',
    methodPhrase: (kind, name) => PHRASES[kind] ?? name,
    howTo: (method, inCountry) => `Comment accepter ${method} en ligne ${inCountry} ?`,
    howToAnswer: (services, names) => `${services} : ${names}.`,
    individuals: 'Peut-on encaisser sans entreprise ?',
    individualsAnswer: (names) => `Oui, avec ${names}. Des conditions ou des plafonds peuvent s’appliquer.`,
    licensed: (inCountry) => `Qui a un agrément ${inCountry} ?`,
    licensedAnswer: (names) => `Un agrément délivré dans le pays est vérifié pour ${names}.`,
  },
  download: 'Télécharger les données',
  contribute: 'Signaler ou ajouter',
  currency: (code) => (code === 'XOF' || code === 'XAF' ? 'F' : code),
  numbers: 'fr-FR',
};
