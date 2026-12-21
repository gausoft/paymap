import type { ProviderStrings } from '../i18n/provider-types';
import type { Provider } from '../schema/provider';
import { feeSections } from './fee-sheet';
import type { FeeBlock, FeeChip, FeeCountry, FeePriceLine, FeeReach, FeeSection } from './fee-sheet-types';
import { nameOperators, operatorsOf } from './fee-operators';
import type { Operators } from './fee-operators';
import { tierHeadline, tierRows } from './fee-tiers';
import type { FeeBlockView, FeeCardView, FeeLineView, FeeSectionView } from './fee-view-types';
import type { FoldedNote } from './folded-note-types';
import { methodKey } from './offer-match';
import type { Lookups } from './site-types';

/** A line of the model with what the group it closes says, spread over every method of the group. */
interface Told {
  line: FeePriceLine;
  /** The note to fold, empty when it is said elsewhere. */
  remark: string;
  text: string;
}

/** The fees of a sheet, ready to draw: see ADR 0013 for what stays in view and what folds. */
export function feeSectionViews(provider: Provider, lookups: Lookups, strings: ProviderStrings): FeeSectionView[] {
  return feeSections(provider, lookups, strings).map((section) => {
    const view = sectionView(section, operatorsOf(provider, section.direction), strings);

    return { ...view, cards: view.cards.map((card) => ({ ...card, fromAccount: accountShare(provider, section.direction, card.country) })) };
  });
}

/** Whether none, some or all of the rates of a card were read from a merchant account. */
function accountShare(provider: Provider, direction: FeeSection['direction'], country: string): FeeCardView['fromAccount'] {
  const fees = provider.fees.filter((fee) => fee.direction === direction && fee.country === country);
  const read = fees.filter((fee) => provider.sources[fee.source]?.kind === 'integrator_evidence').length;

  return read === 0 ? 'none' : read === fees.length ? 'all' : 'some';
}

function sectionView(section: FeeSection, operators: Operators, strings: ProviderStrings): FeeSectionView {
  const notes = sectionNotes(section);
  const cards = section.cards.map((card) => withoutSaid(cardView(card, strings), notes, section));
  const named = cards.map((card) => nameOperators(card, operators));
  const onePrice: FoldedNote[] = section.uniform === null && named.some((card, index) => card !== cards[index]) ? [{ text: strings.fees.operatorsNamed }] : [];

  return { direction: section.direction, facts: section.sharedFacts, uniform: section.uniform, cards: named, notes: [...notes, ...onePrice] };
}

function sectionNotes(section: FeeSection): FoldedNote[] {
  const shared: FoldedNote[] = section.sharedRemark === '' ? [] : [{ text: section.sharedRemark }];

  return [...shared, ...section.groups.map((group) => ({ text: group.note, methods: group.methods }))];
}

/** A card leaves out a note the direction already says, and is added to the ones that note names. */
function withoutSaid(card: FeeCardView, notes: FoldedNote[], section: FeeSection): FeeCardView {
  const kept = card.notes.filter((note) => {
    const said = notes.find((entry) => entry.text === note.text);

    if (said?.methods !== undefined) said.methods = joinReach(said.methods, note.methods ?? [], card.country, section);

    return said === undefined;
  });

  return { ...card, notes: kept };
}

function joinReach(known: FeeReach[], methods: FeeReach[], country: string, section: FeeSection): FeeReach[] {
  const order = section.cards.map((card) => card.country);
  const added = methods.length === 0 ? [{ chip: null, countries: [], everywhere: false }] : methods;
  const joined = [...known];

  for (const { chip } of added) {
    const at = joined.findIndex((entry) => chipKey(entry.chip) === chipKey(chip));
    const codes = new Set([...(joined[at]?.countries ?? []), country]);
    const entry: FeeReach = { chip, countries: order.filter((code) => codes.has(code)), everywhere: codes.size === order.length };

    if (at === -1) joined.push(entry);
    else joined[at] = entry;
  }

  return joined;
}

function cardView(card: FeeCountry, strings: ProviderStrings): FeeCardView {
  const notes = new Map<string, FeeChip[]>();
  const fold = (text: string, chips: FeeChip[]): void => void notes.set(text, [...(notes.get(text) ?? []), ...chips]);

  if (card.unpublished !== '') fold(card.unpublished, []);
  if (card.commonRemark !== undefined && card.commonShown === undefined) fold(card.commonRemark, []);

  const blocks = card.blocks.map((block) => blockView(block, fold, strings));

  return {
    country: card.country,
    fromAccount: 'none',
    facts: card.commonRemark === undefined ? card.common : (card.commonRest ?? ''),
    blocks,
    notes: [...notes].map(([text, chips]) => ({ text, methods: distinctChips(chips).map((chip) => ({ chip, countries: [], everywhere: true })) })),
  };
}

