/** Display labels for the codes used in data files. */
export const FAMILY_LABELS: Record<string, string> = {
  switch: 'Interbank switch',
  acquirer: 'Acquiring bank',
  operator_api: 'Mobile money operator API',
  wallet: 'Wallet',
  aggregator: 'Aggregator',
  orchestrator: 'Orchestrator',
  merchant_of_record: 'Merchant of record',
};

export const METHOD_LABELS: Record<string, string> = {
  card: 'Card',
  mobile_money: 'Mobile money',
  wallet: 'Wallet',
  bank_transfer: 'Bank transfer',
  ussd: 'USSD',
  qr: 'QR code',
  virtual_account: 'Virtual account',
  direct_debit: 'Direct debit',
  cash: 'Cash',
  apple_pay: 'Apple Pay',
  google_pay: 'Google Pay',
};

export const DIRECTION_LABELS: Record<string, string> = {
  collection: 'Collection',
  payout: 'Payout',
  withdrawal: 'Withdrawal',
  refund: 'Refund',
  chargeback: 'Chargeback',
  fx: 'Currency conversion',
  subscription: 'Subscription',
  setup: 'Setup',
};

export const SOURCE_LABELS: Record<string, string> = {
  regulator_register: 'Regulator register',
  official_page: 'Official page',
  official_docs: 'Official docs',
  press: 'Press',
  integrator_evidence: 'Integrator evidence',
  third_party: 'Third-party source',
};

export const SANDBOX_LABELS: Record<string, string> = {
  self_serve: 'Free, self-serve',
  after_kyc: 'After account verification',
  none: 'No test mode',
};

export const SIGNATURE_LABELS: Record<string, string> = {
  hmac: 'Signed (HMAC)',
  asymmetric: 'Signed (public key)',
  shared_secret: 'Shared secret in a header',
  ip_allowlist: 'IP allowlist only',
  none: 'Not signed',
};

export const LICENCE_LABELS: Record<string, string> = {
  payment_institution: 'Payment institution',
  e_money_institution: 'E-money institution',
  bank: 'Bank',
  payment_service_provider: 'Payment service provider',
  mobile_money_operator: 'Mobile money operator',
  switch: 'Switch',
  other: 'Other',
};
