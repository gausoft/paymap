import type { ProviderStrings } from '../i18n/provider-types';
import { dataText } from '../i18n/data-text';
import type { Provider } from '../schema/provider';
import { FEE_DIRECTIONS } from '../schema/constants';
import { cheaper, feeCost } from './fee-cost';
import { sayNotesOnce } from './fee-notes';
import { uniformFees } from './fee-uniform';
import { methodKey } from './offer-match';
import { bandText, limitText, rateText } from './site-format';
import type { FeeBlock, FeeChip, FeeCost, FeeCountry, FeePriceLine, FeeSection } from './fee-sheet-types';
import type { Lookups } from './site-types';

type Fee = Provider['fees'][number];
type Origin = NonNullable<Fee['card_origin']>;

/** What the cards need besides the fees, and the monetary union every country shares. */
interface SheetContext {
  provider: Provider;
  lookups: Lookups;
  strings: ProviderStrings;
  union: string | undefined;
  /** The provider own brand goes without a chip only when it names a single method. */
  ownAlone: boolean;
}

/** Payer, VAT and note a whole group of fees shares; what is already said higher up is left out. */
interface Lift {
  payer: Fee['payer'];
  vat: boolean | undefined;
  note: string | undefined;
}

/** One fee before the methods at the same rate are put on one line. */
interface Entry {
  key: string;
  chip: FeeChip | null;
  /** Where a branded card or another method comes from, when the chip does not say it. */
  origin: Origin | undefined;
  rate: string;
  limits: string;
  sentences: string[];
  /** The sheet's own note of the fee, the last of `sentences`, or empty. */
  remark: string;
  cost: FeeCost;
  band: string;
  restriction: string | undefined;
  starting: boolean;
  tiered: boolean;
  /** The rate carries a band, a floor, a cap, "from", "about" or a restriction. */
  precise: boolean;
}

const NOTHING: Lift = { payer: undefined, vat: undefined, note: undefined };

/**
 * Fees by direction in the schema order, one card per country in coverage order. In a card,
 * each method has its own line, the lines of a same rate stay joined, and each plan
 * forms its own block. Whatever a direction or a country shares is said once, above.
 */
export function feeSections(provider: Provider, lookups: Lookups, strings: ProviderStrings): FeeSection[] {
  const sections: FeeSection[] = [];

  for (const direction of FEE_DIRECTIONS) {
    const fees = provider.fees.filter((fee) => fee.direction === direction);

    if (fees.length === 0) {
      continue;
    }

    const own = distinct(fees.filter((fee) => fee.method.brand === provider.slug).map((fee) => methodKey(fee.method)));
    const context: SheetContext = { provider, lookups, strings, union: sharedUnion(fees, lookups), ownAlone: own.length === 1 };
    const lift = directionLift(fees, provider);
    const plans = distinct(fees.map((fee) => fee.plan ?? null));
    const plan = plans.length === 1 ? (plans[0] ?? null) : null;
    const sharedFacts = [...(plan === null ? [] : [strings.fees.plan(dataText(strings.locale, plan))]), ...liftTexts({ ...lift, note: undefined }, context)];
    const sharedRemark = lift.note === undefined ? '' : dataText(strings.locale, lift.note);
    const shared = sentences([...sharedFacts, sharedRemark]);
    const cards = countryOrder(fees, provider).map((country) => countryCard(country, fees, { lift, single: plan !== null }, context));

    const uniform = uniformFees(fees, provider, cards.map((card) => card.country), strings);

    sections.push(sayNotesOnce({ direction, shared, sharedFacts, sharedRemark, groups: [], uniform, cards }));
  }

  return sections;
}

function sharedUnion(fees: Fee[], lookups: Lookups): string | undefined {
  const unions = distinct(fees.map((fee) => lookups.unions.get(fee.country)));

  return unions.length === 1 ? unions[0] : undefined;
}

/** A rate read from a merchant account rather than published. */
function isPrivate(fee: Fee, provider: Provider): boolean {
  return provider.sources[fee.source]?.kind === 'integrator_evidence';
}

/** Published and private rates side by side, every private one saying where it comes from: otherwise the published note would seem to cover it. */
function setsApart(fees: Fee[], provider: Provider): boolean {
  const hidden = fees.filter((fee) => isPrivate(fee, provider));

  return hidden.length > 0 && hidden.length < fees.length && hidden.every((fee) => fee.note !== undefined);
}

/** Beside private rates, the note the published ones share still counts as the direction's. */
function directionLift(fees: Fee[], provider: Provider): Lift {
  const published = fees.filter((fee) => !isPrivate(fee, provider));
  const lift = sharedLift(fees, NOTHING);

  return setsApart(fees, provider) ? { ...lift, note: shared(published, (fee) => fee.note) } : lift;
}

