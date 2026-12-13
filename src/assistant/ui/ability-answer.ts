import type { HeroProvider } from '../../lib/hero-types';
import type { MethodChoice } from '../../lib/offer-types';
import type { Aspect } from '../model-types';
import type { ConditionId } from '../types';
import { listLabel } from './format';
import { countriesOf, countryName, includesMethod, methodLabel, methodList, paragraph, sheetLink, whereLabel } from './free-answer-html';
import type { FreeContext, FreeQuestion } from './free-answer-types';
import { methodsIn } from './named-fees';

const CONDITION_OF: Partial<Record<Aspect, ConditionId>> = {
  individuals: 'individuals',
  sandbox: 'sandbox',
  api_docs: 'public_docs',
  webhook: 'signed_webhook',
  sdk: 'official_sdk',
};

/** Aspects answered by what a service collects, and where. */
const COLLECTION: readonly Aspect[] = ['countries', 'methods', 'other'];

/** Payout statements quoted at most: the sheet carries them all. */
const DELAYS_SHOWN = 3;

/** What one sheet says about what was asked of its service, with a link to it. */
export function abilityHtml(context: FreeContext, question: FreeQuestion, service: HeroProvider, methods: readonly MethodChoice[]): string {
  const aspect = question.reading.aspect ?? 'other';

  if (aspect === 'settlement') return delaysHtml(context, question, service) + sheetLink(context, service);

  const text = COLLECTION.includes(aspect) ? collection(context, question, service, methods) : [condition(context, question, service, aspect)];

  return text.map(paragraph).join('') + sheetLink(context, service);
}

function collection(context: FreeContext, question: FreeQuestion, service: HeroProvider, methods: readonly MethodChoice[]): string[] {
  const { strings } = context;
  const aspect = question.reading.aspect ?? 'other';
  const { said, known } = question;

  if (methods.length > 0) return methods.map((method) => takes(context, service, method, known.country));

  // "In which countries" asks for them all, whatever country was said earlier.
  const code = aspect === 'methods' ? known.country : said.country;

  if (code !== null) {
    const here = methodsIn(service, code);
    const where = whereLabel(context, code);

    return [here.length === 0 ? strings.notListed(service.name, where) : strings.works(service.name, where, methodList(context, here))];
  }

  const countries = countriesOf(service);

  if (aspect === 'countries') return [strings.countries(service.name, listLabel(context.payload.numbers, countries.map((entry) => countryName(context, entry))))];
  if (aspect === 'methods') return [strings.methods(service.name, methodList(context, countries.flatMap((entry) => methodsIn(service, entry))))];

  return [strings.unknown];
}

function takes(context: FreeContext, service: HeroProvider, method: MethodChoice, code: string | null): string {
  const { strings } = context;
  if (code !== null && !countriesOf(service).includes(code)) return strings.notListed(service.name, whereLabel(context, code));

  const own = (code === null ? countriesOf(service) : [code]).flatMap((entry) => methodsIn(service, entry));

  return strings.takes(service.name, methodLabel(context, method), code === null ? '' : whereLabel(context, code), includesMethod(own, method));
}

function condition(context: FreeContext, question: FreeQuestion, service: HeroProvider, aspect: Aspect): string {
  const { strings } = context;
  if (aspect === 'licence') return licenceText(context, service);

  const id = CONDITION_OF[aspect];
  if (id === undefined) return strings.seeSheet(service.name);

  const sheet = context.payload.services.find((entry) => entry.slug === service.slug);
  const code = question.known.country;
  const here = code === null ? undefined : sheet?.answers[code];
  const answers = (here === undefined ? Object.values(sheet?.answers ?? {}) : [here]).map((entry) => entry[id]);

  if (answers.some((answer) => answer !== answers[0])) return strings.varies(service.name);

  return strings.condition(service.name, id, answers[0] ?? 'unknown');
}

function licenceText(context: FreeContext, service: HeroProvider): string {
  if (service.licences.length === 0) return context.strings.noLicence(service.name);

  return context.strings.licence(service.name, listLabel(context.payload.numbers, service.licences.map((licence) => `${licence.regulator} (${licence.countryName})`)));
}

/** Payout delays are quoted as the sheet words them: a yes or a no would lose the steps. */
function delaysHtml(context: FreeContext, question: FreeQuestion, service: HeroProvider): string {
  const code = question.known.country;
  const all = context.payload.delays[service.slug] ?? [];
  const here = all.filter((delay) => delay.country === undefined || delay.country === code);
  const texts = [...new Set((code === null || here.length === 0 ? all : here).map((delay) => delay.text))];

  if (texts.length === 0) return paragraph(context.strings.condition(service.name, 'automatic_settlement', 'unknown'));

  return paragraph(context.strings.delays(service.name)) + texts.slice(0, DELAYS_SHOWN).map(paragraph).join('');
}
