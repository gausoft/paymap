/**
 * French versions of the English free text in provider data (summaries, notes, plan names, documents), keyed by the English text.
 * Every text a verified provider shows needs an entry here: the tests fail otherwise.
 */
export const DATA_FR: Readonly<Record<string, string>> = {
  "Payment aggregator operated by Open SI, registered in Benin. Accepts mobile money and cards in XOF; its pricing page lists Benin, Togo, Cote d'Ivoire, Senegal, Niger and Burkina Faso, with rates that depend on the plan.":
    'Agrégateur de paiement exploité par Open SI, société immatriculée au Bénin. Accepte le mobile money et les cartes en XOF ; sa page de tarifs liste le Bénin, le Togo, la Côte d’Ivoire, le Sénégal, le Niger et le Burkina Faso, avec des taux qui dépendent de la formule.',
  'Mobile money service. Wave Digital Finance is listed as an e-money institution in Senegal. Wave Business accepts merchant payments; its developer docs describe API access with a Wave Business account, a checkout API and webhooks.':
    'Service de mobile money. Wave Digital Finance figure comme établissement de monnaie électronique au Sénégal. Wave Business accepte les paiements marchands ; sa documentation développeur décrit un accès API avec un compte Wave Business, une API de paiement et des webhooks.',

  'Appli mobile': 'Appli mobile',
  Integration: 'Intégration',
  TPE: 'TPE',
  'Wave Business app': 'Appli Wave Business',
  'Bulk payments': 'Paiements en masse',
  'The payout docs require the business wallet and the recipient to be in the same country, and do not list the countries.':
    'La documentation des envois exige que le compte marchand et le bénéficiaire soient dans le même pays, sans lister les pays.',

  'Plan with a monthly subscription of 1,000 FCFA a month, first month free.': 'Formule avec un abonnement de 1 000 FCFA par mois, premier mois offert.',
  'UEMOA cards. Plan with a monthly subscription of 1,000 FCFA a month, first month free.': 'Cartes UEMOA. Formule avec un abonnement de 1 000 FCFA par mois, premier mois offert.',
  'Cards issued outside UEMOA. Plan with a monthly subscription of 1,000 FCFA a month, first month free.': 'Cartes émises hors UEMOA. Formule avec un abonnement de 1 000 FCFA par mois, premier mois offert.',
  'Plan with a monthly subscription of 1,000 FCFA a month.': 'Formule avec un abonnement de 1 000 FCFA par mois.',
  'UEMOA cards. Plan with a monthly subscription of 1,000 FCFA a month.': 'Cartes UEMOA. Formule avec un abonnement de 1 000 FCFA par mois.',
  'Cards issued outside UEMOA. Plan with a monthly subscription of 1,000 FCFA a month.': 'Cartes émises hors UEMOA. Formule avec un abonnement de 1 000 FCFA par mois.',

  'Plan with a monthly subscription of 4,900 FCFA excl. VAT a month, first month free.': 'Formule avec un abonnement de 4 900 FCFA HT par mois, premier mois offert.',
  'UEMOA cards. Plan with a monthly subscription of 4,900 FCFA excl. VAT a month, first month free.': 'Cartes UEMOA. Formule avec un abonnement de 4 900 FCFA HT par mois, premier mois offert.',
  'Cards issued outside UEMOA. Plan with a monthly subscription of 4,900 FCFA excl. VAT a month, first month free.': 'Cartes émises hors UEMOA. Formule avec un abonnement de 4 900 FCFA HT par mois, premier mois offert.',
  'Plan with a monthly subscription of 4,900 FCFA excl. VAT a month.': 'Formule avec un abonnement de 4 900 FCFA HT par mois.',
  'UEMOA cards. Plan with a monthly subscription of 4,900 FCFA excl. VAT a month.': 'Cartes UEMOA. Formule avec un abonnement de 4 900 FCFA HT par mois.',
  'Cards issued outside UEMOA. Plan with a monthly subscription of 4,900 FCFA excl. VAT a month.': 'Cartes émises hors UEMOA. Formule avec un abonnement de 4 900 FCFA HT par mois.',

  'Plan with a monthly subscription of 9,900 FCFA excl. VAT a month, first month free.': 'Formule avec un abonnement de 9 900 FCFA HT par mois, premier mois offert.',
  'UEMOA cards. Plan with a monthly subscription of 9,900 FCFA excl. VAT a month, first month free.': 'Cartes UEMOA. Formule avec un abonnement de 9 900 FCFA HT par mois, premier mois offert.',
  'Cards issued outside UEMOA. Plan with a monthly subscription of 9,900 FCFA excl. VAT a month, first month free.': 'Cartes émises hors UEMOA. Formule avec un abonnement de 9 900 FCFA HT par mois, premier mois offert.',
  'Plan with a monthly subscription of 9,900 FCFA excl. VAT a month.': 'Formule avec un abonnement de 9 900 FCFA HT par mois.',
  'UEMOA cards. Plan with a monthly subscription of 9,900 FCFA excl. VAT a month.': 'Cartes UEMOA. Formule avec un abonnement de 9 900 FCFA HT par mois.',
  'Cards issued outside UEMOA. Plan with a monthly subscription of 9,900 FCFA excl. VAT a month.': 'Cartes émises hors UEMOA. Formule avec un abonnement de 9 900 FCFA HT par mois.',

  'The first 20,000 CFA of payments received each day are free. The Wave Business page does not name the country this rate applies to.':
    'Les 20 000 premiers CFA de paiements reçus chaque jour sont gratuits. La page Wave Business ne précise pas dans quel pays ce taux s’applique.',
  'Free for the recipient. The Wave Business page does not name the country this rate applies to.':
    'Gratuit pour le bénéficiaire. La page Wave Business ne précise pas dans quel pays ce taux s’applique.',

  'Default payer per the docs fee page; the merchant can ask to bear the fees.': 'Payeur par défaut selon la page des frais de la documentation ; le marchand peut demander à prendre les frais à sa charge.',
  "Settlement to the merchant's mobile money account.": 'Versement sur le compte mobile money du marchand.',
  "Settlement to the merchant's bank account. The docs fee page states the same amount.": 'Versement sur le compte bancaire du marchand. La page des frais de la documentation indique le même montant.',

  'Creating an account gives immediate access to test mode.': 'La création d’un compte donne accès immédiatement au mode test.',
  'The docs also list server-side admin SDKs for PHP, Python and Node.js at https://docs.kkiapay.me/v1/plugin-et-sdk/admin-sdks-server-side.':
    'La documentation liste aussi des SDK d’administration côté serveur pour PHP, Python et Node.js : https://docs.kkiapay.me/v1/plugin-et-sdk/admin-sdks-server-side.',
  'The docs offer a shared secret as a simpler option and an HMAC-SHA256 signing secret as the recommended one.':
    'La documentation propose un secret partagé, plus simple, et un secret de signature HMAC-SHA256, recommandé.',

  'The docs describe an individual consultant account in Benin with an IFU tax number. The FAQ says a registered business is required.':
    'La documentation décrit un compte de consultant individuel au Bénin, avec un numéro fiscal IFU. La FAQ indique qu’une entreprise immatriculée est requise.',
  'Companies registered in Benin. Scanned documents only.': 'Entreprises immatriculées au Bénin. Documents scannés uniquement.',
  'RCCM number and a copy': 'Numéro RCCM et une copie',
  'IFU tax number and a copy': 'Numéro fiscal IFU et une copie',
  'Identity document of the manager': 'Pièce d’identité du dirigeant',
};
