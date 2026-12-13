import type { MethodKind } from '../lib/offer-types';
import type { Family } from '../lib/catalogue-types';
import type { Localised, SectionDeclaration } from './types';

/** Sections of a sheet visitors ask for together with a provider name. */
export const SECTIONS: readonly SectionDeclaration[] = [
  { id: 'fees', label: { en: 'Fees', fr: 'Frais' }, words: ['frais', 'tarif', 'prix', 'commission', 'coût', 'fee', 'price', 'pricing', 'rate'] },
  { id: 'coverage', label: { en: 'Coverage', fr: 'Couverture' }, words: ['couverture', 'pays couverts', 'coverage'] },
  { id: 'settlements', label: { en: 'Settlement', fr: 'Reversement' }, words: ['délai', 'délais'] },
  { id: 'integration', label: { en: 'Integration', fr: 'Intégration' }, words: ['intégration', 'intégrer', 'integration'] },
  { id: 'onboarding', label: { en: 'Opening an account', fr: 'Ouverture de compte' }, words: ['ouvrir un compte', 'ouverture de compte', 'inscription', 'documents', 'kyc', 'open an account', 'signup'] },
  { id: 'operations', label: { en: 'Operations', fr: 'Fonctionnement' }, words: ['fonctionnement', 'plafond', 'paiements récurrents', 'activités interdites', 'transaction limit', 'recurring payments', 'prohibited activities'] },
  { id: 'licences', label: { en: 'Licences', fr: 'Licences' }, words: ['licences'] },
];

/** Words for a payment method, beside its label. */
export const METHOD_WORDS: Readonly<Partial<Record<MethodKind, readonly string[]>>> = {
  card: ['carte', 'carte bancaire', 'cb', 'card', 'bank card', 'credit card', 'debit card'],
  mobile_money: ['mobile money', 'momo', 'argent mobile', 'paiement mobile', 'paiements mobiles', 'mobile payment', 'mobile payments'],
  wallet: ['portefeuille électronique', 'e-wallet'],
  bank_transfer: ['virement', 'virement bancaire', 'bank transfer'],
  ussd: ['ussd'],
  qr: ['qr', 'qr code'],
  virtual_account: ['compte virtuel', 'virtual account'],
  direct_debit: ['prélèvement', 'direct debit'],
  cash: ['espèces', 'cash'],
  apple_pay: ['apple pay'],
  google_pay: ['google pay'],
};

/** Words for a provider family, beside its labels. */
export const FAMILY_WORDS: Readonly<Partial<Record<Family, readonly string[]>>> = {
  aggregator: ['agrégateur', 'aggregator', 'psp', 'passerelle de paiement', 'payment gateway'],
  operator_api: ['opérateur', 'operator', 'telco'],
  wallet: ['portefeuille', 'wallet'],
  orchestrator: ['orchestrateur', 'orchestrator'],
  merchant_of_record: ['merchant of record', 'mor', 'vendeur officiel'],
  acquirer: ['banque acquéreuse', 'acquéreur', 'acquirer'],
  switch: ['switch', 'switch interbancaire'],
};

/** What a provider does for a merchant in a country. */
export const ABILITIES: ReadonlyArray<{ id: 'collect' | 'payout'; label: Localised; words: readonly string[] }> = [
  { id: 'collect', label: { en: 'Collect', fr: 'Encaisser' }, words: ['encaisser', 'encaissement', 'collecter', 'recevoir', 'accepter', 'collect', 'collection', 'pay-in', 'accept', 'receive'] },
  { id: 'payout', label: { en: 'Send', fr: 'Envoyer' }, words: ['envoyer', 'envoi', 'décaisser', 'décaissement', 'transférer', 'payout', 'send', 'disbursement'] },
];

/** Monetary unions, as visitors name them. */
export const ZONES: ReadonlyArray<{ id: 'uemoa' | 'cemac'; label: Localised; words: readonly string[] }> = [
  { id: 'uemoa', label: { en: 'WAEMU (UEMOA)', fr: 'UEMOA' }, words: ['uemoa', 'umoa', 'waemu', 'zone uemoa'] },
  { id: 'cemac', label: { en: 'CEMAC', fr: 'CEMAC' }, words: ['cemac', 'zone cemac'] },
];

/** Words for a currency, beside its code. */
export const CURRENCY_WORDS: Readonly<Record<string, readonly string[]>> = {
  XOF: ['franc cfa', 'fcfa', 'cfa'],
  XAF: ['franc cfa', 'fcfa', 'cfa'],
};

/** Words that turn the next one around. A sheet that says nothing is not a sheet that says no, so these are not searched. */
export const NEGATIONS: ReadonlySet<string> = new Set(['sans', 'pas', 'non', 'aucun', 'aucune', 'sauf', 'no', 'not', 'without', 'except']);

/** Words of a question that name nothing, in both languages. */
export const IGNORED_WORDS: ReadonlySet<string> = new Set(
  'a an and any are at avec au aux by can ce ces c cest comment d dans de des do does du en est et for from how i il in is it j je l la le les liste ma me mes mon my of on ou par pour propose proposent qu que quel quelle quelles quels qui quoi sa se service services solution solutions supporte sur the that to un une via which who with fournisseur fournisseurs prestataire prestataires provider providers offre offrent paiement payment payer pays country countries ligne online entre elle elles il ils ne n se on nous vous y mode moyen moyens afrique africa african africain com www faire veux voudrais cherche trouver want need find'.split(' '),
);