/** The note the private rates of a card share, when its direction also has published rates. */
function privateNote(card: Fee[], direction: Fee[], provider: Provider): string | undefined {
  const hidden = card.filter((fee) => isPrivate(fee, provider));

  return hidden.length > 0 && setsApart(direction, provider) ? shared(hidden, (fee) => fee.note) : undefined;
}

/** What every fee shares and is not said by `above` yet. */
function sharedLift(fees: Fee[], above: Lift): Lift {
  return {
    payer: above.payer === undefined ? shared(fees, (fee) => fee.payer) : undefined,
    vat: above.vat === undefined ? shared(fees, (fee) => fee.vat_included) : undefined,
    note: above.note === undefined ? shared(fees, (fee) => fee.note) : undefined,
  };
}

function liftTexts(lift: Lift, context: SheetContext): string[] {
  const { fees, locale } = context.strings;

  return [
    lift.payer === undefined ? '' : fees.payers[lift.payer],
    lift.vat === undefined ? '' : lift.vat ? fees.vatIncluded : fees.vatExcluded,
    lift.note === undefined ? '' : dataText(locale, lift.note),
  ].filter((text) => text !== '');
}

/** One row per country, in the order of the coverage table; a country it lacks comes after. */
function countryOrder(fees: Fee[], provider: Provider): string[] {
  const countries = distinct(fees.map((fee) => fee.country));
  const covered = distinct(provider.coverage.map((entry) => entry.country)).filter((country) => countries.includes(country));

  return [...covered, ...countries.filter((country) => !covered.includes(country))];
}

/** A country with a single fee keeps its conditions on the line rather than above it. */
function countryCard(country: string, all: Fee[], section: { lift: Lift; single: boolean }, context: SheetContext): FeeCountry {
  const here = all.filter((fee) => fee.country === country);
  const apart = privateNote(here, all, context.provider);
  const fees = apart === undefined ? here : here.map((fee) => (isPrivate(fee, context.provider) ? { ...fee, note: undefined } : fee));
  const own = fees.length > 1 ? sharedLift(fees, section.lift) : NOTHING;
  const said = merge(section.lift, own);
  const plans = section.single ? [null] : distinct([...(fees.some((fee) => fee.plan === undefined) ? [null] : []), ...fees.map((fee) => fee.plan ?? null)]);
  const blocks = plans.map((plan) => planBlock(plan, fees.filter((fee) => section.single || (fee.plan ?? null) === plan), said, context));

  const unpublished = apart === undefined ? '' : sentences([dataText(context.strings.locale, apart)]);

  return { country, unpublished, common: sentences(liftTexts(own, context)), ...commonParts(own, context), blocks };
}

/** The note of what a card or a plan shares, apart from its payer and VAT; empty when it shares no note. */
function commonParts(own: Lift, context: SheetContext): { commonRemark?: string; commonRest?: string } {
  return own.note === undefined ? {} : { commonRemark: dataText(context.strings.locale, own.note), commonRest: sentences(liftTexts({ ...own, note: undefined }, context)) };
}

/** A plan of several fees says once, under its name, what they all share and the card does not say yet. */
function planBlock(plan: string | null, fees: Fee[], said: Lift, context: SheetContext): FeeBlock {
  const own = plan !== null && fees.length > 1 ? sharedLift(fees, said) : NOTHING;
  const told = merge(said, own);

  return {
    plan: plan === null ? null : dataText(context.strings.locale, plan),
    common: sentences(liftTexts(own, context)),
    ...commonParts(own, context),
    lines: priceLines(fees.map((fee) => entry(fee, told, context)), context),
  };
}

function merge(above: Lift, below: Lift): Lift {
  return { payer: above.payer ?? below.payer, vat: above.vat ?? below.vat, note: above.note ?? below.note };
}

function entry(fee: Fee, said: Lift, context: SheetContext): Entry {
  const { strings } = context;
  const own = context.ownAlone && fee.method.brand === context.provider.slug;
  const plain = fee.method.kind === 'card' && fee.method.brand === undefined;
  const chip: FeeChip | null = own ? null : plain ? { kind: 'card', label: cardLabel(fee.card_origin, context) } : { kind: 'method', method: fee.method };
  const left: Lift = {
    payer: said.payer === undefined ? fee.payer : undefined,
    vat: said.vat === undefined ? fee.vat_included : undefined,
    note: said.note === fee.note ? undefined : fee.note,
  };

  const rate = `${fee.approximate === true ? '≈ ' : ''}${rateText(fee, strings)}`;
  const band = bandText(fee, strings);
  const limits = [band, limitText(fee, strings)].filter((part) => part !== '').join(', ');
  const texts = liftTexts(left, context);

  const origin = plain ? undefined : fee.card_origin;

  const restriction = fee.restricted_to === undefined ? undefined : strings.fees.restrictions[fee.restricted_to];

  return { key: JSON.stringify([rate, limits, texts, restriction]), chip, origin, rate, limits, sentences: texts, remark: left.note === undefined ? '' : dataText(strings.locale, left.note), cost: feeCost(fee), band, restriction, starting: fee.starting_rate === true, tiered: fee.band !== undefined, precise: [fee.band, fee.cap, fee.minimum, fee.restricted_to, fee.approximate, fee.starting_rate].some((value) => value !== undefined) };
}