function blockView(block: FeeBlock, fold: (text: string, chips: FeeChip[]) => void, strings: ProviderStrings): FeeBlockView {
  const told = tell(block.lines);
  const groups = schedules(told);
  const unclear = ambiguous(groups, strings.fees.restrictions.segment);

  if (block.commonRemark !== undefined) fold(block.commonRemark, block.lines.flatMap((line) => line.chips));

  const restriction = block.plan === null ? undefined : sharedRestriction(block.lines);
  const lines = groups.map((group): FeeLineView => {
    const first = group[0] as Told;
    const stays = unclear.has(group) && first.remark !== '';

    if (!stays) group.filter((entry) => entry.remark !== '').forEach((entry) => fold(entry.remark, entry.line.chips));

    const view = lineView(group, stays ? [first.text, first.remark].filter((part) => part !== '').join(' ') : first.text, strings);

    return restriction === undefined ? view : { ...view, restriction: undefined };
  });

  return { plan: restriction === undefined ? block.plan : `${block.plan} · ${restriction}`, facts: block.commonRemark === undefined ? block.common : (block.commonRest ?? ''), lines };
}

/** Who every line of a plan is for: said once, after the name of the plan. */
function sharedRestriction(lines: FeePriceLine[]): string | undefined {
  const [first] = lines;

  return lines.every((line) => line.restriction === first?.restriction) ? first?.restriction : undefined;
}

function lineView(group: Told[], text: string, strings: ProviderStrings): FeeLineView {
  const { line } = group[0] as Told;

  if (group.length === 1) {
    return { chips: line.chips, rate: line.rate, limits: line.limits, text, restriction: line.restriction, starting: line.starting === true, tiers: [] };
  }

  const lines = group.map((entry) => entry.line);

  return { chips: line.chips, rate: tierHeadline(lines, strings), limits: '', text, restriction: line.restriction, starting: true, tiers: tierRows(lines) };
}

/** The lines of a same rate carry their note on the last one: every line of the group is told it. */
function tell(lines: FeePriceLine[]): Told[] {
  const told: Told[] = [];
  let open: FeePriceLine[] = [];
  let groupNote = '';

  for (const line of lines) {
    open.push(line);
    groupNote = line.grouped === true ? (line.groupNote ?? groupNote) : '';

    if (line.joined) continue;

    const remark = groupNote !== '' ? groupNote : line.shown === undefined ? (line.remark ?? '') : '';
    const text = line.remark === undefined ? line.note : (line.rest ?? '');
    told.push(...open.map((entry) => ({ line: entry, remark, text })));
    open = [];
  }

  return told;
}

/** The bands of one method, under the same terms, form one schedule in the place of its first band. */
function schedules(told: Told[]): Told[][] {
  const groups = new Map<string, Told[]>();

  told.forEach((entry, index) => {
    const { line } = entry;
    const key = line.band === undefined ? `${index}` : JSON.stringify([line.chips.map(chipKey), entry.text, line.restriction, entry.remark]);
    groups.set(key, [...(groups.get(key) ?? []), entry]);
  });

  return [...groups.values()];
}

/**
 * Lines of the same method and terms at two prices: only their notes tell them apart, so those
 * stay in view. A limit does not say when each price applies, nor does `vague`, the "some
 * merchants" restriction.
 */
function ambiguous(groups: Told[][], vague: string): Set<Told[]> {
  const key = (group: Told[]): string => {
    const { line, text } = group[0] as Told;

    return JSON.stringify([line.chips.map(chipKey), text, line.restriction === vague ? undefined : line.restriction]);
  };

  return new Set(groups.filter((group) => groups.some((other) => other !== group && key(other) === key(group))));
}

function distinctChips(chips: FeeChip[]): FeeChip[] {
  return [...new Map(chips.map((chip) => [chipKey(chip), chip])).values()];
}

function chipKey(chip: FeeChip | null): string {
  if (chip === null) return '';

  return chip.kind === 'card' ? `card:${chip.label}` : methodKey(chip.method);
}
