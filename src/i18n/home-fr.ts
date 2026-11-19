import type { HomeStrings } from './home-types';

export const HOME_FR: HomeStrings = {
  title: 'Paymap : tous les moyens d’encaisser en ligne en Afrique',
  description: 'Comparez les services de paiement en Afrique : frais, pays et conditions d’ouverture de compte. Chaque valeur renvoie à sa source.',
  hero: {
    lead: 'Tous les moyens d’encaisser en ligne en Afrique,',
    accent: 'au même endroit.',
    sub: 'Comparez les frais, les pays couverts et les conditions d’ouverture de compte.',
    picker: {
      collect: 'Je veux encaisser',
      in: 'en',
      changeMethod: 'Changer le moyen de paiement',
      changeCountry: 'Changer de pays',
      payment: 'Pour un paiement de',
      iAm: 'je suis',
      profiles: { individual: 'indépendant', company: 'une entreprise' },
      edit: 'modifier',
      amount: 'Montant',
      profile: 'Je suis',
      done: 'Valider',
      see: { one: 'Voir le service', other: 'Voir les {n} services' },
      partial: { one: 'Voir le service qui en accepte {k} sur {t}', other: 'Voir les {n} services qui en acceptent {k} sur {t}' },
      none: 'Aucun service pour ce choix',
      upTo: 'Jusqu’à {n} moyens',
      licensed: 'Agréé {regulator}',
      index: 'Indice de transparence',
      outOf: 'sur 6',
      short: 'Transparence',
      points: { docs: 'Documentation', sandbox: 'Mode test', webhooks: 'Notifications', sdks: 'Kits dév.', pricing: 'Tarifs', status: 'Page d’état' },
      levels: { yes: 'oui', partial: 'en partie', no: 'non publié' },
      feesOn: 'Frais sur {amount}',
      noFees: 'Aucun tarif publié pour ce choix',
      kinds: {
        card: 'Carte bancaire', mobile_money: 'Mobile money', wallet: 'Portefeuille', bank_transfer: 'Virement',
        ussd: 'USSD', qr: 'QR code', virtual_account: 'Compte virtuel', direct_debit: 'Prélèvement',
        cash: 'Espèces', apple_pay: 'Apple Pay', google_pay: 'Google Pay',
      },
      numbers: 'fr-FR',
    },
  },
  doors: {
    integrate: {
      eyebrow: 'Pour intégrer',
      title: 'J’intègre une API',
      text: 'Prestataires de paiement, agrégateurs, API des opérateurs. Documentation, mode test, notifications : tout est comparé.',
      link: 'Voir les services',
    },
    noCode: {
      eyebrow: 'Pour vendre',
      title: 'Je vends sans coder',
      text: 'Plateformes qui encaissent pour vous : liens de paiement, boutiques, produits digitaux.',
      link: 'Voir les plateformes',
    },
  },
  providers: {
    title: 'Services de paiement',
    all: 'Voir tous',
  },
  countries: {
    title: 'Par pays',
    count: (providers) => (providers === 1 ? '1 service' : `${providers} services`),
  },
  method: {
    title: 'Chaque valeur a sa source',
    steps: [
      { title: 'Quelqu’un propose', text: 'Un service, un tarif ou une correction, avec sa source.' },
      { title: 'Un contrôle passe', text: 'Format, source et date, à chaque proposition.' },
      { title: 'Un mainteneur vérifie', text: 'Lu à la source, puis publié avec sa date.' },
    ],
    more: 'Notre méthode',
  },
  contribute: {
    title: 'Vous connaissez un service ?',
    text: 'Proposez-le, ou racontez comment ça s’est passé pour vous.',
    suggest: 'Proposer un service',
    review: 'Donner un avis',
  },
};
