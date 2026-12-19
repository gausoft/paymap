import { ownLicences } from '../lib/own-licences';
import type { Provider } from '../schema/provider';
import type { FeatureDeclaration } from './types';

/**
 * Everything a sheet states that can be searched for. To make something searchable, add an
 * entry here: an id, a label, the words people type, the section and a test on the record.
 */
export const FEATURES: readonly FeatureDeclaration[] = [
  {
    id: 'sandbox',
    label: { en: 'Sandbox (test mode)', fr: 'Sandbox (mode test)' },
    words: ['sandbox', 'mode test', 'test mode', 'bac à sable', 'environnement de test', 'test environment'],
    section: 'integration',
    test: ({ integration }) => integration.sandbox !== undefined && integration.sandbox.value !== 'none',
    detail: ({ integration }) =>
      integration.sandbox?.value === 'self_serve' ? { en: 'Sandbox without approval', fr: 'Sandbox sans validation' } : { en: 'Sandbox after account approval', fr: 'Sandbox après validation du compte' },
  },
  {
    id: 'sandbox-self-serve',
    label: { en: 'Sandbox without approval', fr: 'Sandbox sans validation' },
    words: ['sandbox gratuit', 'sandbox libre', 'sandbox immédiat', 'sandbox sans kyc', 'sandbox without kyc', 'self serve sandbox'],
    section: 'integration',
    test: ({ integration }) => integration.sandbox?.value === 'self_serve',
  },
  {
    id: 'public-docs',
    label: { en: 'Public documentation', fr: 'Documentation publique' },
    words: ['documentation', 'documentation publique', 'public documentation', 'doc', 'api publique', 'public api', 'api'],
    section: 'integration',
    test: ({ integration }) => integration.public_docs?.value === true,
  },
  {
    id: 'webhook',
    label: { en: 'Verifiable notifications (webhooks)', fr: 'Notifications vérifiables (webhooks)' },
    words: ['webhook', 'callback', 'ipn', 'notification de paiement', 'payment notification', 'webhook signé', 'signed webhook', 'signature webhook'],
    section: 'integration',
    test: ({ integration }) => integration.webhook_signature !== undefined && integration.webhook_signature.value !== 'none',
  },
  {
    id: 'webhook-hmac',
    label: { en: 'Notifications signed with HMAC', fr: 'Notifications signées HMAC' },
    words: ['hmac', 'webhook hmac', 'signature hmac'],
    section: 'integration',
    test: ({ integration }) => integration.webhook_signature?.value === 'hmac',
  },
  {
    id: 'sdk',
    label: { en: 'Official SDKs', fr: 'SDK officiels' },
    words: ['sdk', 'sdk officiel', 'official sdk', 'bibliothèque', 'library', 'plugin'],
    section: 'integration',
    test: ({ integration }) => (integration.official_sdks?.value.length ?? 0) > 0,
  },
  {
    id: 'public-pricing',
    label: { en: 'Published fees', fr: 'Tarifs publiés' },
    words: ['tarifs publics', 'tarifs publiés', 'prix publics', 'frais publics', 'tarifs affichés', 'public pricing', 'published fees'],
    section: 'fees',
    test: ({ integration }) => integration.public_pricing?.value === true,
  },
  {
    id: 'status-page',
    label: { en: 'Status page', fr: 'Page d’état' },
    words: ['page d’état', 'page de statut', 'status page', 'uptime', 'statut'],
    section: 'integration',
    test: ({ integration }) => typeof integration.status_page?.value === 'string',
  },
  {
    id: 'individuals',
    label: { en: 'Open to individuals, no company', fr: 'Ouvert aux particuliers, sans société' },
    words: [
      'particulier', 'personne physique', 'sans société', 'sans entreprise', 'sans rccm', 'pas d’entreprise', 'pas de société', 'pas de rccm', 'pas enregistré', 'sans être une société', 'sans être une entreprise', 'pas une société', 'pas encore d’entreprise', 'pas encore de société', 'sans registre de commerce', 'pas de registre de commerce', 'sans papiers d’entreprise', 'non enregistré', 'à titre personnel', 'à mon compte', 'activité informelle', 'informelle', 'informel', 'étudiant', 'auto-entrepreneur', 'micro-entrepreneur', 'indépendant', 'freelance',
      'individual', 'sole trader', 'sole proprietor', 'self-employed', 'freelancer', 'student', 'without company', 'without a company', 'no company', 'no registered company', 'not registered', 'don’t have a company', 'without being a company', 'not a company', 'unregistered', 'no business registration',
    ],
    section: 'onboarding',
    test: ({ onboarding }) => onboarding.individuals_allowed?.value === true,
  },
  {
    id: 'online-signup',
    label: { en: 'Account opened online', fr: 'Ouverture de compte en ligne' },
    words: ['inscription en ligne', 'compte en ligne', 'ouverture en ligne', 'online signup', 'sign up online'],
    section: 'onboarding',
    test: ({ onboarding }) => onboarding.signup?.value === 'online',
  },
  {
    id: 'no-deposit',
    label: { en: 'No security deposit', fr: 'Sans dépôt de garantie' },
    words: ['sans dépôt', 'sans caution', 'sans dépôt de garantie', 'no deposit', 'without deposit'],
    section: 'onboarding',
    test: ({ onboarding }) => onboarding.security_deposit?.value === false,
  },
  { id: 'bulk-payout', label: { en: 'Bulk payout', fr: 'Envoi en masse' }, words: ['envoi en masse', 'paiement en masse', 'paiement de masse', 'bulk payout', 'mass payout', 'salaires', 'payroll'], section: 'coverage', test: can('bulk_payout') },
  { id: 'refund', label: { en: 'Refund', fr: 'Remboursement' }, words: ['remboursement', 'rembourser', 'refund'], section: 'coverage', test: can('refund') },
  { id: 'payout-reversal', label: { en: 'Payout reversal', fr: 'Annulation d’envoi' }, words: ['annulation d’envoi', 'annuler un envoi', 'payout reversal', 'reversal'], section: 'coverage', test: can('payout_reversal') },
  {
    id: 'settlement-automatic',
    label: { en: 'Automatic settlement', fr: 'Reversement automatique' },
    words: ['reversement automatique', 'automatic settlement', 'versement automatique'],
    section: 'settlements',
    test: ({ settlements }) => settlements.some((entry) => entry.trigger === 'automatic'),
  },
  {
    id: 'settlement-bank',
    label: { en: 'Settlement to a bank account', fr: 'Reversement sur compte bancaire' },
    words: ['reversement bancaire', 'reversement banque', 'compte bancaire', 'bank settlement', 'settlement to bank'],
    section: 'settlements',
    test: ({ settlements }) => settlements.some((entry) => entry.destination === 'bank_account'),
  },
  {
    id: 'settlement-mobile',
    label: { en: 'Settlement to mobile money', fr: 'Reversement sur mobile money' },
    words: ['reversement mobile money', 'reversement mobile', 'mobile money settlement'],
    section: 'settlements',
    test: ({ settlements }) => settlements.some((entry) => entry.destination === 'mobile_money'),
  },
  {
    id: 'settlement-known',
    label: { en: 'Settlement time published', fr: 'Délai de reversement publié' },
    words: ['reversement', 'délai de reversement', 'settlement', 'settlement time'],
    section: 'settlements',
    test: ({ settlements }) => settlements.length > 0,
  },
  {
    id: 'licence-known',
    label: { en: 'Licence found in a register', fr: 'Agrément trouvé au registre' },
    words: ['agrément', 'agréé', 'licence', 'license', 'licensed', 'régulé', 'regulated'],
    section: 'licences',
    test: (provider) => ownLicences(provider).length > 0,
  },
  { id: 'payment-institution', label: { en: 'Payment institution', fr: 'Établissement de paiement' }, words: ['établissement de paiement', 'payment institution'], section: 'licences', test: licensedAs('payment_institution') },
  { id: 'e-money-institution', label: { en: 'E-money institution', fr: 'Établissement de monnaie électronique' }, words: ['établissement de monnaie électronique', 'monnaie électronique', 'eme', 'e-money institution', 'emi'], section: 'licences', test: licensedAs('e_money_institution') },
];

function can(kind: Provider['capabilities'][number]['kind']): (provider: Provider) => boolean {
  return ({ capabilities }) => capabilities.some((capability) => capability.kind === kind);
}

function licensedAs(type: Provider['licences'][number]['type']): (provider: Provider) => boolean {
  return (provider) => ownLicences(provider).some((licence) => licence.type === type);
}
