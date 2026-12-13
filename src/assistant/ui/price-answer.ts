import { formatAmount } from '../../lib/hero-format';
import type { HeroProvider } from '../../lib/hero-types';
import { methodKey } from '../../lib/offer-match';
import type { MethodChoice } from '../../lib/offer-types';
import { countriesOf, includesMethod, methodLabel, paragraph, sheetLink, whereLabel } from './free-answer-html';
import type { FreeAnswer, FreeContext, FreeQuestion } from './free-answer-types';
import { methodsIn, namedFeesHtml } from './named-fees';

/** Amount a fee is quoted on when the visitor gave none. */
const SAMPLE_AMOUNT = 10_000;

/** The fees of the services named, on the fee cards. */
export function priceAnswer(context: FreeContext, question: FreeQuestion, named: readonly HeroProvider[], asked: readonly MethodChoice[]): FreeAnswer {
  const { strings, payload } = context;
  const only = [...new Set(named.flatMap(countriesOf))];
  const code = question.said.country ?? question.known.country ?? (only.length === 1 ? only[0] : undefined);
  const country = payload.display.countries.find((entry) => entry.code === code);

  if (country === undefined) return { html: paragraph(strings.whichCountry), awaitsCountry: true };

  const given = question.known.amount;
  const money = given?.currency === country.currency ? given : { amount: SAMPLE_AMOUNT, currency: country.currency };
  const methods = asked.length > 0 ? asked : distinct(named.flatMap((service) => methodsIn(service, country.code)));
  const where = whereLabel(context, country.code);
  const taking = named.filter((service) => methods.some((method) => includesMethod(methodsIn(service, country.code), method)));
  const without = named.filter((service) => !taking.includes(service)).map((service) => paragraph(missingText(context, service, asked, where))).join('');
  const links = named.map((service) => sheetLink(context, service)).join('');

  if (taking.length === 0) return { html: without + links, awaitsCountry: false };

  const cards = namedFeesHtml(context, taking, { country: country.code, methods, money });
  const body = cards === '' ? paragraph(`${strings.noRate}.`) : paragraph(strings.price(formatAmount(money.amount, money.currency, payload.numbers), where)) + cards;

  return { html: body + without + links, awaitsCountry: false };
}

/** A method the sheet does not list is not a price it hides. */
function missingText(context: FreeContext, service: HeroProvider, asked: readonly MethodChoice[], where: string): string {
  const [method] = asked;

  return method === undefined ? context.strings.notListed(service.name, where) : context.strings.takes(service.name, methodLabel(context, method), where, false);
}

function distinct(methods: readonly MethodChoice[]): MethodChoice[] {
  return [...new Map(methods.map((method) => [methodKey(method), method])).values()];
}
