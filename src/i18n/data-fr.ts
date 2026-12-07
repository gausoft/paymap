/**
 * French versions of the English free text in provider data (summaries, notes, plan names, documents), keyed by the English text.
 * Every text a verified provider shows needs an entry here: the tests fail otherwise.
 */
export const DATA_FR: Readonly<Record<string, string>> = {
  "Payment aggregator operated by Open SI, registered in Benin. Accepts mobile money and cards in XOF; its pricing page lists Benin, Togo, Cote d'Ivoire, Senegal, Niger and Burkina Faso, with rates that depend on the plan.":
    'Agrégateur de paiement exploité par Open SI, société immatriculée au Bénin. Accepte le mobile money et les cartes en XOF ; sa page de tarifs liste le Bénin, le Togo, la Côte d’Ivoire, le Sénégal, le Niger et le Burkina Faso, avec des taux qui dépendent de la formule.',
  'Payment wallet. Wave Digital Finance is listed as an e-money institution in Senegal. Wave Business accepts merchant payments; its developer docs describe API access with a Wave Business account, a checkout API and webhooks.':
    'Portefeuille de paiement. Wave Digital Finance figure comme établissement de monnaie électronique au Sénégal. Wave Business accepte les paiements marchands ; sa documentation développeur décrit un accès API avec un compte Wave Business, une API de paiement et des webhooks.',

  'Appli mobile': 'Appli mobile',
  Integration: 'Intégration',
  TPE: 'TPE',
  'Wave Business app': 'Appli Wave Business',
  'Bulk payments': 'Paiements en masse',
  'The payout docs require the business wallet and the recipient to be in the same country, and do not list the countries.':
    'La documentation des envois exige que le compte marchand et le bénéficiaire soient dans le même pays, sans lister les pays.',

  'Plan with a monthly subscription of 1,000 FCFA a month, first month free.': 'Formule avec un abonnement de 1 000 FCFA par mois, premier mois offert.',
  'Plan with a monthly subscription of 1,000 FCFA a month.': 'Formule avec un abonnement de 1 000 FCFA par mois.',

  'Plan with a monthly subscription of 4,900 FCFA excl. VAT a month, first month free.': 'Formule avec un abonnement de 4 900 FCFA HT par mois, premier mois offert.',
  'Plan with a monthly subscription of 4,900 FCFA excl. VAT a month.': 'Formule avec un abonnement de 4 900 FCFA HT par mois.',

  'Plan with a monthly subscription of 9,900 FCFA excl. VAT a month, first month free.': 'Formule avec un abonnement de 9 900 FCFA HT par mois, premier mois offert.',
  'Plan with a monthly subscription of 9,900 FCFA excl. VAT a month.': 'Formule avec un abonnement de 9 900 FCFA HT par mois.',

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
  'The docs describe no test environment and show production API keys only.':
    'La documentation ne décrit aucun environnement de test et ne montre que des clés API de production.',
  'The docs give code samples in cURL, PHP, JavaScript and Java, not SDKs.':
    'La documentation donne des exemples de code en cURL, PHP, JavaScript et Java, pas de SDK.',
  'Not linked from the business page or the API docs.': 'Non liée depuis la page Business ni depuis la documentation API.',
  'The business page offers a contact-sales link and no online sign-up. The API docs add that API access is enabled through API support. No conditions or documents are stated.':
    'La page Business propose de contacter l’équipe commerciale, sans inscription en ligne. La documentation API ajoute que l’accès API s’active auprès du support API. Aucune condition ni aucun document n’est indiqué.',

  'The docs describe an individual consultant account in Benin with an IFU tax number. The FAQ says a registered business is required.':
    'La documentation décrit un compte de consultant individuel au Bénin, avec un numéro fiscal IFU. La FAQ indique qu’une entreprise immatriculée est requise.',
  'Companies registered in Benin. Scanned documents only.': 'Entreprises immatriculées au Bénin. Documents scannés uniquement.',
  'RCCM number and a copy': 'Numéro RCCM et une copie',
  'IFU tax number and a copy': 'Numéro fiscal IFU et une copie',
  'Identity document of the manager': 'Pièce d’identité du dirigeant',

  "Payment gateway with public pricing for 12 African countries, including Nigeria, Ghana, Kenya, South Africa, Cameroon, Cote d'Ivoire and Senegal. Accepts cards, bank transfers and mobile money, and sends transfers to bank and mobile money accounts.":
    "Passerelle de paiement aux tarifs publics dans 12 pays africains, dont le Nigeria, le Ghana, le Kenya, l’Afrique du Sud, le Cameroun, la Côte d’Ivoire et le Sénégal. Accepte les cartes, les virements bancaires et le mobile money, et envoie des fonds vers des comptes bancaires et mobile money.",
  "Local transactions, all payment methods: 1.4% transaction fee plus 0.6% platform fee. Transaction fees are subject to 7.5% VAT.":
    "Transactions locales, tous moyens de paiement : 1,4 % de frais de transaction plus 0,6 % de frais de plateforme. Les frais de transaction sont soumis à une TVA de 7,5 %.",
  "Transaction fees are subject to 7.5% VAT.":
    "Les frais de transaction sont soumis à une TVA de 7,5 %.",
  "Band NGN 5,000 and below. Transaction fees are subject to 7.5% VAT.":
    "Tranche jusqu’à 5 000 NGN. Les frais de transaction sont soumis à une TVA de 7,5 %.",
  "Band NGN 5,001 to NGN 50,000. Transaction fees are subject to 7.5% VAT.":
    "Tranche de 5 001 à 50 000 NGN. Les frais de transaction sont soumis à une TVA de 7,5 %.",
  "Band above NGN 50,000. Transaction fees are subject to 7.5% VAT.":
    "Tranche au-delà de 50 000 NGN. Les frais de transaction sont soumis à une TVA de 7,5 %.",
  "Wallets and mobile money.":
    "Portefeuilles et mobile money.",
  "ACH/EFT.":
    "ACH/EFT (virement bancaire).",
  "Voucher, listed under wallets and mobile money.":
    "Bon d’achat, classé avec les portefeuilles et le mobile money.",
  "Transfers below TZS 40,000.":
    "Envois de moins de 40 000 TZS.",
  "Transfers from TZS 40,000 and above.":
    "Envois à partir de 40 000 TZS.",
  "Transfers below UGX 125,000.":
    "Envois de moins de 125 000 UGX.",
  "Transfers from UGX 125,000 and above.":
    "Envois à partir de 125 000 UGX.",
  "Zamtel Money.":
    "Zamtel Money.",
  "Test and live modes are switched from the dashboard settings.":
    "Le passage entre mode test et mode réel se fait dans les réglages du tableau de bord.",
  "Linked as API Status from the pricing page.":
    "Liée sous le nom « API Status » depuis la page des tarifs.",
  "Payment gateway for businesses in Nigeria, Ghana, Kenya, South Africa, Cote d'Ivoire and Egypt. Accepts cards, bank transfers, USSD, mobile money and M-PESA depending on the country, with transfers to bank and mobile money accounts.":
    "Passerelle de paiement pour les entreprises au Nigeria, au Ghana, au Kenya, en Afrique du Sud, en Côte d’Ivoire et en Égypte. Accepte selon le pays les cartes, les virements bancaires, l’USSD, le mobile money et M-PESA, avec des envois vers des comptes bancaires et mobile money.",
  "Meeza cards.":
    "Cartes Meeza.",
  "Mastercard, Visa and American Express cards.":
    "Cartes Mastercard, Visa et American Express.",
  "USD transactions, via Mastercard, Visa and American Express cards.":
    "Transactions en USD, par cartes Mastercard, Visa et American Express.",
  "USD transactions.":
    "Transactions en USD.",
  "All local channels. Capped at NGN 2,000; the NGN 100 fee is waived for transactions under NGN 2,500.":
    "Tous les canaux locaux. Plafonné à 2 000 NGN ; les frais fixes de 100 NGN ne s’appliquent pas aux transactions de moins de 2 500 NGN.",
  "Mastercard, Visa and Verve cards.":
    "Cartes Mastercard, Visa et Verve.",
  "American Express cards.":
    "Cartes American Express.",
  "USD transactions, via Mastercard, Visa and Verve cards.":
    "Transactions en USD, par cartes Mastercard, Visa et Verve.",
  "USD transactions, via American Express cards.":
    "Transactions en USD, par cartes American Express.",
  "Dedicated Virtual Accounts.":
    "Comptes virtuels dédiés.",
  "Educational institutions":
    "Établissements d’enseignement",
  "Schools and school management platforms, after notifying Paystack.":
    "Écoles et plateformes de gestion scolaire, après en avoir informé Paystack.",
  "Flat fee for all payment methods other than local cards.":
    "Frais fixes pour tous les moyens de paiement autres que les cartes locales.",
  "The page states this rate for local transactions without naming the channel; EFT has its own rate.":
    "La page donne ce taux pour les transactions locales sans préciser le canal ; l’EFT a son propre taux.",
  "EFT.":
    "EFT (virement bancaire).",
  "Per successful transfer.":
    "Par envoi réussi.",
  "Per successful transfer, band KES 10 to KES 1,500.":
    "Par envoi réussi, tranche de 10 à 1 500 KES.",
  "Per successful transfer, band KES 1,501 to KES 20,000.":
    "Par envoi réussi, tranche de 1 501 à 20 000 KES.",
  "Per successful transfer, band above KES 20,001.":
    "Par envoi réussi, tranche au-delà de 20 001 KES.",
  "Per successful transfer, band NGN 5,000 and below. A NGN 50 stamp duty applies to transfers of NGN 10,000 and above.":
    "Par envoi réussi, tranche jusqu’à 5 000 NGN. Un droit de timbre de 50 NGN s’applique aux envois de 10 000 NGN et plus.",
  "Per successful transfer, band NGN 5,001 to NGN 50,000. A NGN 50 stamp duty applies to transfers of NGN 10,000 and above.":
    "Par envoi réussi, tranche de 5 001 à 50 000 NGN. Un droit de timbre de 50 NGN s’applique aux envois de 10 000 NGN et plus.",
  "Per successful transfer, band above NGN 50,000. A NGN 50 stamp duty applies to transfers of NGN 10,000 and above.":
    "Par envoi réussi, tranche au-delà de 50 000 NGN. Un droit de timbre de 50 NGN s’applique aux envois de 10 000 NGN et plus.",
  "Charged per transfer, failed or successful.":
    "Facturé par envoi, réussi ou échoué.",
  "A new account starts in test mode immediately after sign-up.":
    "Un nouveau compte démarre en mode test dès l’inscription.",
  "Starter Business type: identification, BVN and a personal bank account number, all in the same name (Nigeria).":
    "Type « Starter Business » : pièce d’identité, BVN et numéro de compte bancaire personnel, tous au même nom (Nigeria).",
  "Nigeria, Starter Business. Registered businesses provide CAC documents that vary by registration type.":
    "Nigeria, « Starter Business ». Les entreprises immatriculées fournissent des documents CAC qui varient selon le type d’immatriculation.",
  "Government-issued identification":
    "Pièce d’identité officielle",
  "Bank Verification Number (BVN)":
    "Numéro de vérification bancaire (BVN)",
  "Personal bank account number":
    "Numéro de compte bancaire personnel",
  "Contact and business owner information":
    "Coordonnées et informations sur le dirigeant",
  "Fees are deducted from each transaction and the merchant is settled the difference. For businesses outside Nigeria, passing fees on to customers is done on request to Paystack support.":
    "Les frais sont déduits de chaque transaction et le marchand est réglé de la différence. Pour les entreprises hors Nigeria, répercuter les frais sur les clients se fait sur demande auprès du support Paystack.",
  "International rate stated as including Apple Pay. Fees are deducted from each transaction and the merchant is settled the difference. For businesses outside Nigeria, passing fees on to customers is done on request to Paystack support.":
    "Taux international indiqué comme incluant Apple Pay. Les frais sont déduits de chaque transaction et le marchand est réglé de la différence. Pour les entreprises hors Nigeria, répercuter les frais sur les clients se fait sur demande auprès du support Paystack.",
  "From the mobile money help article only: it covers mobile money networks and says nothing about cards.":
    "D’après l’article d’aide sur le mobile money uniquement : il couvre les réseaux mobile money et ne dit rien des cartes.",
  "From the transfer-time article, which sits in the /us/ section of the help centre, not the Cote d'Ivoire section.":
    "D’après l’article sur les délais de transfert, qui se trouve dans la section /us/ du centre d’aide et non dans la section Côte d’Ivoire.",
  "Customers bear the fee by default; the merchant can change this in the dashboard. Prices exclude VAT and local taxes; the page gives no rate. Settlement delay differs between pages (observed 2026-11-28): the pricing page FAQ says the next day for local payments; the help article https://flutterwave.com/ci/support/payments/settlement-in-different-currencies says 1 to 5 business days.":
    "Par défaut, ce sont les clients qui supportent les frais ; le marchand peut le modifier dans le tableau de bord. Les prix s’entendent hors TVA et taxes locales ; la page n’indique aucun taux. Le délai de règlement diffère selon les pages (observé le 2026-11-28) : la FAQ de la page des tarifs indique le lendemain pour les paiements locaux ; l’article d’aide https://flutterwave.com/ci/support/payments/settlement-in-different-currencies indique 1 à 5 jours ouvrables.",
  "Wallets and mobile money. Customers bear the fee by default; the merchant can change this in the dashboard. Prices exclude VAT and local taxes; the page gives no rate.":
    "Portefeuilles et mobile money. Par défaut, ce sont les clients qui supportent les frais ; le marchand peut le modifier dans le tableau de bord. Les prix s’entendent hors TVA et taxes locales ; la page n’indique aucun taux.",
  "Customers bear the fee by default; the merchant can change this in the dashboard. Prices exclude VAT and local taxes; the page gives no rate.":
    "Par défaut, ce sont les clients qui supportent les frais ; le marchand peut le modifier dans le tableau de bord. Les prix s’entendent hors TVA et taxes locales ; la page n’indique aucun taux.",
  "Transfers from XOF 1 to XOF 49.9 million. Prices exclude VAT and local taxes; the page gives no rate. Bank transfer time, per the transfer-time article in the /us/ section of the help centre (https://www.flutterwave.com/us/support/payments/how-long-does-a-transfer-take, observed 2026-11-28): 1 working day.":
    "Transferts de 1 à 49,9 millions de XOF. Les prix s’entendent hors TVA et taxes locales ; la page n’indique aucun taux. Délai d’un virement bancaire, selon l’article sur les délais de transfert de la section /us/ du centre d’aide (https://www.flutterwave.com/us/support/payments/how-long-does-a-transfer-take, observé le 2026-11-28) : 1 jour ouvré.",
  "Transfers from XOF 50 million and above. Prices exclude VAT and local taxes; the page gives no rate. Bank transfer time, per the transfer-time article in the /us/ section of the help centre (https://www.flutterwave.com/us/support/payments/how-long-does-a-transfer-take, observed 2026-11-28): 1 working day.":
    "Transferts à partir de 50 millions de XOF. Les prix s’entendent hors TVA et taxes locales ; la page n’indique aucun taux. Délai d’un virement bancaire, selon l’article sur les délais de transfert de la section /us/ du centre d’aide (https://www.flutterwave.com/us/support/payments/how-long-does-a-transfer-take, observé le 2026-11-28) : 1 jour ouvré.",
  "Prices exclude VAT and local taxes; the page gives no rate. Mobile money transfer time, per the transfer-time article in the /us/ section of the help centre (https://www.flutterwave.com/us/support/payments/how-long-does-a-transfer-take, observed 2026-11-28): instant.":
    "Les prix s’entendent hors TVA et taxes locales ; la page n’indique aucun taux. Délai d’un transfert mobile money, selon l’article sur les délais de transfert de la section /us/ du centre d’aide (https://www.flutterwave.com/us/support/payments/how-long-does-a-transfer-take, observé le 2026-11-28) : instantané.",
  "Automatic payout to the payout bank account, with no extra fee. Cote d'Ivoire payouts go to a bank account only: the eligible payout accounts listed for this country are bank accounts (personal for a starter business, business for a registered one). Delay, two statements kept side by side: the help-centre schedule says 2-3 business days (https://support.paystack.com/fr/articles/3049346, observed 2026-11-28); the pricing page states free automatic settlement within 24 hours and, in its FAQ, the next working day (T+1) (https://paystack.com/ci/pricing, archived copy of 2025-10-31: https://web.archive.org/web/20251031215801/https://paystack.com/ci/pricing).":
    "Versement automatique sur le compte bancaire de paiement, sans frais supplémentaires. Les versements en Côte d’Ivoire se font uniquement vers un compte bancaire : les comptes éligibles listés pour ce pays sont des comptes bancaires (personnel pour une activité de démarrage, professionnel pour une entreprise enregistrée). Délai, deux affirmations conservées côte à côte : le calendrier du centre d’aide indique 2 à 3 jours ouvrables (https://support.paystack.com/fr/articles/3049346, observé le 2026-11-28) ; la page des tarifs indique un règlement automatique gratuit sous 24 heures et, dans sa FAQ, le jour ouvré suivant (T+1) (https://paystack.com/ci/pricing, copie archivée du 2025-10-31 : https://web.archive.org/web/20251031215801/https://paystack.com/ci/pricing).",

  "Payment aggregator based in Benin. Collects mobile money in Benin, Togo, Cote d'Ivoire, Senegal and Niger, plus Visa and Mastercard cards, and offers payouts to mobile money in Benin, Togo and Cote d'Ivoire.":
    "Agrégateur de paiement basé au Bénin. Encaisse le mobile money au Bénin, au Togo, en Côte d’Ivoire, au Sénégal et au Niger, ainsi que les cartes Visa et Mastercard, et propose des envois vers le mobile money au Bénin, au Togo et en Côte d’Ivoire.",
  "The pricing page lists Wave for Cote d'Ivoire; the payment methods docs list MTN alone, for collections and for payouts (Depots), and Wave nowhere.":
    "La page des tarifs liste Wave pour la Côte d’Ivoire ; la documentation des moyens de paiement ne liste que MTN, pour les encaissements comme pour les envois (Dépôts), et ne mentionne Wave nulle part.",
  "BMO, listed by FedaPay as a mobile bank channel.":
    "BMO, classé par FedaPay parmi les canaux de banque mobile.",
  "Coris Money, listed by FedaPay as a mobile bank channel.":
    "Coris Money, classé par FedaPay parmi les canaux de banque mobile.",
  "Channel labelled Yas Senegal on the pricing page and Free Senegal in the docs.":
    "Canal appelé Yas Senegal sur la page des tarifs et Free Senegal dans la documentation.",
  "Bulk transfer from the FedaPay balance, applies to amounts from 0 to 10,000 XOF. Enabled on request only.":
    "Envoi groupé depuis le solde FedaPay, pour les montants de 0 à 10 000 XOF. Activé uniquement sur demande.",
  "Bulk transfer from the FedaPay balance, applies to amounts from 10,001 to 50,000 XOF. Enabled on request only.":
    "Envoi groupé depuis le solde FedaPay, pour les montants de 10 001 à 50 000 XOF. Activé uniquement sur demande.",
  "Bulk transfer from the FedaPay balance, applies to amounts from 50,001 to 150,000 XOF. Enabled on request only. The page prints the lower bound as 50.001.":
    "Envoi groupé depuis le solde FedaPay, pour les montants de 50 001 à 150 000 XOF. Activé uniquement sur demande. La page écrit la borne basse « 50.001 ».",
  "Bulk transfer from the FedaPay balance, applies to amounts from 150,001 to 500,000 XOF. Enabled on request only.":
    "Envoi groupé depuis le solde FedaPay, pour les montants de 150 001 à 500 000 XOF. Activé uniquement sur demande.",
  "Bulk transfer from the FedaPay balance, applies to amounts from 500,001 XOF upwards. Enabled on request only.":
    "Envoi groupé depuis le solde FedaPay, pour les montants à partir de 500 001 XOF. Activé uniquement sur demande.",
  "Withdrawal of the balance to a mobile money account. The page warns that additional fees may apply between mobile networks. Delay per the FAQ (https://www.fedapay.com/faq, observed 2026-11-28, names no country): a few minutes for mobile money.":
    "Retrait du solde vers un compte mobile money. La page prévient que des frais supplémentaires peuvent s’appliquer d’un réseau mobile à l’autre. Délai selon la FAQ (https://www.fedapay.com/faq, observée le 2026-11-28, sans précision de pays) : quelques minutes pour le mobile money.",
  "Withdrawal of the balance to a bank account. Delay per the FAQ (https://www.fedapay.com/faq, observed 2026-11-28, names no country): up to 72 working hours for bank accounts.":
    "Retrait du solde vers un compte bancaire. Délai selon la FAQ (https://www.fedapay.com/faq, observée le 2026-11-28, sans précision de pays) : jusqu’à 72 heures ouvrables pour les comptes bancaires.",
  "Test mode is available right after sign-up.":
    "Le mode test est disponible dès l’inscription.",
  "Signature in the X-FEDAPAY-SIGNATURE header, checked with a per-endpoint secret key. The algorithm is not named in the docs.":
    "Signature dans l’en-tête X-FEDAPAY-SIGNATURE, vérifiée avec une clé secrète propre à chaque point de terminaison. La documentation ne nomme pas l’algorithme.",
  "Linked from the pricing page footer.":
    "Liée depuis le pied de page de la page des tarifs.",
  "Freelancer account, limited to 10 transactions a week of 100 to 300,000 XOF, and requires an IFU tax number.":
    "Compte freelance, limité à 10 transactions par semaine de 100 à 300 000 XOF, et exige un numéro fiscal IFU.",
  "Business account requirements.":
    "Conditions pour un compte entreprise.",
  "Company registration number (RCCM) and its official document":
    "Numéro d’immatriculation de l’entreprise (RCCM) et son justificatif officiel",
  "Manager name":
    "Nom du dirigeant",
  "Identity document of the founder, manager or director":
    "Pièce d’identité du fondateur, du gérant ou du dirigeant",
  "IFU tax number and its supporting document":
    "Numéro fiscal IFU et son justificatif",
  "Payment platform for businesses in Côte d'Ivoire, with an in-store terminal, online checkout, payment links and a public API for collections and payouts.":
    "Plateforme de paiement pour les entreprises en Côte d’Ivoire : terminal en magasin, paiement en ligne, liens de paiement et API publique pour encaisser et envoyer de l’argent.",
  "Card payments are advertised on the marketing pages and in the terms of service, but the developer docs list no card method. Cards are left out until the docs confirm them.":
    "Le paiement par carte est annoncé sur les pages commerciales et dans les conditions générales, mais la documentation développeur ne liste aucun moyen carte. Les cartes ne sont pas reprises tant que la documentation ne les confirme pas.",
  "Checkout and payment links":
    "Paiement en ligne et liens de paiement",
  "Jeko Box (in store)":
    "Jèko Box (en magasin)",
  "Online":
    "En ligne",
  "The developer docs give the same 1.5% for every mobile money payout.":
    "La documentation développeur donne le même 1,5 % pour tout envoi vers le mobile money.",
  "The pricing page and the terms of service give 1%; the developer docs give 1.5% whichever product is used. The two official sources disagree.":
    "La page de tarifs et les conditions générales indiquent 1 % ; la documentation développeur indique 1,5 % quel que soit le produit. Les deux sources officielles divergent.",
  "Online and Jeko Box":
    "En ligne et Jèko Box",
  "Flat fee per transfer to a bank account (RIB). The pricing page gives the same amount.":
    "Montant fixe par virement vers un compte bancaire (RIB). La page de tarifs donne le même montant.",
  "A single production environment. The docs suggest a dedicated test store with small real amounts.":
    "Un seul environnement, celui de production. La documentation conseille une boutique de test dédiée, avec de petits montants réels.",
  "HMAC-SHA256 of the raw body, hex, in the Jeko-Signature header.":
    "HMAC-SHA256 du corps brut, en hexadécimal, dans l’en-tête Jeko-Signature.",
  "API access opens at the first level with no document, with a monthly collection cap of 200,000 XOF. Higher caps need an ID, then company documents.":
    "L’accès à l’API s’ouvre dès le premier niveau, sans document, avec un plafond d’encaissement de 200 000 XOF par mois. Les plafonds supérieurs demandent une pièce d’identité, puis les documents de l’entreprise.",

  'Mobile money payment platform based in Cameroon. Its merchant terms cover MTN Mobile Money and Orange Money collection in XAF and transfers to both wallets, for businesses established in Cameroon.':
    'Plateforme de paiement mobile money basée au Cameroun. Ses conditions marchands couvrent l’encaissement MTN Mobile Money et Orange Money en XAF et les envois vers ces deux portefeuilles, pour les entreprises établies au Cameroun.',
  'MTN MoMo and Orange Money, per successful payment. The merchant can pass the fee on to the customer from the dashboard.':
    'MTN MoMo et Orange Money, par paiement réussi. Le marchand peut faire payer les frais au client depuis son tableau de bord.',
  'Per transfer or withdrawal from the balance to a mobile money account, debited on top of the amount sent. Minimum withdrawal 5,000 FCFA.':
    'Par envoi ou retrait du solde vers un compte mobile money, prélevé en plus du montant envoyé. Retrait minimum de 5 000 FCFA.',
  'Test keys from the dashboard in test mode, with test mobile money numbers for each outcome.':
    'Clés de test dans le tableau de bord en mode test, avec des numéros mobile money de test pour chaque résultat.',
  'HMAC SHA-256 in the x-notch-signature header.': 'HMAC SHA-256 dans l’en-tête x-notch-signature.',
  'Linked as System status from the site footer.': 'Lien « System status » en pied de page du site.',
  'Account opened online, for businesses, associations and sole traders established in Cameroon. Live payments start once the business is verified.':
    'Compte ouvert en ligne, pour les entreprises, associations et entrepreneurs individuels établis au Cameroun. Les paiements réels démarrent une fois l’entreprise vérifiée.',
  'Business accounts; requirements depend on account type and volume.': 'Comptes entreprise ; les exigences dépendent du type de compte et du volume.',
  'Business name and registration number': 'Raison sociale et numéro d’immatriculation',
  'Business registration documents': 'Documents d’immatriculation de l’entreprise',
  'Tax identification number': 'Numéro d’identification fiscale',
  'Ownership structure and beneficial owners': 'Structure de l’actionnariat et bénéficiaires effectifs',
  'Director or officer information': 'Informations sur les dirigeants',
  'Bank account information': 'Coordonnées bancaires',
  "Abidjan-based payment processor with hosted checkout and payouts. Wave and MTN mobile money in Cote d'Ivoire; cards, Apple Pay, Google Pay and the BCEAO instant payment system across the eight UEMOA countries.":
    "Processeur de paiement basé à Abidjan, avec page de paiement hébergée et envois d’argent. Mobile money Wave et MTN en Côte d’Ivoire ; cartes, Apple Pay, Google Pay et le système de paiement instantané de la BCEAO dans les huit pays de l’UEMOA.",
  "Bank transfer means π-SPI, the BCEAO instant payment system.":
    "Le virement bancaire désigne π-SPI, le système de paiement instantané de la BCEAO.",
  "Fixed":
    "Fixe",
  "Same rate for Apple Pay and Google Pay, in every country listed. International cards add 2%.":
    "Même taux pour Apple Pay et Google Pay, dans tous les pays listés. Les cartes internationales ajoutent 2 %.",
  "Added to the card rate on subscription payments.":
    "S’ajoute au taux carte sur les paiements d’abonnement.",
  "Payments to third-party beneficiaries, by mobile money or bank.":
    "Paiements vers des bénéficiaires tiers, par mobile money ou par banque.",
  "Withdrawal to the merchant's own mobile money wallet. Wave keeps its own 1%.":
    "Retrait vers le propre portefeuille mobile money du marchand. Wave garde ses propres 1 %.",
  "Partial refunds only, on the refunded amount. Full refunds are free.":
    "Remboursements partiels uniquement, sur le montant remboursé. Les remboursements totaux sont gratuits.",
  "Per dispute, whatever the outcome.":
    "Par litige, quelle qu’en soit l’issue.",
  "Test keys and test payment methods, including Wave and MTN.":
    "Clés de test et moyens de paiement de test, Wave et MTN compris.",
  "HMAC of the raw body in the X-Lomi-Signature header.":
    "HMAC du corps brut dans l’en-tête X-Lomi-Signature.",
  "Linked from the site footer.":
    "Lien en pied de page du site.",
  "Businesses, registered professionals and organizations only, aged 18 or over.":
    "Entreprises, professionnels enregistrés et organisations uniquement, 18 ans minimum.",
  "Business registration number (RCCM)":
    "Numéro d’immatriculation (RCCM)",
  "Address":
    "Adresse",
  "Beneficial owners holding 25% or more":
    "Bénéficiaires effectifs détenant 25 % ou plus",
  "Directors and authorized signatories":
    "Dirigeants et signataires autorisés",
  "Senegal-based payment gateway for online collection and bulk disbursement in six UEMOA countries, by mobile money and, for merchants in Senegal, Cote d'Ivoire and Benin, by card. On 2026-12-01 its sign-up page stated that new registrations were temporarily closed.":
    "Passerelle de paiement basée au Sénégal, pour l’encaissement en ligne et les envois groupés dans six pays de l’UEMOA, par mobile money et, pour les marchands installés au Sénégal, en Côte d’Ivoire et au Bénin, par carte. Le 01/12/2026, sa page d’inscription indiquait que les nouvelles inscriptions étaient temporairement fermées.",
  "Test keys and test customer accounts come from an activated Business account.":
    "Les clés et les comptes clients de test s’obtiennent depuis un compte Business activé.",
  "Also E-money (Expresso).":
    "Également E-money (Expresso).",
  "Cards are open only to merchants established in Senegal, Cote d'Ivoire or Benin.":
    "Les cartes ne sont ouvertes qu’aux marchands installés au Sénégal, en Côte d’Ivoire ou au Bénin.",
  "Each notification carries a SHA-512 hash of the merchant's master key, the same on every call. It does not sign the payload.":
    "Chaque notification porte une empreinte SHA-512 de la clé principale du marchand, identique à chaque appel. Elle ne signe pas le contenu.",
  "Registrations were temporarily closed on 2026-12-01.":
    "Inscriptions temporairement fermées au 01/12/2026.",
  "A single account type, the Business account.":
    "Un seul type de compte, le compte Business.",
  "PayDunya may grant a waiver for a missing document.":
    "PayDunya peut accorder une dérogation pour un document manquant.",
  "Business establishment documents for the country of activity":
    "Documents d’établissement de l’entreprise dans le pays d’activité",
  "Mobile phone number":
    "Numéro de téléphone mobile",
  "Email address":
    "Adresse e-mail",
  "MTN's developer API for MTN Mobile Money: collections, disbursements and remittances, with a self-serve sandbox. Production access is granted per country after a signed contract and KYC review by the local MTN entity. Rates are negotiated.":
    "API développeurs de MTN pour MTN Mobile Money : encaissements, envois et transferts internationaux, avec un environnement de test en libre accès. La mise en production s’ouvre pays par pays, après un contrat signé et un contrôle des documents par la filiale MTN locale. Les tarifs se négocient.",
  "The go-live form names Ghana without a product set; Ghana's collection and disbursement pages are published.":
    "Le formulaire de mise en production cite le Ghana sans liste de services ; les pages encaissement et envoi du Ghana sont publiées.",
  "Default rate; the page says it can be negotiated.":
    "Taux par défaut ; la page précise qu’il se négocie.",
  "Published rate; the same page says the percentage is set after negotiation.":
    "Taux publié ; la même page précise que le pourcentage est fixé après négociation.",
  "Bulk payments.":
    "Paiements groupés.",
  "Sign up, subscribe to a product and generate sandbox credentials. Sandbox amounts are in EUR.":
    "Inscription, abonnement à un produit, puis création des identifiants de test. Les montants de test sont en EUR.",
  "Callbacks are not signed: MTN advises checking that they come from its IP ranges. Each callback is sent once, with no retry.":
    "Les notifications ne sont pas signées : MTN conseille de vérifier qu’elles viennent de ses plages d’adresses IP. Chaque notification n’est envoyée qu’une fois, sans nouvel essai.",
  "Per-country terms pages; not every country publishes a rate.":
    "Pages de conditions par pays ; tous les pays ne publient pas de taux.",
  "The go-live request is filed on the portal; the local MTN entity then vets the signed contract and KYC documents before granting production access.":
    "La demande de mise en production se dépose sur le portail ; la filiale MTN locale contrôle ensuite le contrat signé et les documents avant d’ouvrir l’accès réel.",
  "The list varies by country and business type.":
    "La liste varie selon le pays et le type d’entreprise.",
  "Signed application form and contract":
    "Formulaire de demande et contrat signés",
  "Certificate of incorporation":
    "Certificat d’immatriculation",
  "Tax identification number or exemption certificate":
    "Numéro d’identification fiscale ou attestation d’exonération",
  "ID of directors or signatories":
    "Pièce d’identité des dirigeants ou signataires",
  "Proof of address":
    "Justificatif d’adresse",
  "Orange's web payment API for Orange Money: the customer pays a merchant website from their wallet with a one-time code received by USSD. Open only to registered Orange Money merchants, who sign up in an Orange store in their country; rates come from the local Orange operator.":
    "API de paiement web d’Orange pour Orange Money : le client paie sur le site du marchand depuis son portefeuille, avec un code à usage unique reçu par USSD. Réservée aux marchands Orange Money enregistrés, qui s’inscrivent en boutique Orange dans leur pays ; les tarifs viennent de l’opérateur Orange local.",
  "Listed on both the API overview and its FAQ. The overview also names DR Congo and the Central African Republic, and the FAQ names Liberia; those three are left out until the sources agree.":
    "Cité à la fois sur la présentation de l’API et dans sa FAQ. La présentation nomme aussi la RD Congo et la Centrafrique, la FAQ le Liberia ; ces trois pays sont écartés tant que les sources ne concordent pas.",
  "Merchants sign up in an Orange store in their country and must already be registered Orange Money merchants. Integrators need Orange Money merchant status too.":
    "Le marchand s’inscrit en boutique Orange dans son pays et doit déjà être marchand Orange Money enregistré. Les intégrateurs doivent aussi avoir ce statut.",
  "Mobile money of the Yas operators in Togo, Senegal and Tanzania, run by a different company in each country. Businesses collect payments and pay out in bulk after contacting the operator. No public developer documentation was found on 2026-12-01.":
    "Mobile money des opérateurs Yas au Togo, au Sénégal et en Tanzanie, géré par une société différente dans chaque pays. Les entreprises encaissent et paient en masse après avoir contacté l’opérateur. Aucune documentation développeur publique trouvée au 01/12/2026.",
  "Customers pay an eight-digit merchant code or a QR code. Bulk payouts reach any mobile network and bank account in Tanzania.":
    "Le client paie avec un code marchand à huit chiffres ou un QR code. Les paiements en masse atteignent tous les réseaux mobiles et comptes bancaires de Tanzanie.",
  "Includes 0.5% money transfer tax (TTA). Free for the paying customer.":
    "Inclut 0,5 % de taxe sur les transferts d’argent (TTA). Gratuit pour le client qui paie.",
  "No developer documentation is linked from the Yas sites of Togo, Senegal or Tanzania; yas.tg/developers and yas.sn/developers returned a 404 error.":
    "Aucune documentation développeur n’est liée depuis les sites Yas du Togo, du Sénégal ou de Tanzanie ; yas.tg/developers et yas.sn/developers renvoient une erreur 404.",
  "Contact form in Togo and Senegal. In Tanzania, corporate collection and disbursement accounts are requested by email, as stated at https://mixx.co.tz/corporate/collection-services/.":
    "Formulaire de contact au Togo et au Sénégal. En Tanzanie, les comptes entreprise d’encaissement et de paiement se demandent par e-mail, comme l’indique https://mixx.co.tz/corporate/collection-services/.",
  "In Tanzania only: a registered Yas customer with a national ID can become a merchant. Not stated for Togo and Senegal.":
    "En Tanzanie seulement : un client Yas enregistré, muni de sa carte d’identité nationale, peut devenir marchand. Non précisé pour le Togo et le Sénégal.",
  "Tanzania, for companies. Not published for Togo and Senegal.":
    "Tanzanie, pour les sociétés. Non publié pour le Togo et le Sénégal.",
  "Registered Yas phone number": "Numéro Yas enregistré",
  "Business licence": "Licence commerciale",
  "Tax identification number (TIN) certificate": "Certificat d’identification fiscale (TIN)",
  "Letter of introduction for a representative": "Lettre d’introduction pour un représentant",
  "Safaricom's developer APIs for M-Pesa in Kenya: payment requests sent to the customer's phone, PayBill and Till payments, QR codes and payouts to customers and businesses. Going live requires an M-Pesa business account.":
    "API développeur de Safaricom pour M-Pesa au Kenya : demandes de paiement envoyées sur le téléphone du client, paiements PayBill et Till, QR codes et paiements vers les clients et les entreprises. Le passage en production exige un compte M-Pesa entreprise.",
  "Only customers in Kenya. M-Pesa in other Vodacom countries runs as separate services, each with its own collection account and API.":
    "Clients au Kenya uniquement. M-Pesa dans les autres pays Vodacom fonctionne en services séparés, chacun avec son propre compte d’encaissement et sa propre API.",
  "Free sign-up on the developer portal; a test PayBill number may be allocated.":
    "Inscription gratuite sur le portail développeur ; un numéro PayBill de test peut être attribué.",
  "Callbacks are not signed: Safaricom publishes the gateway IP addresses to allow. If the callback server is unavailable, the result is discarded.":
    "Les notifications ne sont pas signées : Safaricom publie les adresses IP de sa passerelle à autoriser. Si le serveur de notification est indisponible, le résultat est perdu.",
  "Code samples in Curl, Ruby, PHP, Python, Node.js and Java.":
    "Exemples de code en Curl, Ruby, PHP, Python, Node.js et Java.",
  "Developer sign-up is online. Going live requires an M-Pesa PayBill, Till or B2C account and an administrator on the M-Pesa business portal. Apps are approved within 24 working hours, according to the developer FAQ.":
    "L’inscription développeur se fait en ligne. Le passage en production exige un compte M-Pesa PayBill, Till ou B2C et un administrateur sur le portail M-Pesa entreprise. Les applications sont validées sous 24 heures ouvrées, selon la FAQ développeur.",
  "Buy Goods till": "Caisse Buy Goods (Till)",
  PayBill: "PayBill",
  "No charge to the customer, except for payments at fuel stations.": "Aucun frais pour le client, sauf pour les paiements en station-service.",
  "The page gives 0.55% as the maximum rate. No charge to the customer, except for payments at fuel stations.":
    "La page présente 0,55 % comme taux maximum. Aucun frais pour le client, sauf pour les paiements en station-service.",
  "Total charge per payment. The business chooses who bears it: split between customer and business, the customer alone, or the business alone.":
    "Frais total par paiement. L’entreprise choisit qui le paie : partagé entre le client et l’entreprise, le client seul, ou l’entreprise seule.",
  "Payment to a registered M-Pesa user. A second tariff, where the business also pays the customer's cash withdrawal charge, costs more.":
    "Versement à un utilisateur M-Pesa inscrit. Un second barème, où l’entreprise paie aussi les frais de retrait d’espèces du client, coûte plus cher.",

  "Payment aggregator licensed by the BCEAO as CINETPAY AFRICA (Cote d'Ivoire). On 2026-12-01 its pricing page listed mobile money and card collection in 10 West and Central African countries, with bulk payout in 9 of them.":
    "Agrégateur de paiement agréé par la BCEAO sous le nom CINETPAY AFRICA (Côte d’Ivoire). Le 01/12/2026, sa page de tarifs listait l’encaissement par mobile money et par carte dans 10 pays d’Afrique de l’Ouest et centrale, et l’envoi en masse dans 9 d’entre eux.",
  "Wave payout is listed, its rate is unclear.":
    "L’envoi vers Wave est listé, mais son taux n’est pas clair.",
  "Payout and card listed as coming soon on 2026-12-01.":
    "Envoi et carte annoncés « bientôt disponibles » le 01/12/2026.",
  "Express Union is not listed for payout.":
    "Express Union n’est pas listé pour l’envoi.",
  "Currency per the service terms, which accept only the local legal currency.":
    "Devise déduite des conditions du service, qui n’acceptent que la monnaie légale du pays.",
  "Published rate": "Tarif publié",
  "Collect, Payment Links and School Fees tables show the same rate.":
    "Les grilles Collect, Payment Links et School Fees affichent le même taux.",
  "Visa and Mastercard, as labelled on the page. Collect, Payment Links and School Fees tables show the same rate.":
    "Visa et Mastercard, comme indiqué sur la page. Les grilles Collect, Payment Links et School Fees affichent le même taux.",
  "Mass Payout table.": "Grille Mass Payout.",
  "Labelled Free Money on the page. Collect, Payment Links and School Fees tables show the same rate.":
    "Libellé Free Money sur la page. Les grilles Collect, Payment Links et School Fees affichent le même taux.",
  "Labelled TMoney Togo on the page. Collect, Payment Links and School Fees tables show the same rate.":
    "Libellé TMoney Togo sur la page. Les grilles Collect, Payment Links et School Fees affichent le même taux.",
  "Labelled TMoney Togo on the page. Mass Payout table.":
    "Libellé TMoney Togo sur la page. Grille Mass Payout.",
  "Express Union, as labelled on the page. Collect, Payment Links and School Fees tables show the same rate.":
    "Express Union, comme indiqué sur la page. Les grilles Collect, Payment Links et School Fees affichent le même taux.",
  "The documentation is in the merchant account. The older public docs site no longer resolved on 2026-11-19.":
    "La documentation se trouve dans le compte marchand. L’ancien site public de documentation ne répondait plus le 19/11/2026.",
  "Sign-up form on the site, then KYC documents.":
    "Formulaire d’inscription sur le site, puis pièces KYC.",
  "An individual with an identity document only starts at 400,000 / 700,000 / 1,000,000 FCFA a day / week / month, funds available for payout 7 days after collection. For individuals, 45% of card collections is held as a rolling reserve for 180 days.":
    "Un particulier qui ne fournit qu’une pièce d’identité démarre à 400 000 / 700 000 / 1 000 000 FCFA par jour / semaine / mois, avec des fonds disponibles 7 jours après l’encaissement. Pour les particuliers, 45 % des encaissements par carte sont retenus en réserve roulante pendant 180 jours.",
  "Other documents are requested at account opening; the terms do not list them.":
    "D’autres pièces sont demandées à l’ouverture du compte ; les conditions ne les listent pas.",
  "Identity card, passport or consular card (individual with identity document only)":
    "Carte d’identité, passeport ou carte consulaire (particulier avec pièce d’identité seule)",
  "Help-centre payout schedule, English version: T+3.":
    "Calendrier des reversements du centre d’aide, version anglaise : T+3.",
  "Help-centre payout schedule, French version.":
    "Calendrier des reversements du centre d’aide, version française.",
  "Pricing page: free automatic settlement within 24 hours.":
    "Page pricing : reversement automatique et gratuit sous 24 heures.",
  "Pricing page FAQ: the next working day (T+1).":
    "FAQ de la page pricing : le jour ouvré suivant (T+1).",
  "Help-centre payout schedule, naira payouts: T+1.":
    "Calendrier des reversements du centre d’aide, reversements en naira : T+1.",
  "Help-centre payout schedule: T+1.":
    "Calendrier des reversements du centre d’aide : T+1.",
  "Help-centre payout schedule, shilling payouts: T+2.":
    "Calendrier des reversements du centre d’aide, reversements en shilling : T+2.",
  "Help-centre payout schedule: T+2.":
    "Calendrier des reversements du centre d’aide : T+2.",
  "Pricing page FAQ: the next day for local payments.":
    "FAQ de la page pricing : le lendemain pour les paiements locaux.",
  "Mobile money help article: local settlements within 24 hours.":
    "Article d’aide sur le mobile money : reversements locaux sous 24 heures.",
  "Settlement help article. A manual transfer to the bank account is also possible at any time.":
    "Article d’aide sur les reversements. Un virement manuel vers le compte bancaire reste possible à tout moment.",
  "Credited to the Jèko balance instantly, every day of the week, holidays included. The merchant then sends the money to a mobile money or bank account when they choose; the page gives no delay for that transfer.":
    "Crédité instantanément sur le solde Jèko, tous les jours, jours fériés compris. Le marchand envoie ensuite l’argent vers un compte mobile money ou bancaire quand il le décide ; la page ne donne aucun délai pour ce transfert.",
  "Payouts to mobile money. Bank transfers follow the destination bank’s timelines; the page gives no figure.":
    "Reversements vers le mobile money. Les virements bancaires suivent les délais de la banque destinataire ; la page ne donne aucun chiffre.",
  "An approved transaction reaches the FedaPay balance after 72 hours. The merchant then requests a withdrawal from the dashboard.":
    "Une transaction approuvée arrive sur le solde FedaPay après 72 heures. Le marchand demande ensuite un retrait depuis son tableau de bord.",
  "Withdrawal of the balance: up to 72 working hours for bank accounts. For mobile money, the FAQ says a few minutes, with no figure. The FAQ names no country.":
    "Retrait du solde : jusqu’à 72 heures ouvrées vers un compte bancaire. Vers le mobile money, la FAQ parle de quelques minutes, sans chiffre. La FAQ ne nomme aucun pays.",
  "Marchand Pro accounts only: instant payout on request. Other accounts: payouts follow the period the merchant picks: every 3 days, weekly or monthly.":
    "Comptes Marchand Pro uniquement : reversement instantané sur demande. Autres comptes : les reversements suivent la période choisie par le marchand, tous les 3 jours, chaque semaine ou chaque mois.",
  "Terms of service: in general no more than 24 hours after the withdrawal request. The same limit applies to cash withdrawals.":
    "Conditions d’utilisation : en général pas plus de 24 heures après la demande de retrait. La même limite vaut pour les retraits en espèces.",
  "Terms of service: in general no more than 72 hours after the withdrawal request, for a bank account in the UEMOA zone.":
    "Conditions d’utilisation : en général pas plus de 72 heures après la demande de retrait, vers un compte bancaire de la zone UEMOA.",
  "Merchant agreement: funds are normally available as soon as they are credited. The provider may set an availability period for new accounts or some activities, shown on the dashboard.":
    "Contrat marchand : les fonds sont normalement disponibles dès qu’ils sont crédités. Le service peut imposer un délai de disponibilité aux nouveaux comptes ou à certaines activités, affiché dans le tableau de bord.",
  "Real-time settlement: funds reach the bank immediately after a withdrawal request. The page names no eligible bank.":
    "Reversement en temps réel : les fonds arrivent à la banque dès la demande de retrait. La page ne nomme aucune banque éligible.",

  'Lome-based service: one API routes XOF mobile money and card payments to a partner aggregator, with a backup one. Partners named: PaygateGlobal, MoneyFusion, KKiaPay. Sandbox from sign-up, signed webhooks and an MCP server. No public fees found.':
    "Service basé à Lomé : une seule API envoie les paiements mobile money et carte en XOF à un agrégateur partenaire, avec un partenaire de secours. Partenaires nommés : PaygateGlobal, MoneyFusion, KKiaPay. Mode test dès l’inscription, webhooks signés et serveur MCP. Frais publics non trouvés.",
  'Methods are offered through partner aggregators; the docs do not say which one serves this country.': 'Moyens de paiement proposés via des agrégateurs partenaires ; la documentation ne dit pas lequel sert ce pays.',
  'Signing can be turned off per account.': 'La signature peut être désactivée pour un compte.',
  'Lists a REST API and an MCP server; names no SDK.': 'Présente une API REST et un serveur MCP ; aucun SDK nommé.',

  "Mobile money and card payments in Cote d'Ivoire, Cameroon and DR Congo: collection, bulk and API payouts, hosted checkout, sandbox, signed webhooks, SDKs and e-commerce plugins. Rates fall with monthly volume.":
    "Paiements mobile money et carte en Côte d’Ivoire, au Cameroun et en RD Congo : encaissement, paiements de masse et par API, page de paiement hébergée, mode test, webhooks signés, SDK et extensions e-commerce. Les taux baissent avec le volume mensuel.",
  "Card payments are collection only.":
    "La carte sert à l’encaissement uniquement.",
  "The API docs list operator codes for Cote d'Ivoire and Cameroon only.":
    "La documentation de l’API ne donne de codes opérateurs que pour la Côte d’Ivoire et le Cameroun.",
  "Goes down to 3% with monthly volume.":
    "Dégressif jusqu’à 3 % selon le volume mensuel.",
  "Goes down to 2% with monthly volume.":
    "Dégressif jusqu’à 2 % selon le volume mensuel.",
  "Terms of service: withdrawing the balance is free.":
    "Conditions d’utilisation : le retrait du solde est gratuit.",
  "Described as instant.":
    "Présenté comme instantané.",
  "Pricing page: within 72 hours.":
    "Page tarifs : sous 72 heures.",
  "Country home page: within 24 hours.":
    "Page d’accueil du pays : sous 24 heures.",
  "Country home page: within 72 hours.":
    "Page d’accueil du pays : sous 72 heures.",
  "Country home page: described as instant.":
    "Page d’accueil du pays : présenté comme instantané.",
  "Pricing page: no later than three business days, sooner on request. The terms give the same three days and allow a settlement to be delayed, held, capped or partly reserved in case of risk.":
    "Page tarifs : au plus tard sous trois jours ouvrables, plus tôt sur demande. Les conditions donnent les mêmes trois jours et permettent de retarder, retenir, plafonner ou mettre en partie en réserve un reversement en cas de risque.",
  "Free test account. API keys are reserved to portal administrators.":
    "Compte test gratuit. Les clés d’API sont réservées aux administrateurs du portail.",
  "The docs mark the PHP SDK as not yet published.":
    "La documentation indique que le SDK PHP n’est pas encore publié.",
  "Production access follows a review of the company file.":
    "L’accès en production suit l’examen du dossier de l’entreprise.",
  "Through the NovaSend Mobile app. Companies use the business offer.":
    "Via l’application NovaSend Mobile. Les entreprises passent par l’offre Business.",
  "Trade register extract (RCCM)":
    "Extrait du registre du commerce (RCCM)",
  "National identification number (Id. Nat.)":
    "Numéro d’identification nationale (Id. Nat.)",
  "Tax identification number (NIF)":
    "Numéro d’identification fiscale (NIF)",
  "Articles of association":
    "Statuts",
  "Identity document of the legal representative":
    "Pièce d’identité du représentant légal",
  "Beneficial owners identification":
    "Identification des bénéficiaires effectifs",
  "Listed by the DR Congo terms, and in close terms by the Cameroon ones, which add a description of the activity and proof of the origin of funds. The Cote d'Ivoire terms list no company documents.":
    "Liste des conditions de la RD Congo, reprise en des termes proches par celles du Cameroun, qui ajoutent une description de l’activité et un justificatif de l’origine des fonds. Les conditions de Côte d’Ivoire ne listent aucun document d’entreprise.",
  "NovaSend Mobile app":
    "Application NovaSend Mobile",
  "Rate by monthly volume (up to 10M, 10M to 25M, 25M to 50M, 50M to 100M, above 100M FCFA): 2.00% / 1.90% / 1.80% / 1.70% / 1.65%.":
    "Taux selon le volume mensuel (jusqu’à 10 M, 10 à 25 M, 25 à 50 M, 50 à 100 M, plus de 100 M FCFA) : 2,00 % / 1,90 % / 1,80 % / 1,70 % / 1,65 %.",
  "Rate by monthly volume (up to 10M, 10M to 25M, 25M to 50M, 50M to 100M, above 100M FCFA): 3.75% / 3.70% / 3.65% / 3.60% / 3.50%.":
    "Taux selon le volume mensuel (jusqu’à 10 M, 10 à 25 M, 25 à 50 M, 50 à 100 M, plus de 100 M FCFA) : 3,75 % / 3,70 % / 3,65 % / 3,60 % / 3,50 %.",
  "Rate by monthly volume (up to 10M, 10M to 25M, 25M to 50M, 50M to 100M, above 100M FCFA): 4.75% / 4.70% / 4.65% / 4.60% / 4.50%.":
    "Taux selon le volume mensuel (jusqu’à 10 M, 10 à 25 M, 25 à 50 M, 50 à 100 M, plus de 100 M FCFA) : 4,75 % / 4,70 % / 4,65 % / 4,60 % / 4,50 %.",
  "Rate by monthly volume (up to 10M, 10M to 25M, 25M to 50M, 50M to 100M, above 100M FCFA): 1.75% / 1.70% / 1.65% / 1.60% / 1.55%.":
    "Taux selon le volume mensuel (jusqu’à 10 M, 10 à 25 M, 25 à 50 M, 50 à 100 M, plus de 100 M FCFA) : 1,75 % / 1,70 % / 1,65 % / 1,60 % / 1,55 %.",
  "Rate by monthly volume (up to 10M, 10M to 25M, 25M to 50M, 50M to 100M, above 100M FCFA): 1.60% / 1.50% / 1.40% / 1.30% / 1.20%.":
    "Taux selon le volume mensuel (jusqu’à 10 M, 10 à 25 M, 25 à 50 M, 50 à 100 M, plus de 100 M FCFA) : 1,60 % / 1,50 % / 1,40 % / 1,30 % / 1,20 %.",
  "Rate by monthly volume (up to 10M, 10M to 25M, 25M to 50M, 50M to 100M, above 100M FCFA): 1.30% / 1.25% / 1.20% / 1.15% / 1.10%.":
    "Taux selon le volume mensuel (jusqu’à 10 M, 10 à 25 M, 25 à 50 M, 50 à 100 M, plus de 100 M FCFA) : 1,30 % / 1,25 % / 1,20 % / 1,15 % / 1,10 %.",
  "Rate by monthly volume (up to 10M, 10M to 25M, 25M to 50M, 50M to 100M, above 100M CDF): 4.00% / 3.75% / 3.50% / 3.25% / 3.00%. Each slice of volume is charged at its own tier rate.":
    "Taux selon le volume mensuel (jusqu’à 10 M, 10 à 25 M, 25 à 50 M, 50 à 100 M, plus de 100 M CDF) : 4,00 % / 3,75 % / 3,50 % / 3,25 % / 3,00 %. Chaque tranche de volume est facturée au taux de son palier.",
  "Rate by monthly volume (up to 10M, 10M to 25M, 25M to 50M, 50M to 100M, above 100M CDF): 3.75% / 3.70% / 3.65% / 3.60% / 3.50%. Each slice of volume is charged at its own tier rate.":
    "Taux selon le volume mensuel (jusqu’à 10 M, 10 à 25 M, 25 à 50 M, 50 à 100 M, plus de 100 M CDF) : 3,75 % / 3,70 % / 3,65 % / 3,60 % / 3,50 %. Chaque tranche de volume est facturée au taux de son palier.",
  "Rate by monthly volume (up to 10M, 10M to 25M, 25M to 50M, 50M to 100M, above 100M CDF): 4.75% / 4.70% / 4.65% / 4.60% / 4.50%. Each slice of volume is charged at its own tier rate.":
    "Taux selon le volume mensuel (jusqu’à 10 M, 10 à 25 M, 25 à 50 M, 50 à 100 M, plus de 100 M CDF) : 4,75 % / 4,70 % / 4,65 % / 4,60 % / 4,50 %. Chaque tranche de volume est facturée au taux de son palier.",
  "Rate by monthly volume (up to 10M, 10M to 25M, 25M to 50M, 50M to 100M, above 100M CDF): 3.00% / 2.75% / 2.50% / 2.25% / 2.00%. Each slice of volume is charged at its own tier rate.":
    "Taux selon le volume mensuel (jusqu’à 10 M, 10 à 25 M, 25 à 50 M, 50 à 100 M, plus de 100 M CDF) : 3,00 % / 2,75 % / 2,50 % / 2,25 % / 2,00 %. Chaque tranche de volume est facturée au taux de son palier.",
  "Business":
    "Offre Business",
  "Togo: the docs list Mixx by Yas under its former name, T-Money.":
    "Togo : la documentation liste Mixx by Yas sous son ancien nom, T-Money.",
  "DR Congo: the table gives CDF only. A sample response of the same docs also shows USD.":
    "Congo-Kinshasa : le tableau indique seulement le CDF. Un exemple de réponse de la même documentation montre aussi l’USD.",
  "Central African Republic: the docs list Orange and Telecel, whose mobile money is called Telecel Money (https://telecel-rca.com/?p=177, observed 2026-12-03).":
    "République centrafricaine : la documentation liste Orange et Telecel, dont le mobile money s’appelle Telecel Money (https://telecel-rca.com/?p=177, consulté le 2026-12-03).",
  "The docs call their list indicative and name 14 countries; the site announces more than 20. Cote d'Ivoire: Djamo is described for collection only.":
    "La documentation dit sa liste indicative et nomme 14 pays ; le site en annonce plus de 20. Côte d’Ivoire : Djamo est décrit pour l’encaissement seulement.",
  "Senegal: the docs list Mixx by Yas under its former name, Free, and Expresso. Djamo is described for collection only.":
    "Sénégal : la documentation liste Mixx by Yas sous son ancien nom, Free, ainsi qu’Expresso. Djamo est décrit pour l’encaissement seulement.",
  "Mobile money collection and payouts through one API, with payment links and a hosted checkout. The docs warn that sandbox transactions may involve real money. No public rate table found.":
    "Encaissement et envoi par mobile money via une seule API, avec liens de paiement et page de paiement hébergée. La documentation prévient que les transactions du bac à sable peuvent engager de l’argent réel. Aucune grille de tarifs publique trouvée.",
  "Payin page: in under 72 hours. The pricing page says merchants ask for settlement at their own pace.":
    "Page d’encaissement : en moins de 72 heures. La page tarifs indique que le marchand demande ses reversements à son rythme.",
  "The docs describe a sandbox with test numbers, and warn that its transactions may involve real money. They do not say who can get access.":
    "La documentation décrit un bac à sable avec des numéros de test et prévient que ses transactions peuvent engager de l’argent réel. Elle ne dit pas qui peut y accéder.",
  "No rate table. Another page gives rates from 1%, without country or operator.":
    "Aucune grille de taux. Une autre page donne des taux à partir de 1 %, sans pays ni opérateur.",
  "The start button of the home page leads to the contact page.":
    "Le bouton pour commencer de la page d’accueil mène à la page de contact.",
  'Payment API aimed at SaaS businesses, with hosted checkout, direct payment and payment links for mobile money and cards.':
    "API de paiement destinée aux éditeurs SaaS, avec page de paiement hébergée, paiement direct et liens de paiement pour le mobile money et les cartes.",
  'Listed on the home page, not in the network catalogue of the docs. Currency from the public country catalogue of the API.':
    "Affiché sur la page d’accueil, absent du catalogue des réseaux de la documentation. Devise tirée du catalogue public des pays de l’API.",
  "Listed in the network catalogue of the docs, not on the home page.":
    "Présent dans le catalogue des réseaux de la documentation, absent de la page d’accueil.",
  "Applies to every payment method, even where the activity is legal in the country.":
    "S’applique à tous les moyens de paiement, même là où l’activité est autorisée dans le pays.",
  "Server IP address allowlisted before calling the payouts API":
    "Adresse IP du serveur à faire autoriser avant d’appeler l’API d’envoi",
  "Sports betting":
    "Paris sportifs",
  "Gambling, casinos and lotteries":
    "Jeux d’argent, casinos et loteries",
  "Sale or resale of VPN services":
    "Vente ou revente de services VPN",
  "Sale or resale of IPTV services":
    "Vente ou revente de services IPTV",
  "Networks and payouts listed in the pricing table of the merchant dashboard.":
    "Réseaux et reversements listés dans la grille tarifaire du tableau de bord marchand.",
  'Card taken from the home page.': 'Carte reprise de la page d’accueil.',
  "Unless stated otherwise, rates are those of the home page, for mobile money that of the cheapest method in the country. The page also states a fixed 100 FCFA without saying which rates it adds to. Check the rate on your account.":
    "Sauf mention, taux de la page d’accueil, celui du moyen le moins cher du pays pour le mobile money. La page cite aussi 100 FCFA fixes sans dire à quels taux ils s’ajoutent. Vérifiez le taux de votre compte.",
  "Mobile money: merchant dashboard, 2026-12-04, fees added to the amount. Home page: from 1.8%.":
    "Mobile money : tableau de bord, 04/12/2026, frais ajoutés au montant. Page d’accueil : dès 1,8 %.",
  "Merchant dashboard, 2026-12-04. Fees shown as added to the amount sent.":
    "Tableau de bord, 04/12/2026. Frais affichés comme ajoutés au montant envoyé.",
  "One API over third-party gateways, among them Wave, pawaPay, Paystack, CinetPay and Stripe, for mobile money and card payments. Fees are published. Its terms present it as a technical integration only, not as a payment institution.":
    "Une seule API au-dessus de passerelles tierces, dont Wave, pawaPay, Paystack, CinetPay et Stripe, pour les paiements par mobile money et par carte. Les tarifs sont publiés. Ses conditions le présentent comme une simple intégration technique, pas comme un établissement de paiement.",
  "Gateways listed: Wave, pawaPay, Paystack, PAL, PaiementPro, CinetPay.":
    "Passerelles indiquées : Wave, pawaPay, Paystack, PAL, PaiementPro, CinetPay.",
  "Gateways listed: pawaPay, PAL, PaiementPro, CinetPay. The page calls Mixx by Yas by its former name, Free.":
    "Passerelles indiquées : pawaPay, PAL, PaiementPro, CinetPay. La page désigne Mixx by Yas par son ancien nom, Free.",
  "Gateways listed: pawaPay, PAL, PaiementPro.":
    "Passerelles indiquées : pawaPay, PAL, PaiementPro.",
  "Gateways listed: PAL, PaiementPro, CinetPay. The page names the second network Togocel.":
    "Passerelles indiquées : PAL, PaiementPro, CinetPay. La page nomme le second réseau Togocel.",
  "Gateways listed: PAL, PaiementPro, CinetPay. The page names the second network Mobicash.":
    "Passerelles indiquées : PAL, PaiementPro, CinetPay. La page nomme le second réseau Mobicash.",
  "Gateways listed: PAL, PaiementPro, CinetPay. The page also lists Mobicash.":
    "Passerelles indiquées : PAL, PaiementPro, CinetPay. La page cite aussi Mobicash.",
  "Gateways listed: pawaPay.":
    "Passerelles indiquées : pawaPay.",
  "Gateways listed: Paystack. The page calls Telecel Cash by its former name, Vodafone Cash.":
    "Passerelles indiquées : Paystack. La page désigne Telecel Cash par son ancien nom, Vodafone Cash.",
  "Gateways listed: Paystack. The page names no network.":
    "Passerelles indiquées : Paystack. La page ne nomme aucun réseau.",
  "Gateways listed: pawaPay, CinetPay. The page also lists Orange and M-Pesa for this country.":
    "Passerelles indiquées : pawaPay, CinetPay. La page cite aussi Orange et M-Pesa pour ce pays.",
  "Gateways listed: PaiementPro, CinetPay.":
    "Passerelles indiquées : PaiementPro, CinetPay.",
  "Gateways listed: PaiementPro.":
    "Passerelles indiquées : PaiementPro.",
  "Wave":
    "Wave",
  "pawaPay":
    "pawaPay",
  "Paystack":
    "Paystack",
  "PAL":
    "PAL",
  "PaiementPro":
    "PaiementPro",
  "CinetPay":
    "CinetPay",
  "Gateway rate plus GeniusPay's 1% + 100 XOF, as totalled on the pricing page. A card rate through Stripe (6% + 100 XOF) is also announced, without a country; a Stripe guide on the same site gives 5% (https://geniuspay.ci/academy/stripe-guide).":
    "Taux de la passerelle plus les 1 % + 100 F de GeniusPay, selon le total affiché sur la page des tarifs. Un prix par carte via Stripe (6 % + 100 F) est aussi annoncé, sans pays précisé ; un guide Stripe du même site donne 5 % (https://geniuspay.ci/academy/stripe-guide).",
  "Gateway rate plus GeniusPay's 1% + 100 XOF; the pricing page gives this total as approximate.":
    "Taux de la passerelle plus les 1 % + 100 F de GeniusPay ; la page des tarifs donne ce total comme approximatif.",
  "Adults running a lawful commercial activity.":
    "Personnes majeures exerçant une activité commerciale licite.",
  "Cards only, through Stripe.":
    "Par carte uniquement, via Stripe.",
  "Unauthorised gambling":
    "Jeux d’argent non autorisés",
  "Counterfeit or stolen goods":
    "Produits contrefaits ou volés",
  "Pornography, weapons or drugs":
    "Pornographie, armes ou drogues",
  "Money laundering or terrorist financing":
    "Blanchiment d’argent ou financement du terrorisme",
  "Ponzi schemes and similar fraud":
    "Pyramides de Ponzi et fraudes similaires",
  "Gateways listed: pawaPay. The API reference does not list this country in its pawaPay table as of 2026-12-05.":
    "Passerelles indiquées : pawaPay. La documentation de l’API ne liste pas ce pays dans son tableau pawaPay au 05/12/2026.",
  "Gateways listed: pawaPay. The page calls Mixx by Yas by its former name, Tigo Pesa. The API reference does not list this country in its pawaPay table as of 2026-12-05.":
    "Passerelles indiquées : pawaPay. La page désigne Mixx by Yas par son ancien nom, Tigo Pesa. La documentation de l’API ne liste pas ce pays dans son tableau pawaPay au 05/12/2026.",
  "Announced as instant, around the clock. The pricing page calls withdrawals free; the terms say the operators charge withdrawal fees and GeniusPay takes no commission on them.":
    "Annoncé comme instantané, 24 h/24 et 7 j/7. La page des tarifs dit les retraits gratuits ; les conditions disent que les opérateurs facturent des frais de retrait, sans commission pour GeniusPay.",
  "As listed by GeniusPay. Nothing found for Spring Boot on Maven Central on 2026-12-05; its page says to install it locally.":
    "Liste donnée par GeniusPay. Rien trouvé pour Spring Boot sur Maven Central au 05/12/2026 ; sa page demande de l’installer en local.",
  "Application form, with supervised access to production. The documentation describes account creation as free with immediate activation.":
    "Formulaire de candidature, avec un accès à la production supervisé. La documentation présente la création de compte comme gratuite, avec activation immédiate.",
  "Activities that are illegal, fraudulent or contrary to public order":
    "Activités illégales, frauduleuses ou contraires à l’ordre public",
  "Gateway rate plus GeniusPay's 1% + 100 XOF. The pricing page lists this country for Paystack, but its detailed table labels these rows Côte d'Ivoire.":
    "Taux de la passerelle plus les 1 % + 100 F de GeniusPay. La page des tarifs liste ce pays pour Paystack, mais son tableau détaillé rattache ces lignes à la Côte d’Ivoire.",
  'Withdrawals are made on request. The pages read do not say who holds the money.':
    'Les retraits se font sur demande. Les pages lues ne disent pas qui garde l’argent.',

  "Payment links, QR code, online shop and invoices for self-employed sellers and companies":
    "Liens de paiement, QR code, boutique en ligne et factures pour les vendeurs indépendants et les entreprises",
  "Wave, Orange Money, MTN MoMo, Moov Money, Djamo and Visa or Mastercard cards, as listed on the pricing page. The terms list other networks (Free Money, T-Money, Flooz, Airtel Money) without a country.":
    "Wave, Orange Money, MTN MoMo, Moov Money, Djamo et cartes Visa ou Mastercard, selon la page des tarifs. Les conditions citent d’autres réseaux (Free Money, T-Money, Flooz, Airtel Money) sans préciser de pays.",
  "Named among the countries where an account can be opened. Networks and rates for this country were not read.":
    "Cité parmi les pays où l’on peut ouvrir un compte. Réseaux et tarifs de ce pays non relevés.",
  "The pricing page says mobile money payment is not yet open in this country.":
    "La page des tarifs indique que le paiement par mobile money n’est pas encore ouvert dans ce pays.",
  "Listed in the terms and on the pricing page, not on the home page. Networks and rates for this country were not read.":
    "Cité dans les conditions et sur la page des tarifs, pas sur l’accueil. Réseaux et tarifs de ce pays non relevés.",
  "Free":
    "Gratuit",
  "Visa and Mastercard, announced for every country.":
    "Visa et Mastercard, annoncées pour tous les pays.",
  "Transfer to a mobile money account, free, minimum 200 XOF. The terms of sale mention fees on withdrawals to mobile money or a bank account; the pricing page and the terms of use say transfers are free.":
    "Transfert vers un compte mobile money, gratuit, minimum 200 F. Les conditions de vente évoquent des frais sur les retraits vers mobile money ou compte bancaire ; la page des tarifs et les conditions d’utilisation disent les transferts gratuits.",
  "A payment becomes available on the balance 3 days after collection. The help centre adds that the team can adjust the delay according to the merchant's history, and the API documentation says a paid payment link credits the available balance directly.":
    "Un paiement devient disponible sur le solde 3 jours après l’encaissement. Le centre d’aide ajoute que l’équipe peut ajuster ce délai selon l’historique du marchand, et la documentation de l’API dit qu’un lien de paiement réglé crédite directement le solde disponible.",
  "Test mode without condition.":
    "Mode test sans condition.",
  "PHP, Node and Python libraries are marked as coming soon.":
    "Les bibliothèques PHP, Node et Python sont annoncées « bientôt ».",
  "The home page says an ID document and a selfie are enough for a self-employed seller. The terms and the help centre require a business verification (KYB) including the trade register for transfers, withdrawals and cards, with no exception for individuals. Whether a seller with no registration can withdraw is not stated.":
    "L’accueil dit qu’une pièce d’identité et un selfie suffisent à un vendeur indépendant. Les conditions et le centre d’aide exigent une vérification d’entreprise (KYB), registre du commerce compris, pour les transferts, retraits et cartes, sans exception pour les particuliers. Qu’un vendeur sans aucun enregistrement puisse retirer n’est pas écrit.",
  "Collected money lands on a Monniz balance, from which transfers are made. The terms say Monniz holds no funds and name no partner that does.":
    "L’argent encaissé arrive sur un solde Monniz, d’où partent les transferts. Les conditions disent que Monniz ne détient aucun fonds et ne nomment aucun partenaire qui le fait.",
  "Range of an API payment. Limits per verification level are said to be shown in the application, not published.":
    "Fourchette d’un paiement par l’API. Les plafonds par niveau de vérification seraient visibles dans l’application, ils ne sont pas publiés.",
  "Collecting, invoicing and quotes work before approval. The business verification includes the trade register; the home page says an ID and a selfie are enough for a self-employed seller.":
    "L’encaissement, les factures et les devis fonctionnent avant l’approbation. La vérification d’entreprise inclut le registre du commerce ; l’accueil dit qu’une pièce d’identité et un selfie suffisent à un vendeur indépendant.",
  "Valid ID card, passport or driving licence":
    "Carte d’identité, passeport ou permis de conduire en cours de validité",
  "Selfie holding the document":
    "Selfie en tenant la pièce",
  "Proof of address, sometimes asked":
    "Justificatif d’adresse, parfois demandé",
  "Trade register extract (RCCM) and tax identification number, for companies":
    "Extrait du registre du commerce (RCCM) et identifiant fiscal, pour les entreprises",
  "Municipal authorisation, depending on the activity":
    "Autorisation municipale, selon l’activité",
  "Business verification (KYB) approved before any transfer, withdrawal or virtual card":
    "Vérification d’entreprise (KYB) approuvée avant tout transfert, retrait ou carte virtuelle",
  "Sign-up is open and collecting works at once, but transfers, withdrawals and virtual cards stay blocked until a business verification (KYB) is approved, and it includes the trade register. The home page says an ID document and a selfie are enough for a self-employed seller.":
    "L’inscription est ouverte et l’encaissement fonctionne tout de suite, mais les transferts, retraits et cartes virtuelles restent bloqués tant qu’une vérification d’entreprise (KYB) n’est pas approuvée, registre du commerce compris. L’accueil dit qu’une pièce d’identité et un selfie suffisent à un vendeur indépendant.",
  "Payment aggregator letting merchants accept mobile money and card payments through an API, plugins and payment links.":
    "Agrégateur de paiement qui permet aux marchands d’accepter le mobile money et les cartes par une API, des extensions et des liens de paiement.",
  "Five networks for collection and payout, on the pricing page and in the documentation.":
    "Cinq réseaux pour l’encaissement et l’envoi, sur la page des tarifs et dans la documentation.",
  "Collection networks as listed on the pricing page; Celtiis payout appears only in the documentation, and a B-MO network is listed without a matching brand.":
    "Réseaux d’encaissement selon la page des tarifs ; l’envoi vers Celtiis n’apparaît que dans la documentation, et un réseau B-MO est cité sans marque correspondante.",
  "Togocom and Moov Togo, as listed on the pricing page and in the documentation.":
    "Togocom et Moov Togo, selon la page des tarifs et la documentation.",
  "Orange, Wave and Free Money, as listed on the pricing page and in the documentation.":
    "Orange, Wave et Free Money, selon la page des tarifs et la documentation.",
  "MTN, as listed on the pricing page and in the documentation. The sandbox mentions the XAF currency for this country.":
    "MTN, selon la page des tarifs et la documentation. Le bac à sable mentionne la devise XAF pour ce pays.",
  "The pricing page lists Orange, Wave and Moby Cash; the documentation lists Moov, Orange and Wave.":
    "La page des tarifs cite Orange, Wave et Moby Cash ; la documentation cite Moov, Orange et Wave.",
  "Documentation only: bank transfer collection and payout in naira. The home page, the pricing page and the footer do not list this country.":
    "Documentation seulement : encaissement et envoi par virement bancaire en nairas. L’accueil, la page des tarifs et le pied de page ne citent pas ce pays.",
  "Listed on the pricing page as the commission for the end customer; the terms say it is taken from whoever receives the funds first, then from the merchant's end customer. Tax treatment not stated.":
    "Présentée sur la page des tarifs comme la commission du client final ; les conditions disent qu’elle est prélevée sur celui qui reçoit d’abord les fonds, puis sur le client final du marchand. TVA non précisée.",
  "Visa and Mastercard, announced without a country. The documentation says card fees are paid by the customer.":
    "Visa et Mastercard, annoncées sans pays. La documentation dit que les frais de carte sont payés par le client.",
  "A separate line named SEND at 0.5% is listed without explanation.":
    "Une ligne distincte nommée SEND à 0,5 % est listée sans explication.",
  "Fee for sending the balance to a mobile money account.":
    "Frais pour envoyer le solde vers un compte mobile money.",
  "Announced as free in every country.":
    "Annoncé gratuit dans tous les pays.",
  "No prior configuration is required.":
    "Aucune configuration préalable n’est requise.",
  "The benefits page also announces Shopify and PrestaShop, with no matching documentation.":
    "La page des avantages annonce aussi Shopify et PrestaShop, sans documentation correspondante.",
  "No status page found: the /status address returns a not-found error.":
    "Aucune page de statut trouvée : l’adresse /status renvoie une erreur « introuvable ».",
  "The terms limit the services to those acting for a company or organisation, and the sign-up form requires a company name. The documentation says the platform is built for individuals, businesses and NGOs, and a separate Feex application is for individuals.":
    "Les conditions réservent les services à ceux qui agissent pour une entreprise ou une organisation, et le formulaire d’inscription exige un nom de société. La documentation dit la plateforme conçue pour les particuliers, les entreprises et les ONG, et une application Feex distincte est destinée aux particuliers.",
  "A successful payment credits the shop balance with the net amount after fees.":
    "Un paiement réussi crédite le solde de la boutique du montant net après frais.",
  "Collection limits, repeated on every country page, including Nigeria whose amounts are in naira.":
    "Limites d’encaissement, répétées sur chaque page pays, y compris le Nigeria dont les montants sont en nairas.",
  "Server IP address allowlisted before sending money in production":
    "Adresse IP du serveur autorisée avant tout envoi d’argent en production",
  "Activities contrary to the law":
    "Activités contraires à la loi",
  "Drugs, illegal, hateful or obscene items":
    "Drogues, objets illégaux, haineux ou obscènes",
  "Products with a high probability of fraud":
    "Produits à forte probabilité de fraude",
  "Financing of terrorism":
    "Financement du terrorisme",
  "Sports betting and games of chance":
    "Paris sportifs et jeux de hasard",
  "Unregulated or unlicensed credit":
    "Crédit non réglementé ou sans agrément",
  "The terms say the list is neither exhaustive nor limiting.":
    "Les conditions disent que la liste n’est ni exhaustive ni limitative.",
  "Listed as HUBCI; the pricing page names no operator.":
    "Affiché sous le nom HUBCI ; la page de tarifs ne nomme aucun opérateur.",
  "Card scheme fees are included in the rate (merchant agreement, clause 10.2).":
    "Les frais des réseaux de cartes sont inclus dans le taux (accord marchand, clause 10.2).",
  "The merchant agreement lets the merchant add the fees to its customers' prices (clause 10.5); it does not say who pays by default.":
    "L’accord marchand permet au marchand de répercuter les frais sur ses clients (clause 10.5) ; il ne dit pas qui paie par défaut.",
  "Transfer to another mobile money account.":
    "Transfert vers un autre compte mobile money.",
  "The pricing page lists this network as TOGOCOM; the documentation says Togocel. The operator's mobile money now trades as Mixx by Yas. The FAQ of the same page says 1.7% on every payment received, with no country.":
    "La page de tarifs nomme ce réseau TOGOCOM et la documentation Togocel. Le mobile money de l’opérateur s’appelle aujourd’hui Mixx by Yas. La FAQ de la même page indique 1,7 % sur chaque paiement reçu, sans pays.",
  "The pricing page lists this network as MOOV; the documentation says Moov Togo. The FAQ of the same page says 1.7% on every payment received, with no country.":
    "La page de tarifs nomme ce réseau MOOV et la documentation Moov Togo. La FAQ de la même page indique 1,7 % sur chaque paiement reçu, sans pays.",
  "Transfer to another mobile money account. The pricing page lists this network as TOGOCOM; the documentation says Togocel. The operator's mobile money now trades as Mixx by Yas.":
    "Transfert vers un autre compte mobile money. La page de tarifs nomme ce réseau TOGOCOM et la documentation Togocel. Le mobile money de l’opérateur s’appelle aujourd’hui Mixx by Yas.",
  "Transfer to another mobile money account. The pricing page lists this network as MOOV; the documentation says Moov Togo.":
    "Transfert vers un autre compte mobile money. La page de tarifs nomme ce réseau MOOV et la documentation Moov Togo.",
  "Transfer to another mobile money account. Listed as HUBCI; the pricing page names no operator.":
    "Transfert vers un autre compte mobile money. Affiché sous le nom HUBCI ; la page de tarifs ne nomme aucun opérateur.",
  "Networks as listed for payment requests in the documentation. MTN and Moov are priced on the pricing page; Celtiis has no rate there. Funds reach the QOS account within 48 hours according to one answer of the pricing page, 24 hours according to another.":
    "Réseaux tels que la documentation les liste pour les demandes de paiement. MTN et Moov sont chiffrés sur la page de tarifs ; Celtiis n’y a aucun taux. Les fonds arrivent sur le compte QOS sous 48 heures selon une réponse de la page de tarifs, 24 heures selon une autre.",
  "Networks as named by Qosic: TOGOCOM (Togocel in the documentation) and MOOV (Moov Togo). Shown here under the operators' current brands. No sandbox credentials are published for Togo.":
    "Réseaux tels que Qosic les nomme : TOGOCOM (Togocel dans la documentation) et MOOV (Moov Togo). Affichés ici sous les marques actuelles des opérateurs. Aucun identifiant de test n’est publié pour le Togo.",
  "The pricing page lists a single mobile money line named HUBCI and names no operator; the documentation names none for this country.":
    "La page de tarifs liste une seule ligne de mobile money nommée HUBCI et ne nomme aucun opérateur ; la documentation n’en nomme aucun pour ce pays.",
  "\"Free settlement within 48 hours\": the settlement reaches the QOS account, from which the merchant withdraws. Another answer of the same page says 24 hours.":
    "« Règlement gratuit dans les 48 heures » : le règlement arrive sur le compte QOS, d’où le marchand retire. Une autre réponse de la même page dit 24 heures.",
  "\"You will be settled within 24 hours after a successful payment\", with withdrawal to the registered account at any time after settlement. Contradicts the 48 hours stated elsewhere on the same page.":
    "« Vous serez réglé dans les 24 heures suivant un paiement réussi », avec retrait vers le compte enregistré à tout moment après le règlement. Contredit les 48 heures indiquées ailleurs sur la même page.",
  "QOS Integrated Center, a Cotonou company that runs QosPay: one API and checkout collect mobile money and card payments in Benin, Togo and Côte d'Ivoire onto a QOS balance, withdrawn on request, with refunds and USSD payments.":
    "QOS Integrated Center, société de Cotonou qui exploite QosPay : une API et un checkout encaissent le mobile money et les cartes au Bénin, au Togo et en Côte d’Ivoire sur un solde QOS, retiré sur demande, avec remboursements et paiements USSD.",
  "The docs publish test credentials for MTN and Moov in Benin only, none for Togo, and no payout test. The API key is taken from the dashboard after subscribing.":
    "La documentation publie des identifiants de test pour MTN et Moov au Bénin seulement, aucun pour le Togo, et aucun test de versement. La clé API se récupère dans le tableau de bord après abonnement.",
  "The documentation lists the fields of the callback and describes no signature, secret or control header.":
    "La documentation liste les champs du rappel et ne décrit aucune signature, aucun secret ni en-tête de contrôle.",
  "The PHP library is on the company GitHub, last updated in April 2023. A Python SDK is linked as a community project.":
    "La bibliothèque PHP est sur le GitHub de la société, mise à jour pour la dernière fois en avril 2023. Un SDK Python est présenté comme un projet communautaire.",
  "The footer link named status points to the transaction status page of the documentation, not to a service status page.":
    "Le lien « statut » du pied de page mène à la page de statut d’une transaction de la documentation, pas à une page d’état du service.",
  "Clause 14 says a 10% rolling reserve is held for 180 days \"where applicable\"; clause 7.1.26 states the same reserve without that condition.":
    "La clause 14 dit qu’une réserve glissante de 10 % est retenue 180 jours « le cas échéant » ; la clause 7.1.26 énonce la même réserve sans cette condition.",
  "\"Settlement to your QOS account\", then withdrawal to the registered account on request.":
    "« Règlement sur votre compte QOS », puis retrait vers le compte enregistré sur demande.",
  "The documentation still presents a WordPress and WooCommerce plugin, but WordPress.org closed it on 2025-12-03.":
    "La documentation présente toujours une extension WordPress et WooCommerce, mais WordPress.org l’a fermée le 03/12/2025.",
  "Two-factor authentication and a withdrawal authorisation activated by the support before withdrawing from the dashboard":
    "Double authentification et autorisation de retrait activée par le support avant de retirer depuis le tableau de bord",
  "Free Money, a network without its own brand entry in the directory.":
    "Free Money, un réseau sans fiche de marque dans l’annuaire.",
  "Also Amana, Nita and Zamani, networks without their own brand entry in the directory.":
    "Aussi Amana, Nita et Zamani, des réseaux sans fiche de marque dans l’annuaire.",
  "Excluding VAT. The merchant pays by default; the fee bearer can be changed per payment link or per call.":
    "Hors taxe. Le marchand paie par défaut ; le payeur des frais peut être changé par lien de paiement ou par appel.",
  "Excluding VAT. Fees are taken from the balance at each payout according to the documentation, while the terms say they are billed monthly.":
    "Hors taxe. Les frais sont prélevés sur le solde à chaque versement d’après la documentation, alors que les conditions disent qu’ils sont facturés chaque mois.",
  "Excluding VAT. The merchant pays by default; the fee bearer can be changed per payment link or per call. Free Money, a network without its own brand entry in the directory.":
    "Hors taxe. Le marchand paie par défaut ; le payeur des frais peut être changé par lien de paiement ou par appel. Free Money, un réseau sans fiche de marque dans l’annuaire.",
  "Excluding VAT. Fees are taken from the balance at each payout according to the documentation, while the terms say they are billed monthly. Free Money, a network without its own brand entry in the directory.":
    "Hors taxe. Les frais sont prélevés sur le solde à chaque versement d’après la documentation, alors que les conditions disent qu’ils sont facturés chaque mois. Free Money, un réseau sans fiche de marque dans l’annuaire.",
  "Collection and payout are open, with the rate shown as on request. The network named T-Money on the site is shown here under its current brand, Mixx by Yas.":
    "La collecte et le versement sont ouverts, avec un taux affiché « sur demande ». Le réseau nommé T-Money sur le site est affiché ici sous sa marque actuelle, Mixx by Yas.",
  "Payout only on the coverage table; no rate shown.":
    "Versement seulement dans le tableau de couverture ; aucun taux affiché.",
  "The currency guide lists two entries for this country, one in Congolese francs and one in US dollars.":
    "Le guide des devises liste deux entrées pour ce pays, l’une en francs congolais et l’autre en dollars américains.",
  "The catalogue lists the old code SLL; amounts are in current leones (SLE).":
    "Le catalogue liste l’ancien code SLL ; les montants sont en leones actuels (SLE).",
  "\"Règlement dès J+0 sur votre compte bancaire local\", then \"J+0 à J+1\" for mobile money, incoming bank transfers and GIM-UEMOA in the FAQ of the same page.":
    "« Règlement dès J+0 sur votre compte bancaire local », puis « J+0 à J+1 » pour le mobile money, les virements entrants et le GIM-UEMOA dans la FAQ de la même page.",
  "The same page also shows a counter named \"J+1 Règlement bancaire\", which contradicts J+0.":
    "La même page affiche aussi un compteur « J+1 Règlement bancaire », qui contredit J+0.",
  "Cards, from the FAQ of the collection page.":
    "Cartes, d’après la FAQ de la page d’encaissement.",
  "Abidjan business finance platform. One API collects mobile money in 11 countries and pays out in 12, with refunds on mobile money, bulk payouts and e-commerce plugins; cards and international transfers are on quote. It says its BCEAO licence application is in preparation.":
    "Plateforme de gestion financière pour entreprises, basée à Abidjan. Une API encaisse le mobile money dans 11 pays et verse dans 12, avec remboursements sur mobile money, versements en masse et extensions e-commerce ; les cartes et les virements internationaux sont sur devis. Elle indique que son dossier d’agrément BCEAO est en préparation.",
  "Test keys are generated from the sandbox dashboard. The site's own guide gives another address for the sandbox dashboard than the documentation.":
    "Les clés de test se génèrent depuis le tableau de bord du bac à sable. Le guide du site donne une autre adresse pour ce tableau de bord que la documentation.",
  "Webhooks are signed with HMAC-SHA256. Requests to the API itself carry no signature outside the sandbox.":
    "Les webhooks sont signés en HMAC-SHA256. Les requêtes vers l’API elle-même ne portent aucune signature en dehors du bac à sable.",
  "No SDK found on npm, Packagist or GitHub on 2026-12-07. The documentation points to the OpenAPI contract.":
    "Aucun SDK trouvé sur npm, Packagist ni GitHub au 07/12/2026. La documentation renvoie au contrat OpenAPI.",
  "The terms reserve access to legal entities registered in the UEMOA. The About page says the service is for companies and registered independents, and the documentation lists sole proprietor among the legal forms.":
    "Les conditions réservent l’accès aux personnes morales immatriculées dans l’UEMOA. La page À propos parle d’entreprises et d’indépendants immatriculés, et la documentation cite l’auto-entrepreneur parmi les formes juridiques.",
  "Trade register (RCCM)":
    "Registre du commerce (RCCM)",
  "Tax identifier":
    "Identifiant fiscal",
  "Identity document of the representative":
    "Pièce d’identité du représentant",
  "The collection page lists the RCCM, the tax certificate, the articles of association and the bank details instead.":
    "La page d’encaissement liste à la place le RCCM, l’attestation fiscale, les statuts et le RIB.",
  "48 working hours after the documents are sent.":
    "48 heures ouvrées après l’envoi des documents.",
  "The guide says money arrives in a Collection balance and is withdrawn from the Disbursement side. The collection page says JoonaPay does not take funds on deposit and credits the merchant's own bank account.":
    "Le guide dit que l’argent arrive dans un solde Collecte et se retire depuis le côté Décaissement. La page d’encaissement dit que JoonaPay ne prend pas les fonds en dépôt et crédite le compte bancaire du marchand.",
  "Downloaded from the JoonaPay site, with no dedicated page in the developer documentation. Wix and BigCommerce are marked pending approval.":
    "Téléchargeables sur le site de JoonaPay, sans page dédiée dans la documentation développeur. Wix et BigCommerce sont indiqués en attente d’agrément.",
  "Announced on the collection page for Wave, Orange Money and MTN; the API contract and the documentation describe no recurring debit.":
    "Annoncés sur la page d’encaissement pour Wave, Orange Money et MTN ; le contrat d’API et la documentation ne décrivent aucun prélèvement récurrent.",
  "A sufficient payout balance for the country":
    "Un solde de versement suffisant pour le pays concerné",
  "Card payments and cryptocurrencies are accepted in every listed country; cryptocurrencies are not shown as a method. Methods are those buyers can use. The countries where sellers are paid are not published.":
    "Les paiements par carte et en cryptomonnaies sont acceptés dans tous les pays listés ; les cryptomonnaies ne sont pas affichées comme moyen. Ce sont les moyens utilisables par les acheteurs. Les pays où les vendeurs sont payés ne sont pas publiés.",
  "Flat commission taken from each sale, 15% up to 5,000 USD of sales and 10% above, custom rates from 15,000 USD. The same rate is published for every country and method. Tax treatment not stated.":
    "Commission fixe prélevée sur chaque vente : 15 % jusqu’à 5 000 USD de ventes et 10 % au-delà, tarifs sur mesure dès 15 000 USD. Le même taux est publié pour tous les pays et tous les moyens. Traitement de la TVA non précisé.",
  "Card payments and cryptocurrencies are accepted in every listed country; cryptocurrencies are not shown as a method. Methods are those buyers can use. The countries where sellers are paid are not published. Also LigdiCash, SankMoney, networks without their own entry in the directory.":
    "Les paiements par carte et en cryptomonnaies sont acceptés dans tous les pays listés ; les cryptomonnaies ne sont pas affichées comme moyen. Ce sont les moyens utilisables par les acheteurs. Les pays où les vendeurs sont payés ne sont pas publiés. Aussi LigdiCash, SankMoney, des réseaux sans fiche de marque dans l’annuaire.",
  "Card payments and cryptocurrencies are accepted in every listed country; cryptocurrencies are not shown as a method. Methods are those buyers can use. The countries where sellers are paid are not published. Also EU Mobile Money, networks without their own entry in the directory.":
    "Les paiements par carte et en cryptomonnaies sont acceptés dans tous les pays listés ; les cryptomonnaies ne sont pas affichées comme moyen. Ce sont les moyens utilisables par les acheteurs. Les pays où les vendeurs sont payés ne sont pas publiés. Aussi EU Mobile Money, des réseaux sans fiche de marque dans l’annuaire.",
  "Card payments and cryptocurrencies are accepted in every listed country; cryptocurrencies are not shown as a method. Methods are those buyers can use. The countries where sellers are paid are not published. Also Tigo Cash, networks without their own entry in the directory.":
    "Les paiements par carte et en cryptomonnaies sont acceptés dans tous les pays listés ; les cryptomonnaies ne sont pas affichées comme moyen. Ce sont les moyens utilisables par les acheteurs. Les pays où les vendeurs sont payés ne sont pas publiés. Aussi Tigo Cash, des réseaux sans fiche de marque dans l’annuaire.",
  "Card payments and cryptocurrencies are accepted in every listed country; cryptocurrencies are not shown as a method. Methods are those buyers can use. The countries where sellers are paid are not published. Also Amanata, Zamani Cash, MyNita, LigdiCash, networks without their own entry in the directory.":
    "Les paiements par carte et en cryptomonnaies sont acceptés dans tous les pays listés ; les cryptomonnaies ne sont pas affichées comme moyen. Ce sont les moyens utilisables par les acheteurs. Les pays où les vendeurs sont payés ne sont pas publiés. Aussi Amanata, Zamani Cash, MyNita, LigdiCash, des réseaux sans fiche de marque dans l’annuaire.",
  "Card payments and cryptocurrencies are accepted in every listed country; cryptocurrencies are not shown as a method. Methods are those buyers can use. The countries where sellers are paid are not published. Also Free Money, E-Money, networks without their own entry in the directory.":
    "Les paiements par carte et en cryptomonnaies sont acceptés dans tous les pays listés ; les cryptomonnaies ne sont pas affichées comme moyen. Ce sont les moyens utilisables par les acheteurs. Les pays où les vendeurs sont payés ne sont pas publiés. Aussi Free Money, E-Money, des réseaux sans fiche de marque dans l’annuaire.",
  "Card payments and cryptocurrencies are accepted in every listed country; cryptocurrencies are not shown as a method. Methods are those buyers can use. The countries where sellers are paid are not published. Also Zamtel Money, networks without their own entry in the directory.":
    "Les paiements par carte et en cryptomonnaies sont acceptés dans tous les pays listés ; les cryptomonnaies ne sont pas affichées comme moyen. Ce sont les moyens utilisables par les acheteurs. Les pays où les vendeurs sont payés ne sont pas publiés. Aussi Zamtel Money, des réseaux sans fiche de marque dans l’annuaire.",
  "The sales of a day are grouped and sent to the Axa Zara Wallet within 72 hours, counting from the date of the sale.":
    "Les ventes d’une journée sont regroupées et envoyées au portefeuille Axa Zara sous 72 heures, à compter de la date de la vente.",
  "Withdrawal to mobile money on request, usually approved within a few hours and at most 72 hours. Minimum withdrawal 1 USD. Needs identity verification.":
    "Retrait vers le mobile money sur demande, généralement approuvé en quelques heures et au plus en 72 heures. Retrait minimum : 1 USD. La vérification d’identité est nécessaire.",
  "The FAQ says payments typically arrive within 2 to 7 business days, depending on location and payment method. This contradicts the 72 hours stated on the pricing page, in the terms and in the help centre.":
    "La FAQ indique que les paiements arrivent généralement sous 2 à 7 jours ouvrés, selon le lieu et le moyen de paiement. Cela contredit les 72 heures indiquées sur la page de tarifs, dans les conditions et dans le centre d’aide.",
  "Platform for selling digital products by Axa Zara LLC (Delaware), which says it is neither a payment service provider nor a Merchant of Record. Buyers pay in 26 African countries; sellers are paid to a wallet and withdraw to mobile money. Individuals can sign up.":
    "Plateforme de vente de produits numériques d’Axa Zara LLC (Delaware), qui dit n’être ni un prestataire de paiement ni un Merchant of Record. Les acheteurs paient dans 26 pays africains ; les vendeurs sont payés sur un portefeuille et retirent vers le mobile money. Les particuliers peuvent s’inscrire.",
  "No test mode. The dashboard can send a test Pulse, a fake event with identifiers prefixed test_, and the docs advise using a test store.":
    "Aucun mode test. Le tableau de bord peut envoyer un Pulse de test, un événement factice dont les identifiants commencent par test_, et la documentation conseille d’utiliser une boutique de test.",
  "HMAC-SHA256 of the raw body, per-Pulse secret.":
    "HMAC-SHA256 du corps brut, secret propre à chaque Pulse.",
  "SDK support is announced as coming soon. The only official package is a node for the n8n automation tool.":
    "Le support de SDK est annoncé comme « bientôt disponible ». Le seul paquet officiel est un nœud pour l’outil d’automatisation n8n.",
  "The status page lists no component for payments, collection or withdrawal.":
    "La page d’état ne liste aucun composant pour les paiements, l’encaissement ou les retraits.",
  "The sign-up form asks for a name and an e-mail address, with no company field. A seller can list products before verification but cannot withdraw until it is done.":
    "Le formulaire d’inscription demande un nom et une adresse e-mail, sans champ société. Un vendeur peut mettre des produits en vente avant la vérification, mais ne peut pas retirer tant qu’elle n’est pas faite.",
  "Selfie":
    "Selfie",
  "Photo of the front of an ID document":
    "Photo du recto d’une pièce d’identité",
  "Photo of the back of an ID document":
    "Photo du verso d’une pièce d’identité",
  "Verification is processed within 24 hours at most.":
    "La vérification est traitée sous 24 heures au maximum.",
  "Earnings go to an Axa Zara Wallet, then are withdrawn to mobile money. The terms say Chariow is neither a payment service provider nor a Merchant of Record, and that payments run through licensed third-party providers, in partnership with MiMo Global Inc.":
    "Les gains vont sur un portefeuille Axa Zara, puis sont retirés vers le mobile money. Les conditions disent que Chariow n’est ni un prestataire de paiement ni un Merchant of Record, et que les paiements passent par des prestataires tiers agréés, en partenariat avec MiMo Global Inc.",
  "A local phone number linked to a partner mobile money operator in the seller's country":
    "Un numéro de téléphone local lié à un opérateur mobile money partenaire dans le pays du vendeur",
  "Identity verification with a selfie and an ID document":
    "Vérification d’identité avec un selfie et une pièce d’identité",
  "The help centre says Mobile Money is the only withdrawal method and that the countries are limited; the site FAQ says the opposite, with local and international bank accounts in more than 30 African countries.":
    "Le centre d’aide dit que le mobile money est le seul moyen de retrait et que les pays sont limités ; la FAQ du site dit l’inverse, avec des comptes bancaires locaux et internationaux dans plus de 30 pays africains.",
  "The operator's fee at cost plus 1% charged by PawaPay, excluding taxes. The merchant pays.":
    "Les frais de l’opérateur au prix coûtant plus 1 % prélevé par PawaPay, hors taxes. Le marchand paie.",
  "The operator's fee at cost plus 1% charged by PawaPay, excluding taxes. The merchant pays. Listed as available only in the Enterprise offer.":
    "Les frais de l’opérateur au prix coûtant plus 1 % prélevé par PawaPay, hors taxes. Le marchand paie. Indiqué comme disponible seulement dans l’offre Enterprise.",
  "Tiered by amount: a fixed part plus 1%: 0 KSH + 1% below 101 KSH; 5 KSH + 1% below 501 KSH; 10 KSH + 1% below 1,001 KSH; 15 KSH + 1% below 1,501 KSH; 20 KSH + 1% below 2,501 KSH; 25 KSH + 1% below 3,501 KSH; 34 KSH + 1% below 5,001 KSH; 42 KSH + 1% below 7,501 KSH; 48 KSH + 1% below 10,001 KSH; 57 KSH + 1% below 15,001 KSH; 62 KSH + 1% below 20,001 KSH; 67 KSH + 1% below 25,001 KSH; 72 KSH + 1% below 30,001 KSH; 83 KSH + 1% below 35,001 KSH; 99 KSH + 1% below 40,001 KSH; 103 KSH + 1% below 45,001 KSH; 108 KSH + 1% below 150,001 KSH.":
    "Barème par tranche de montant : une part fixe plus 1 % : 0 KSH + 1 % sous 101 KSH ; 5 KSH + 1 % sous 501 KSH ; 10 KSH + 1 % sous 1,001 KSH ; 15 KSH + 1 % sous 1,501 KSH ; 20 KSH + 1 % sous 2,501 KSH ; 25 KSH + 1 % sous 3,501 KSH ; 34 KSH + 1 % sous 5,001 KSH ; 42 KSH + 1 % sous 7,501 KSH ; 48 KSH + 1 % sous 10,001 KSH ; 57 KSH + 1 % sous 15,001 KSH ; 62 KSH + 1 % sous 20,001 KSH ; 67 KSH + 1 % sous 25,001 KSH ; 72 KSH + 1 % sous 30,001 KSH ; 83 KSH + 1 % sous 35,001 KSH ; 99 KSH + 1 % sous 40,001 KSH ; 103 KSH + 1 % sous 45,001 KSH ; 108 KSH + 1 % sous 150,001 KSH.",
  "Tiered by amount: a fixed part plus 1%: 0 KSH + 1% below 101 KSH; 5 KSH + 1% below 1,501 KSH; 9 KSH + 1% below 5,001 KSH; 11 KSH + 1% below 20,001 KSH; 13 KSH + 1% below 150,000 KSH.":
    "Barème par tranche de montant : une part fixe plus 1 % : 0 KSH + 1 % sous 101 KSH ; 5 KSH + 1 % sous 1,501 KSH ; 9 KSH + 1 % sous 5,001 KSH ; 11 KSH + 1 % sous 20,001 KSH ; 13 KSH + 1 % sous 150,000 KSH.",
  "The operator's fee at cost plus 1% charged by PawaPay, excluding taxes. The merchant pays. For microfinance merchants, a 1% operator fee is added to collections.":
    "Les frais de l’opérateur au prix coûtant plus 1 % prélevé par PawaPay, hors taxes. Le marchand paie. Pour les marchands de microfinance, 1 % de frais d’opérateur s’ajoute à l’encaissement.",
  "Tiered by amount: a fixed part plus 1%: 40 TZS + 1% below 2,000 TZS; 80 TZS + 1% below 4,000 TZS; 120 TZS + 1% below 5,000 TZS; 140 TZS + 1% below 10,000 TZS; 160 TZS + 1% below 20,000 TZS; 200 TZS + 1% above 20,000 TZS. For microfinance merchants, a 1% operator fee is added to collections.":
    "Barème par tranche de montant : une part fixe plus 1 % : 40 TZS + 1 % sous 2,000 TZS ; 80 TZS + 1 % sous 4,000 TZS ; 120 TZS + 1 % sous 5,000 TZS ; 140 TZS + 1 % sous 10,000 TZS ; 160 TZS + 1 % sous 20,000 TZS ; 200 TZS + 1 % au-dessus de 20,000 TZS. Pour les marchands de microfinance, 1 % de frais d’opérateur s’ajoute à l’encaissement.",
  "Tiered by amount: a fixed part plus 1%: 40 TZS + 1% below 2,000 TZS; 80 TZS + 1% below 4,000 TZS; 120 TZS + 1% below 5,000 TZS; 140 TZS + 1% below 10,000 TZS; 160 TZS + 1% below 20,000 TZS; 200 TZS + 1% above 20,000 TZS. Listed as available only in the Enterprise offer.":
    "Barème par tranche de montant : une part fixe plus 1 % : 40 TZS + 1 % sous 2,000 TZS ; 80 TZS + 1 % sous 4,000 TZS ; 120 TZS + 1 % sous 5,000 TZS ; 140 TZS + 1 % sous 10,000 TZS ; 160 TZS + 1 % sous 20,000 TZS ; 200 TZS + 1 % au-dessus de 20,000 TZS. Indiqué comme disponible seulement dans l’offre Enterprise.",
  "Tiered by amount: a fixed part plus 1%: 0 UGX + 1% below 500 UGX; 300 UGX + 1% below 60,000 UGX; 600 UGX + 1% below 500,000 UGX; 1,000 UGX + 1% below 1,000,000 UGX; 1,200 UGX + 1% above 1,000,000 UGX.":
    "Barème par tranche de montant : une part fixe plus 1 % : 0 UGX + 1 % sous 500 UGX ; 300 UGX + 1 % sous 60,000 UGX ; 600 UGX + 1 % sous 500,000 UGX ; 1,000 UGX + 1 % sous 1,000,000 UGX ; 1,200 UGX + 1 % au-dessus de 1,000,000 UGX.",
  "Tiered by amount: a fixed part plus 1%: 0 UGX + 1% below 499 UGX; 300 UGX + 1% below 60,000 UGX; 600 UGX + 1% below 500,000 UGX; 1,000 UGX + 1% above 500,001 UGX.":
    "Barème par tranche de montant : une part fixe plus 1 % : 0 UGX + 1 % sous 499 UGX ; 300 UGX + 1 % sous 60,000 UGX ; 600 UGX + 1 % sous 500,000 UGX ; 1,000 UGX + 1 % au-dessus de 500,001 UGX.",
  "Tiered by amount: a fixed part plus 1%: 0.5 ZMW + 1% below 150.01 ZMW; 1.0 ZMW + 1% below 500.01 ZMW; 1.5 ZMW + 1% below 1,000.01 ZMW; 2.8 ZMW + 1% below 3,000.01 ZMW; 4 ZMW + 1% below 5,000.01 ZMW; 5.5 ZMW + 1% above 5,000.01 ZMW.":
    "Barème par tranche de montant : une part fixe plus 1 % : 0.5 ZMW + 1 % sous 150.01 ZMW ; 1.0 ZMW + 1 % sous 500.01 ZMW ; 1.5 ZMW + 1 % sous 1,000.01 ZMW ; 2.8 ZMW + 1 % sous 3,000.01 ZMW ; 4 ZMW + 1 % sous 5,000.01 ZMW ; 5.5 ZMW + 1 % au-dessus de 5,000.01 ZMW.",
  "Tiered by amount: a fixed part plus 1%: 0.42 ZMW + 1% below 150.01 ZMW; 0.60 ZMW + 1% below 300.01 ZMW; 0.85 ZMW + 1% below 500.01 ZMW; 1.00 ZMW + 1% below 1,000.01 ZMW; 2.00 ZMW + 1% below 3,000.01 ZMW; 3.00 ZMW + 1% below 5,000.01 ZMW; 5.00 ZMW + 1% above 5,000.01 ZMW.":
    "Barème par tranche de montant : une part fixe plus 1 % : 0.42 ZMW + 1 % sous 150.01 ZMW ; 0.60 ZMW + 1 % sous 300.01 ZMW ; 0.85 ZMW + 1 % sous 500.01 ZMW ; 1.00 ZMW + 1 % sous 1,000.01 ZMW ; 2.00 ZMW + 1 % sous 3,000.01 ZMW ; 3.00 ZMW + 1 % sous 5,000.01 ZMW ; 5.00 ZMW + 1 % au-dessus de 5,000.01 ZMW.",
  "Orange is collection only: the disbursement column shows N/A.":
    "Orange est en encaissement seulement : la colonne versement indique N/A.",
  "A locally registered entity is required to go live in Ghana.":
    "Une entité enregistrée localement est nécessaire pour passer en production au Ghana.",
  "Orchestration model: the merchant holds its own accounts with local payment providers. No rate is published: contact sales.":
    "Modèle d’orchestration : le marchand détient ses propres comptes auprès des prestataires locaux. Aucun tarif publié : contacter les ventes.",
  "Orchestration model: the merchant holds its own accounts with local payment providers. Rates are listed as Enterprise.":
    "Modèle d’orchestration : le marchand détient ses propres comptes auprès des prestataires locaux. Les tarifs sont indiqués comme Enterprise.",
  "Orchestration model: the merchant holds its own accounts with local payment providers. Rates are listed as Enterprise, with a contact sales mention.":
    "Modèle d’orchestration : le marchand détient ses propres comptes auprès des prestataires locaux. Les tarifs sont indiqués comme Enterprise, avec une mention de contact des ventes.",
  "Listed in the markets table, with no rate and no orchestration status published.":
    "Listé dans le tableau des marchés, sans tarif ni statut d’orchestration publiés.",
  "Cross-border settlements are currently unavailable for Ethiopia. The documentation also lists CBE Birr, which the site does not.":
    "Les règlements transfrontaliers sont actuellement indisponibles pour l’Éthiopie. La documentation liste aussi CBE Birr, que le site ne cite pas.",
  "Cross-border settlements are currently unavailable for Malawi.":
    "Les règlements transfrontaliers sont actuellement indisponibles pour le Malawi.",
  "Cross-border settlements are currently unavailable for Mozambique.":
    "Les règlements transfrontaliers sont actuellement indisponibles pour le Mozambique.",
  "The collection rate of MTN is marked tiered, with no values shown.":
    "Le tarif d’encaissement de MTN est indiqué par tranches, sans valeurs affichées.",
  "Moov is priced and documented but absent from the markets table.":
    "Moov est chiffré et documenté mais absent du tableau des marchés.",
  "The documentation lists two entries for this country, one in Congolese francs and one in US dollars.":
    "La documentation liste deux entrées pour ce pays, l’une en francs congolais et l’autre en dollars américains.",
  "Orchestration model: the merchant holds its own accounts with local payment providers. No rate is published: contact sales. The currency is not stated by PawaPay: shown as the national currency.":
    "Modèle d’orchestration : le marchand détient ses propres comptes auprès des prestataires locaux. Aucun tarif publié : contacter les ventes. La devise n’est pas indiquée par PawaPay : affichée comme la monnaie nationale.",
  "Local settlement: T+6 working days from the request; cross-border: T+8.":
    "Règlement local : T+6 jours ouvrés depuis la demande ; transfrontalier : T+8.",
  "Local settlement: T+2 working days from the request; cross-border: T+4.":
    "Règlement local : T+2 jours ouvrés depuis la demande ; transfrontalier : T+4.",
  "Local settlement: T+8 working days from the request; cross-border: T+10.":
    "Règlement local : T+8 jours ouvrés depuis la demande ; transfrontalier : T+10.",
  "Local settlement: T+4 working days from the request; cross-border: T+6.":
    "Règlement local : T+4 jours ouvrés depuis la demande ; transfrontalier : T+6.",
  "Local settlement: T+3 working days from the request; cross-border: T+5.":
    "Règlement local : T+3 jours ouvrés depuis la demande ; transfrontalier : T+5.",
  "Local settlement: T+1 working days from the request; cross-border: T+3.":
    "Règlement local : T+1 jours ouvrés depuis la demande ; transfrontalier : T+3.",
  "Local settlement: T+3 working days from the request; cross-border: T+6.":
    "Règlement local : T+3 jours ouvrés depuis la demande ; transfrontalier : T+6.",
  "Local settlement: T+5 working days from the request; cross-border: T+7.":
    "Règlement local : T+5 jours ouvrés depuis la demande ; transfrontalier : T+7.",
  "Local settlement: T+1 working days from the request; cross-border: T+2.":
    "Règlement local : T+1 jours ouvrés depuis la demande ; transfrontalier : T+2.",
  "The FAQ of the plans page says local settlements take between T+2 and T+11 days. These bounds come from an older table that stays on the settlement timelines page.":
    "La FAQ de la page des offres dit que les règlements locaux prennent entre T+2 et T+11 jours. Ces bornes viennent d’un ancien tableau resté sur la page des délais de règlement.",
  "Mobile money payments API connected to the operators of 24 African countries: collections, payouts, refunds and cross-border settlement. UK-run, contract under English law. Aggregator, with orchestration in five countries where the merchant holds its own accounts.":
    "API de paiement mobile money connectée aux opérateurs de 24 pays africains : encaissements, versements, remboursements et règlement transfrontalier. Pilotée depuis le Royaume-Uni, contrat sous droit anglais. Agrégateur, avec orchestration dans cinq pays où le marchand détient ses propres comptes.",
  "Signing of callbacks is optional, based on RFC 9421.":
    "La signature des rappels est facultative, fondée sur la norme RFC 9421.",
  "No official SDK is cited by the documentation or published by the company on GitHub. The npm, PyPI and Packagist packages named pawapay belong to third parties.":
    "Aucun SDK officiel n’est cité par la documentation ni publié par la société sur GitHub. Les paquets npm, PyPI et Packagist nommés pawapay appartiennent à des tiers.",
  "Only legal persons can apply, including sole proprietors, partnerships and non-profit organisations.":
    "Seules les personnes morales peuvent faire une demande, y compris les entrepreneurs individuels, les sociétés de personnes et les organisations à but non lucratif.",
  "Review of the business verification (KYB) within one business day. The documents asked are not published.":
    "Examen de la vérification d’entreprise (KYB) sous un jour ouvré. Les documents demandés ne sont pas publiés.",
  "The terms say funds are held in the PawaPay wallet, then settled to the merchant, with one wallet per country. In the five orchestration countries funds settle directly to the merchant.":
    "Les conditions disent que les fonds sont conservés dans le portefeuille PawaPay puis réglés au marchand, avec un portefeuille par pays. Dans les cinq pays d’orchestration, les fonds sont réglés directement au marchand.",
  "No e-commerce plugin is published.":
    "Aucune extension e-commerce n’est publiée.",
  "Funds loaded in the PawaPay wallet before sending payouts":
    "Fonds chargés dans le portefeuille PawaPay avant d’envoyer des versements",
  "The API accepts payments between Djamo accounts only; Mobile Money is announced as coming soon.":
    "L’API n’accepte que les paiements entre comptes Djamo ; le Mobile Money est annoncé comme « bientôt ».",
  "Senegal is covered by the pricing page of the country, read from an archived copy of 2026-06-09 (not opened live).":
    "Le Sénégal est couvert par la page de tarifs du pays, lue sur une copie archivée du 09/06/2026 (non ouverte en direct).",
  "The page does not say who pays the fee or whether tax is included.":
    "La page ne dit pas qui paie les frais ni si la taxe est incluse.",
  "The Senegal page, read from an archived copy of 2026-06-09, shows the same figure.":
    "La page du Sénégal, lue sur une copie archivée du 09/06/2026, affiche le même chiffre.",
  "The collection page says a customer can pay a link from Wave, Orange Money, MTN, Moov or Djamo, while the API documentation accepts payments between Djamo accounts only. Not verified which networks work.":
    "La page encaissement indique qu’un client peut payer un lien depuis Wave, Orange Money, MTN, Moov ou Djamo, alors que la documentation de l’API n’accepte que les paiements entre comptes Djamo. Réseaux acceptés non vérifiés.",
  "The collection page says \"0 F Free QR code\" while this page prices collection by QR code at 1%. The page does not say which fee the 0 F refers to. The page does not say who pays the fee or whether tax is included.":
    "La page encaissement affiche « 0 F, QR code gratuit » alors que cette page facture l’encaissement par QR code à 1 %. La page ne précise pas à quel frais le 0 F se rapporte. La page ne dit pas qui paie les frais ni si la taxe est incluse.",
  "The collection page says a customer can pay a link from Wave, Orange Money, MTN, Moov or Djamo, while the API documentation accepts payments between Djamo accounts only. Not verified which networks work. The Senegal page, read from an archived copy of 2026-06-09, shows the same figure.":
    "La page encaissement indique qu’un client peut payer un lien depuis Wave, Orange Money, MTN, Moov ou Djamo, alors que la documentation de l’API n’accepte que les paiements entre comptes Djamo. Réseaux acceptés non vérifiés. La page du Sénégal, lue sur une copie archivée du 09/06/2026, affiche le même chiffre.",
  "The API accepts payments between Djamo accounts only; Mobile Money is announced as coming soon. The Senegal page, read from an archived copy of 2026-06-09, shows the same figure.":
    "L’API n’accepte que les paiements entre comptes Djamo ; le Mobile Money est annoncé comme « bientôt ». La page du Sénégal, lue sur une copie archivée du 09/06/2026, affiche le même chiffre.",
  "The page says every payment received is credited instantly. The money stays in the business account at Djamo; no page lists a delay or a minimum to withdraw it to a bank.":
    "La page indique que chaque paiement reçu est crédité instantanément. L’argent reste sur le compte business chez Djamo ; aucune page ne donne de délai ni de minimum pour le retirer vers une banque.",
  "Payment wallet. DJAMO Côte d'Ivoire and DJAMO Sénégal are listed as payment institutions in the UMOA. Djamo Business collects by QR code, payment link and a REST API into a Djamo balance; the API takes payments between Djamo accounts only and is open to selected partners.":
    "Portefeuille de paiement. DJAMO Côte d’Ivoire et DJAMO Sénégal figurent comme établissements de paiement dans l’UMOA. Djamo Business encaisse par QR code, lien de paiement et une API REST sur un solde Djamo ; l’API n’accepte que les paiements entre comptes Djamo et est ouverte à des partenaires sélectionnés.",
  "Access is given to selected partners: staging credentials are sent after the company documents are reviewed and a contract is signed (onboarding guide). Staging and production exist for each country.":
    "L’accès est accordé à des partenaires sélectionnés : les identifiants de test sont envoyés après examen des documents de l’entreprise et signature d’un contrat (guide d’accès). Un environnement de test et un de production existent pour chaque pays.",
  "The documentation gives REST calls and a demo repository; no SDK is listed.":
    "La documentation donne des appels REST et un dépôt de démonstration ; aucun SDK n’est listé.",
  "A business account is opened online, after creating a personal Djamo account. API access is separate: a request by e-mail, documents and a signed contract; the documentation says it is given to selected partners.":
    "Un compte business s’ouvre en ligne, après la création d’un compte Djamo personnel. L’accès à l’API est distinct : demande par e-mail, documents et contrat signé ; la documentation indique qu’il est accordé à des partenaires sélectionnés.",
  "Sole proprietors are accepted next to registered companies, NGOs and associations. The legal representative must be present at sign-up.":
    "Les entrepreneurs individuels sont acceptés avec les sociétés immatriculées, les ONG et les associations. Le représentant légal doit être présent à l’inscription.",
  "Company registration certificate (RCCM)":
    "Certificat d’immatriculation de l’entreprise (RCCM)",
  "Tax registration certificate (DFE)":
    "Attestation d’immatriculation fiscale (DFE)",
  "Proof of address dated within the last 6 months":
    "Justificatif de domicile de moins de 6 mois",
  "\"Verified within 24h\" for the account; the API onboarding guide says the team replies within one business day.":
    "« Vérifié sous 24 h » pour le compte ; le guide d’accès à l’API indique une réponse de l’équipe sous un jour ouvré.",
  "Collected money is credited to the business account at Djamo.":
    "L’argent encaissé est crédité sur le compte business chez Djamo.",
  "Receiving limit of 200,000,000 FCFA for the API. The FAQ gives the same figure as the maximum transfer, while the API page says 5,000 to 500,000 F per transfer with a cumulative cap of 200,000,000 F.":
    "Limite de réception de 200 000 000 FCFA pour l’API. La FAQ donne le même chiffre comme maximum de virement, alors que la page de l’API indique de 5 000 à 500 000 F par virement avec un plafond cumulé de 200 000 000 F.",
  "No e-commerce plugin is listed on the site or in the documentation.":
    "Aucun plugin e-commerce n’est listé sur le site ni dans la documentation.",
  "QR code":
    "Code QR",
  "Payment link":
    "Lien de paiement",
  "API":
    "API",
  "API transfer, single or mass":
    "Virement par API, unique ou de masse",
};
