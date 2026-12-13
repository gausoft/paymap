import { FREE_ANSWER_EN } from '../../i18n/free-answer-en';
import { FREE_ANSWER_FR } from '../../i18n/free-answer-fr';
import { compact } from '../../search/parse-query';
import { abilityHtml } from './ability-answer';
import type { RenderContext } from './chat-types';
import { escapeHtml } from './format';
import { countriesOf, link, otherThan, paragraph, sheetLink, whereLabel } from './free-answer-html';
import type { FreeAnswer, FreeContext, FreeQuestion } from './free-answer-types';
import { namedServices } from './named-services';
import { priceAnswer } from './price-answer';

/**
 * The answer to a question that is not a search for a service, written from the sheets and the
 * glossary only. `null` when the message is a search: the questions of the assistant then follow.
 */
export function freeAnswer(render: RenderContext, question: FreeQuestion): FreeAnswer | null {
  const context: FreeContext = { ...render, strings: render.locale === 'fr' ? FREE_ANSWER_FR : FREE_ANSWER_EN };
  const { strings } = context;
  const { reading, said, known } = question;

  switch (reading.intent) {
    case 'find':
      return null;
    case 'greet':
    case 'thank':
    case 'bye':
    case 'help':
      // A greeting that also states a country or a way to pay is a search.
      return saysNothing(said) ? answer(strings.smallTalk[reading.intent].map(paragraph).join('')) : null;
    case 'off_topic':
      return answer(paragraph(strings.offTopic));
    case 'unknown':
      return answer(paragraph(strings.unknown) + namedServices(reading.services, context.payload.display.providers).found.map((service) => sheetLink(context, service)).join(''));
    case 'define':
      return answer(definitions(context, reading.terms));
    case 'list':
      // A list filtered by a way to pay or a condition is a search.
      return said.methods.length > 0 || said.wanted.length > 0 ? null : listing(context, known.country);
    case 'price':
    case 'ability':
      return aboutServices(context, question);
  }
}

function saysNothing(said: FreeQuestion['said']): boolean {
  return said.country === null && said.methods.length === 0 && said.amount === null && said.wanted.length === 0;
}

function aboutServices(context: FreeContext, question: FreeQuestion): FreeAnswer | null {
  const { reading, said, known } = question;
  const { found, unknown } = namedServices(reading.services, context.payload.display.providers);
  const price = reading.intent === 'price';

  // "Combien coûte Wave" asks what paying with it costs: the search prices it across services.
  const [first = ''] = reading.services;
  const paidWith = reading.services.length === 1 && said.methods.some((method) => compact(method.brand ?? '') === compact(first));

  // With no service named, the search and its fee cards answer better.
  if (price && (reading.services.length === 0 || paidWith)) return null;

  const missing = unknown.map((name) => paragraph(context.strings.unknownService(name))).join('');

  if (found.length === 0) return answer(missing === '' ? paragraph(context.strings.unknown) : missing);

  // A way to pay the model also took for a service ("FedaPay accepte Wave") is not a subject.
  const others = found.filter((service) => !said.methods.some((method) => compact(method.brand ?? '') === compact(service.name)));
  const subjects = others.length === 0 ? found : others;

  if (price) {
    const priced = priceAnswer(context, question, subjects, otherThan(known.methods, subjects));

    return { ...priced, html: priced.html + missing };
  }

  const methods = otherThan(said.methods, subjects);

  return answer(subjects.map((service) => abilityHtml(context, question, service, methods)).join('') + missing);
}

function definitions(context: FreeContext, ids: readonly string[]): string {
  const terms = context.payload.terms.filter((term) => ids.includes(term.id));

  if (terms.length === 0) return paragraph(context.strings.unknown);

  return terms
    .map((term) => {
      const example = term.example === undefined ? '' : ` ${context.strings.example} : ${term.example}`;

      return `<p><b>${escapeHtml(term.name)}.</b> ${escapeHtml(term.definition + example)}</p>`;
    })
    .join('');
}

function listing(context: FreeContext, code: string | null): FreeAnswer {
  if (code === null) return { html: paragraph(context.strings.whichCountry), awaitsCountry: true };

  const where = whereLabel(context, code);
  const here = context.payload.display.providers.filter((provider) => countriesOf(provider).includes(code));

  if (here.length === 0) return answer(paragraph(context.strings.noList(where)));

  return answer(paragraph(context.strings.list(here.length, where)) + `<p>${here.map((provider) => link(provider.href, provider.name)).join(', ')}</p>`);
}

function answer(html: string): FreeAnswer {
  return { html, awaitsCountry: false };
}
