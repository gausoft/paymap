import type { HomeStrings } from './home-types';

export const HOME_EN: HomeStrings = {
  title: 'Paymap: every way to get paid online in Africa',
  description: 'Compare payment providers in Africa: fees, countries and account opening conditions. Every value links to its source.',
  hero: {
    lead: 'Every way to get paid online in Africa,',
    accent: 'in one place.',
    sub: 'Compare fees, countries covered and account opening conditions.',
    picker: {
      collect: 'I want to collect',
      in: 'in',
      changeMethod: 'Change the payment method',
      changeCountry: 'Change the country',
      payment: 'For a payment of',
      iAm: 'I am',
      profiles: { individual: 'an individual', company: 'a company' },
      edit: 'edit',
      amount: 'Amount',
      profile: 'I am',
      done: 'Apply',
      see: { one: 'See the provider', other: 'See the {n} providers' },
      partial: { one: 'See the provider that takes {k} of {t}', other: 'See the {n} providers that take {k} of {t}' },
      none: 'No provider for this choice',
      upTo: 'Up to {n} methods',
      licensed: '{regulator} licensed',
      index: 'Transparency index',
      outOf: 'of 6',
      short: 'Transparency',
      points: { docs: 'Documentation', sandbox: 'Test mode', webhooks: 'Webhooks', sdks: 'SDKs', pricing: 'Pricing', status: 'Status page' },
      levels: { yes: 'yes', partial: 'partly', no: 'not published' },
      feesOn: 'Fees on {amount}',
      noFees: 'No published pricing for this choice',
      kinds: {
        card: 'Card', mobile_money: 'Mobile money', wallet: 'Wallet', bank_transfer: 'Bank transfer',
        ussd: 'USSD', qr: 'QR code', virtual_account: 'Virtual account', direct_debit: 'Direct debit',
        cash: 'Cash', apple_pay: 'Apple Pay', google_pay: 'Google Pay',
      },
      numbers: 'en-GB',
    },
  },
  doors: {
    integrate: {
      eyebrow: 'To integrate',
      title: 'I integrate an API',
      text: 'Payment providers, aggregators, operator APIs. Docs, test mode, webhooks: all compared.',
      link: 'See the providers',
    },
    noCode: {
      eyebrow: 'To sell',
      title: 'I sell without code',
      text: 'Platforms that collect for you: payment links, shops, digital products.',
      link: 'See the platforms',
    },
  },
  providers: {
    title: 'Payment providers',
    all: 'See all',
  },
  countries: {
    title: 'By country',
    count: (providers) => (providers === 1 ? '1 provider' : `${providers} providers`),
  },
  method: {
    title: 'Every value has a source',
    steps: [
      { title: 'Someone proposes', text: 'A provider, a fee or a correction, with its source.' },
      { title: 'A check runs', text: 'Format, source and date, on every proposal.' },
      { title: 'A maintainer verifies', text: 'Read at its source, then published with its date.' },
    ],
    more: 'Our method',
  },
  contribute: {
    title: 'You know a provider?',
    text: 'Suggest it, or share how it went for you.',
    suggest: 'Suggest a provider',
    review: 'Share a review',
  },
};