/** A card without brand is named by where it comes from, and by the monetary union when there is one. */
function cardLabel(origin: Origin | undefined, context: SheetContext): string {
  const { strings, union } = context;

  if (origin === undefined) {
    return strings.methods.card;
  }

  if (union === undefined || origin === 'local') {
    return strings.fees.cardChips[origin];
  }

  return origin === 'regional' ? strings.fees.unionCard(union) : strings.fees.outsideUnionCard(union);
}

/** The cards of a branded line, said in the plural: `International cards.` */
function originText(origin: Origin, context: SheetContext): string {
  const { strings, union } = context;

  if (union === undefined || origin === 'local') {
    return strings.fees.cardOrigins[origin];
  }

  return origin === 'regional' ? strings.fees.unionCards(union) : strings.fees.outsideUnionCards(union);
}

/**
 * The fees at the same rate, conditions and origin form one group, cheapest first, ties in
 * data order. A tiered schedule keeps its band order. A branded card says where it comes from,
 * unless a card of the same line already does.
 */
function priceLines(entries: Entry[], context: SheetContext): FeePriceLine[] {
  const tiered = entries.some((item) => item.tiered);
  const ordered = tiered ? entries : [...entries].sort((a, b) => cheaper(a.cost, b.cost));
  const told = (item: Entry): Origin | null => originTold(item, entries, context);
  const keys = distinct(ordered.map((item) => JSON.stringify([item.key, told(item)])));

  return keys.flatMap((key) => {
    const group = entries.filter((item) => JSON.stringify([item.key, told(item)]) === key);
    const first = group[0] as Entry;
    const chips = distinctBy(group.flatMap((item) => (item.chip === null ? [] : [item.chip])), chipKey);
    const origin = told(first);

    const originSentence = origin === null ? '' : sentences([originText(origin, context)]);

    const rest = sentences([originSentence, ...first.sentences.slice(0, first.remark === '' ? undefined : -1)]);
    const remark = first.remark === '' ? {} : { remark: first.remark, rest };

    const tier = first.band === '' ? {} : { band: first.band, cost: first.cost };
    const restricted = { ...(first.restriction === undefined ? {} : { restriction: first.restriction }), ...(first.starting ? { starting: true as const } : {}) };

    return perMethod({ chips, rate: first.rate, limits: first.limits, note: sentences([originSentence, ...first.sentences]), joined: false, ...remark, ...tier, ...restricted, ...(group.some((item) => item.precise) ? { precise: true as const } : {}) }, originSentence);
  });
}

/**
 * Each method keeps its own line, even at a shared rate. The lines of a group stay joined: each
 * says its origin, and the rest the group states is written once, under the last.
 */
function perMethod(line: FeePriceLine, originSentence: string): FeePriceLine[] {
  if (line.chips.length < 2) {
    return [line];
  }

  const last = line.chips.length - 1;

  const { remark: _remark, rest: _rest, ...bare } = line;

  return line.chips.map((chip, index) => ({ ...(index === last ? line : bare), chips: [chip], note: index === last ? line.note : originSentence, joined: index !== last }));
}

/**
 * The origin a branded method must state, `null` when none: the methods of two different origins
 * at the same rate then go on two lines, so each origin sentence names its own cards.
 */
function originTold(item: Entry, entries: Entry[], context: SheetContext): Origin | null {
  if (item.chip?.kind !== 'method' || item.origin === undefined) {
    return null;
  }

  const label = cardLabel(item.origin, context);
  const said = entries.some((other) => other.key === item.key && other.chip?.kind === 'card' && other.chip.label === label);

  return said ? null : item.origin;
}

function chipKey(chip: FeeChip): string {
  return chip.kind === 'card' ? `card:${chip.label}` : methodKey(chip.method);
}

/** Each text as a sentence, joined: `VAT excluded. First month free.` */
function sentences(texts: (string | undefined)[]): string {
  return texts
    .filter((text): text is string => text !== undefined && text !== '')
    .map((text) => (/[.!?…]$/.test(text) ? text : `${text}.`))
    .join(' ');
}

/** The value every fee has, `undefined` when one differs or none states it. */
function shared<T>(fees: Fee[], read: (fee: Fee) => T | undefined): T | undefined {
  const values = distinct(fees.map(read));

  return values.length === 1 ? values[0] : undefined;
}

function distinct<T>(values: T[]): T[] {
  return [...new Set(values)];
}

function distinctBy<T>(values: T[], key: (value: T) => string): T[] {
  const seen = new Set<string>();

  return values.filter((value) => (seen.has(key(value)) ? false : (seen.add(key(value)), true)));
}
