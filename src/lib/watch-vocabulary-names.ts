import type { MethodKind } from './offer-types';

/**
 * Other names people use for a country of `data/reference/countries.json`, by ISO code. The dataset gives the
 * English and the French name; this adds spellings without accents, old names and usual short forms.
 * A name found here is recorded under the canonical label of its country.
 */
export const COUNTRY_ALIASES: Record<string, string[]> = {
  BF: ['Burkina'],
  CD: ['Democratic Republic of the Congo', 'Democratic Republic of Congo', 'DRC', 'RDC', 'Congo-Kinshasa', 'Congo Kinshasa', 'République démocratique du Congo', 'RD Congo', 'RDCongo'],
  CF: ['Centrafrique', 'République centrafricaine'],
  CG: ['Republic of the Congo', 'République du Congo', 'Congo-Brazzaville', 'Congo Brazzaville'],
  CI: ["Cote d'Ivoire", 'Ivory Coast', "République de Côte d'Ivoire"],
  CV: ['Cape Verde', 'Cap Vert', 'Cap-Vert'],
  EG: ['Egypte'],
  ER: ['Erythree'],
  ET: ['Ethiopie'],
  GM: ['The Gambia'],
  GQ: ['Guinée Équatoriale', 'Guinea Equatorial'],
  GW: ['Guinea Bissau', 'Guinée Bissau', 'Guinée-Bissau'],
  ST: ['Sao Tome and Principe', 'São Tomé et Príncipe', 'Sao Tomé et Principe', 'Sao Tome-et-Principe'],
  SZ: ['Swaziland'],
  TZ: ['United Republic of Tanzania'],
};

/** Names of a brand of `brands.json` that the brand's own record does not carry, by brand id. */
export const BRAND_ALIASES: Record<string, string[]> = {
  'mtn-momo': ['MTN Mobile Money', 'MTN Money'],
  mpesa: ['Mpesa'],
};

/**
 * Whole expressions for a kind of payment method, in English and French, reusing the identifiers of
 * `METHOD_KINDS` as labels. A single everyday word ("card", "transfer", "cash", "free") is never listed:
 * only expressions that name the method. `wallet` is the brand-less e-wallet; brands have their own names.
 */
export const GENERIC_METHODS: Record<MethodKind, string[]> = {
  card: ['bank card', 'bank cards', 'credit card', 'credit cards', 'debit card', 'debit cards', 'card payment', 'card payments', 'carte bancaire', 'cartes bancaires', 'carte de crédit', 'carte de débit', 'paiement par carte', 'paiements par carte'],
  mobile_money: ['mobile money'],
  wallet: ['digital wallet', 'mobile wallet', 'e-wallet', 'portefeuille électronique', 'portefeuille mobile', 'portefeuille numérique'],
  bank_transfer: ['bank transfer', 'bank transfers', 'wire transfer', 'wire transfers', 'virement bancaire', 'virements bancaires'],
  ussd: ['USSD'],
  qr: ['QR code', 'QR codes', 'code QR', 'codes QR'],
  virtual_account: ['virtual account', 'virtual accounts', 'compte virtuel', 'comptes virtuels'],
  direct_debit: ['direct debit', 'direct debits', 'prélèvement automatique', 'prélèvements automatiques', 'prélèvement bancaire'],
  cash: ['cash payment', 'cash payments', 'pay in cash', 'cash on delivery', 'paiement en espèces', 'paiements en espèces', 'paiement en cash'],
  apple_pay: ['Apple Pay'],
  google_pay: ['Google Pay'],
};
