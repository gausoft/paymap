import { methodsIn } from '../../lib/hero-select';
import { methodBadgeHtml } from '../../lib/method-badge';
import { flagUrl } from '../../lib/site-format';
import { formatAmount } from '../../lib/hero-format';
import type { Criteria, QuestionId } from '../types';
import type { ChoiceOption, RenderContext } from './chat-types';
import { escapeHtml } from './format';
import { visitorCountry } from './visitor-country';

/** Amounts offered for a typical sale, in the country's currency. Any other can be typed. */
const AMOUNTS = [2_000, 5_000, 10_000, 25_000, 50_000, 100_000] as const;

const ICON_SIZE = 30;

/** The choices of a question, for what is already known (methods depend on the country). */
export function optionsFor(context: RenderContext, question: QuestionId, criteria: Criteria): ChoiceOption[] {
  const { t, payload } = context;
  const { display } = payload;

  if (question === 'country') {
    const here = visitorCountry();
    const rank = (code: string): number => (code === here ? Infinity : payload.services.filter((service) => code in service.answers).length);
    const countries = [...display.countries].sort((one, other) => rank(other.code) - rank(one.code));

    return countries.map((country) => ({ value: country.code, label: country.name, icon: `<img src="${escapeHtml(flagUrl(country.code))}" alt="">` }));
  }

  if (question === 'methods') {
    return methodsIn(display, criteria.country ?? '').map((method) => ({ value: method.key, label: method.name, icon: methodBadgeHtml(method, ICON_SIZE) }));
  }

  if (question === 'amount') {
    const currency = display.countries.find((country) => country.code === criteria.country)?.currency ?? '';

    return AMOUNTS.map((amount) => ({ value: String(amount), label: formatAmount(amount, currency, payload.numbers), icon: '' }));
  }

  if (question === 'profile') {
    return [
      { value: 'individual', label: t.options.individual, icon: '' },
      { value: 'company', label: t.options.company, icon: '' },
    ];
  }

  return [
    { value: 'yes', label: t.options.important, icon: '' },
    { value: 'no', label: t.options.whatever, icon: '' },
  ];
}
