import type { Provider } from '../schema/provider';
import type { FeeSection } from './fee-sheet-types';
import type { FeeCardView, FeeLineView } from './fee-view-types';

type Method = Provider['coverage'][number]['methods'][number];

/** The mobile money operators a provider lists in each country, for one direction. */
export type Operators = ReadonlyMap<string, readonly Method[]>;

/** Operators come from the sourced coverage: money sent goes to the ones it can send to, any other fee to the ones it collects from. */
export function operatorsOf(provider: Provider, direction: FeeSection['direction']): Operators {
  const found = new Map<string, Method[]>();

  for (const entry of provider.coverage) {
    const offered = direction === 'payout' ? entry.payout === true : direction === 'collection' && entry.collection === true;
    const known = found.get(entry.country) ?? [];
    const named = offered ? entry.methods.filter((method) => method.kind === 'mobile_money' && method.brand !== undefined && !known.some(({ brand }) => brand === method.brand)) : [];
    found.set(entry.country, [...known, ...named]);
  }

  return found;
}

/**
 * A price published for "mobile money" names the operators the provider lists in that country:
 * one line each at an exact price, all on one line when the price is only the lowest one. It is
 * done once per card, on its first such line, and leaves out an operator with its own price.
 */
export function nameOperators(card: FeeCardView, operators: Operators): FeeCardView {
  const lines = card.blocks.flatMap((block) => block.lines);
  const target = lines.find(isUnnamed);
  const priced = new Set(lines.flatMap((line) => line.chips.flatMap((chip) => (chip.kind === 'method' ? [chip.method.brand] : []))));
  const named = (operators.get(card.country) ?? []).filter((method) => !priced.has(method.brand));

  if (target === undefined || named.length === 0) {
    return card;
  }

  return { ...card, blocks: card.blocks.map((block) => ({ ...block, lines: block.lines.flatMap((line) => (line === target ? spread(line, named) : [line])) })) };
}

function isUnnamed(line: FeeLineView): boolean {
  return line.chips.length === 1 && line.chips.every((chip) => chip.kind === 'method' && chip.method.kind === 'mobile_money' && chip.method.brand === undefined);
}

function spread(line: FeeLineView, methods: readonly Method[]): FeeLineView[] {
  const chips = methods.map((method) => ({ kind: 'method' as const, method }));

  return line.starting ? [{ ...line, chips }] : chips.map((chip) => ({ ...line, chips: [chip] }));
}
