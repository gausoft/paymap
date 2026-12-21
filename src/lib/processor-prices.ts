import type { ProviderStrings } from '../i18n/provider-types';
import { dataText } from '../i18n/data-text';
import type { Provider } from '../schema/provider';
import type { FoldedNote } from './folded-note-types';
import { methodKey } from './offer-match';
import type { Processor, ProcessorPrice, ProcessorPrices, ProcessorReach } from './processor-prices-types';
import { coverageView } from './site-coverage';
import { rateText } from './site-format';
import type { Lookups } from './site-types';

type Fee = Provider['fees'][number];

/** Anything a single price could not say: such a fee keeps the cards by country. */
const DETAILS = ['cap', 'minimum', 'band', 'starting_rate', 'payer', 'vat_included', 'restricted_to', 'card_origin'] as const;

/**
 * The prices by processor, or `null` when the fees need the cards by country. It fits fees that
 * only concern collection and change with the company that processes the payment, not with the
 * country: a range per country would then hide the one price each processor has.
 */
export function processorPrices(provider: Provider, lookups: Lookups, strings: ProviderStrings): ProcessorPrices | null {
  const fromAccount = provider.fees.some((fee) => provider.sources[fee.source]?.kind === 'integrator_evidence');

  if (fromAccount || !fits(provider.fees)) return null;

  const order = coverageView(provider).rows.map((row) => row.country);
  const names = [...new Set(provider.fees.map((fee) => fee.plan as string))];
  const lowest = (plan: string): number => Math.min(...provider.fees.filter((fee) => fee.plan === plan).map((fee) => fee.percent as number));

  const said = notesByProcessor(provider.fees);
  const own = (plan: string): string[] => [...said].filter(([, plans]) => plans.size === 1 && plans.has(plan)).map(([note]) => dataText(strings.locale, note));

  const processors = names
    .sort((a, b) => lowest(a) - lowest(b))
    .map((plan): Processor => ({
      name: dataText(strings.locale, plan),
      logo: lookups.marks.get(plan.toLowerCase()),
      prices: prices(provider.fees.filter((fee) => fee.plan === plan), order, strings),
      remarks: own(plan),
    }));

  return { processors, notes: notes(provider.fees.filter((fee) => fee.note !== undefined && (said.get(fee.note)?.size ?? 0) > 1), provider.fees.length, order, strings) };
}

function fits(fees: Fee[]): boolean {
  const plain = fees.every((fee) => fee.direction === 'collection' && fee.percent !== undefined && fee.plan_is_processor === true && fee.plan !== undefined && DETAILS.every((key) => fee[key] === undefined));
  const kinds = new Set(fees.map((fee) => `${fee.plan} ${fee.method.kind} ${fee.method.brand}`));
  const rates = new Set(fees.map((fee) => `${fee.plan} ${fee.method.kind} ${fee.method.brand} ${JSON.stringify([fee.percent, fee.fixed, fee.approximate])}`));

  return plain && kinds.size === rates.size && new Set(fees.map((fee) => fee.plan)).size > 1;
}

/** One entry per price of a processor, cheapest first, with every method and country it covers. */
function prices(fees: Fee[], order: string[], strings: ProviderStrings): ProcessorPrice[] {
  const groups = new Map<string, Fee[]>();

  for (const fee of [...fees].sort((a, b) => (a.percent as number) - (b.percent as number))) {
    const rate = `${fee.approximate === true ? '≈ ' : ''}${rateText(fee, strings)}`;
    const key = JSON.stringify([rate, fee.method.kind === 'card']);
    groups.set(key, [...(groups.get(key) ?? []), fee]);
  }

  return [...groups].map(([key, group]) => ({
    rate: (JSON.parse(key) as [string, boolean])[0],
    reach: reachOf(group, order),
  }));
}

/** Methods grouped by the exact countries they hold in, the widest first and unnamed ones last. */
function reachOf(fees: Fee[], order: string[]): ProcessorReach[] {
  const groups = new Map<string, ProcessorReach>();

  for (const [key, method] of new Map(fees.map((fee) => [methodKey(fee.method), fee.method]))) {
    const countries = ordered(fees.filter((fee) => methodKey(fee.method) === key).map((fee) => fee.country), order);
    const known = groups.get(countries.join());
    groups.set(countries.join(), { methods: [...(known?.methods ?? []), method], countries });
  }

  const unnamed = ({ methods }: ProcessorReach): number => Number(methods.every((method) => method.brand === undefined));

  return [...groups.values()].sort((a, b) => unnamed(a) - unnamed(b) || b.countries.length - a.countries.length);
}

/** Each note with the processors that carry it: one that concerns a single processor goes in its card. */
function notesByProcessor(fees: Fee[]): Map<string, Set<string>> {
  const found = new Map<string, Set<string>>();

  for (const { note, plan } of fees) {
    if (note !== undefined) found.set(note, (found.get(note) ?? new Set<string>()).add(plan as string));
  }

  return found;
}

function notes(fees: Fee[], total: number, order: string[], strings: ProviderStrings): FoldedNote[] {
  const carriers = new Map<string, Fee[]>();

  for (const fee of fees) {
    if (fee.note !== undefined) carriers.set(fee.note, [...(carriers.get(fee.note) ?? []), fee]);
  }

  return [...carriers].map(([note, group]) => {
    const text = dataText(strings.locale, note);

    return group.length === total ? { text } : { text, about: [...new Set(group.map((fee) => dataText(strings.locale, fee.plan as string)))].join(', '), countries: ordered(group.map((fee) => fee.country), order) };
  });
}

/** Countries in the order of the coverage; one it lacks comes after. */
function ordered(countries: string[], order: string[]): string[] {
  const codes = [...new Set(countries)];

  return [...order.filter((code) => codes.includes(code)), ...codes.filter((code) => !order.includes(code))];
}
