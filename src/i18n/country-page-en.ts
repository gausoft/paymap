import type { CountryPageStrings } from './country-page-types';

const PHRASES: Readonly<Record<string, string>> = {
  card: 'cards', mobile_money: 'mobile money', wallet: 'a mobile wallet', bank_transfer: 'bank transfers',
};

const count = (value: number): string => (value === 1 ? '1 provider' : `${value} providers`);

export const COUNTRY_PAGE_EN: CountryPageStrings = {
  allCountries: 'All countries',
  inCountry: (_code, name) => `in ${name}`,
  heading: (inCountry) => `Get paid online ${inCountry}`,
  title: (inCountry) => `Get paid online ${inCountry}: payment providers and fees · Paymap`,
  description: (providers, inCountry, methods) => `Compare ${providers} to get paid ${inCountry}: ${methods}, fees and whether individuals can sign up.`,
  intro: (value, methods) => `${value === 1 ? '1 provider lets' : `${value} providers let`} you collect there, with ${methods}.`,
  count,
  filter: (value) => (value === 1 ? 'See it in the list' : `Filter the ${value} providers`),
  pickHeading: 'With which method?',
  pickLabel: 'Payment method',
  card: 'Card',
  cardInline: 'cards',
  fees: (amount) => `Fee on ${amount}`,
  individuals: 'Individuals',
  individualsShort: 'Indiv.',
  yes: 'Yes',
  no: 'No',
  unpublished: 'Not published',
  vat: { included: 'incl. VAT', excluded: 'excl. VAT', unknown: 'VAT ?' },
  help: {
    title: 'How to read these fees',
    text: (date) => `Lowest published online rate of each provider, withdrawals excluded. VAT ?: the source does not say. *: the provider does not name the network. ?: not published or not verified. Checked on ${date}.`,
  },
  questions: {
    heading: 'Common questions',
    methodPhrase: (kind, name) => PHRASES[kind] ?? name,
    howTo: (method, inCountry) => `How to accept ${method} online ${inCountry}?`,
    howToAnswer: (providers, names) => `${providers}: ${names}.`,
    individuals: 'Can you get paid without a company?',
    individualsAnswer: (names) => `Yes, with ${names}. Conditions or limits may apply.`,
    licensed: (inCountry) => `Who holds a licence ${inCountry}?`,
    licensedAnswer: (names) => `A licence granted in the country is verified for ${names}.`,
  },
  download: 'Download the data',
  contribute: 'Report or add',
  currency: (code) => code,
  numbers: 'en-GB',
};
