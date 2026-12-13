import type { FreeAnswerStrings } from './free-answer-types';

const CONDITION: Readonly<Record<string, Readonly<Record<'yes' | 'no' | 'partial', string>>>> = {
  individuals: { yes: 'accepts individuals without a registered company', no: 'requires a registered company', partial: 'accepts individuals under conditions' },
  sandbox: { yes: 'offers a test mode', no: 'offers no test mode', partial: 'opens its test mode after the account is validated' },
  automatic_settlement: { yes: 'pays out automatically', no: 'pays out on request', partial: 'states different payout rules on different pages' },
  public_docs: { yes: 'publishes its technical documentation', no: 'publishes no technical documentation', partial: 'publishes partial documentation' },
  signed_webhook: { yes: 'signs its notifications (webhooks)', no: 'does not sign its notifications (webhooks)', partial: 'does not sign its notifications, but protects them another way (details on its sheet)' },
  official_sdk: { yes: 'publishes official SDKs (the languages are on its sheet)', no: 'publishes no official SDK', partial: 'publishes a partial SDK' },
};

const count = (n: number): string => `${n} verified ${n > 1 ? 'services collect' : 'service collects'}`;

export const FREE_ANSWER_EN: FreeAnswerStrings = {
  smallTalk: {
    greet: ['Hello! I help you choose a payment service in Africa: who collects where, by which methods and at what fees.', 'Tell me what you sell and in which country, or ask me a question.'],
    thank: ['You are welcome. Another question about online payments?'],
    bye: ['See you soon, and good sales!'],
    help: ['I answer from verified sheets about payment services in Africa. You can write for example:', '“I sell in Togo and my customers pay with Mixx”', '“CinetPay or FedaPay, which is cheaper in Benin?”', '“What is an aggregator?”'],
  },
  offTopic: 'I only answer questions about online payments in Africa: who can collect, where, at what price and on what terms.',
  unknown: 'Our sheets do not answer this question. They say what services publish: countries, payment methods, fees, terms.',
  unknownService: (name) => `I have no verified sheet for ${name}.`,
  whichCountry: 'In which country? Name it and I will answer.',
  list: (n, inCountry) => `${count(n)} ${inCountry}:`,
  noList: (inCountry) => `I have no verified sheet collecting ${inCountry}.`,
  countries: (name, countries) => `${name} collects in these countries: ${countries}.`,
  methods: (name, methods) => `${name} collects with: ${methods}.`,
  works: (name, inCountry, methods) => `${name} collects ${inCountry}: ${methods}.`,
  notListed: (name, inCountry) => `The ${name} sheet states no collection ${inCountry}.`,
  takes: (name, method, inCountry, yes) => {
    const place = inCountry === '' ? '' : ` ${inCountry}`;

    return yes ? `Yes, ${name} collects with ${method}${place}.` : `The ${name} sheet states no collection with ${method}${place}.`;
  },
  varies: (name) => `For ${name}, the answer depends on the country. Name it, or see its sheet.`,
  delays: (name) => `Here is what the ${name} sheet says about payouts:`,
  condition: (name, id, answer) => (answer === 'unknown' ? `The ${name} sheet does not say yet.` : `${name} ${CONDITION[id]?.[answer] ?? ''}.`),
  licence: (name, registers) => `According to its sheet, ${name} is listed here: ${registers}. The sheet may not cover every register.`,
  noLicence: (name) => `The ${name} sheet states no entry in an official register. That does not mean there is none.`,
  seeSheet: (name) => `The detail is on the ${name} sheet, with its source.`,
  price: (amount, inCountry) => `Published fees on ${amount} ${inCountry}:`,
  noRate: 'Rate not published',
  example: 'For example',
};
