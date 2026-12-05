import type { CountryPageStrings } from '../i18n/country-page-types';
import type { CountryService, CountryView } from './country-page-types';
import type { Question } from './country-questions-types';

/** Methods a country page asks about, most offered first. */
const METHOD_QUESTIONS = 2;

/** The questions a country page answers, from the same facts as its lists. A question without an answer is left out. */
export function countryQuestions(view: CountryView, strings: CountryPageStrings, inCountry: string): Question[] {
  const t = strings.questions;
  const list = new Intl.ListFormat(strings.numbers);
  const names = (services: readonly CountryService[]): string => list.format(services.map((service) => service.name));

  const methods = view.methods
    .filter((method) => method.named.length > 0)
    .slice(0, METHOD_QUESTIONS)
    .map((method) => ({ question: t.howTo(t.methodPhrase(method.key, method.name), inCountry), answer: strings.questions.howToAnswer(strings.count(method.named.length), names(method.named)) }));
  const individuals = view.services.filter((service) => service.individuals === true);
  const licensed = view.services.filter((service) => service.licensedHere);

  return [
    ...methods,
    ...(individuals.length === 0 ? [] : [{ question: t.individuals, answer: t.individualsAnswer(names(individuals)) }]),
    ...(licensed.length === 0 ? [] : [{ question: t.licensed(inCountry), answer: t.licensedAnswer(names(licensed)) }]),
  ];
}
