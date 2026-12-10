import type { FeeChip, FeeCountry, FeeGroupNote, FeePriceLine, FeeReach, FeeSection } from './fee-sheet-types';
import { methodKey } from './offer-match';

/** Lines up to the one that closes a method group: the next line starts another one. */
type Unit = FeePriceLine[];

/** A note on the lines of at least this many countries is said once above the cards. */
const MIN_COUNTRIES = 2;

/**
 * Says each note once, wherever the lines that carry it are. A note found on lines of several
 * countries moves above the cards with the methods and countries it concerns; a note repeated
 * inside a country is said once above the lines it covers, which are brought together in the
 * order of their first appearance. A line with its own note keeps it. Only what the sheet says
 * in its own words is repeated this way: the payer, the VAT and the card origin stay on their lines.
 */
export function sayNotesOnce(section: FeeSection): FeeSection {
  const groups = [...hoistCardNotes(section.cards), ...hoistAcrossCountries(section.cards)];

  for (const card of section.cards) {
    for (const block of card.blocks) {
      block.lines = gather(block.lines);
    }
  }

  return { ...section, groups };
}

/** What every fee of a country says in its own words, when several countries say the same: once above, naming the countries. */
function hoistCardNotes(cards: FeeCountry[]): FeeGroupNote[] {
  const found = new Map<string, FeeCountry[]>();

  for (const card of cards) {
    if (card.commonRemark !== undefined) found.set(card.commonRemark, [...(found.get(card.commonRemark) ?? []), card]);
  }

  return [...found]
    .filter(([, carriers]) => carriers.length >= MIN_COUNTRIES)
    .map(([note, carriers]) => {
      carriers.forEach((card) => (card.commonShown = card.commonRest ?? ''));
      const countries = carriers.map((card) => card.country);

      return { note, methods: [{ chip: null, countries, everywhere: countries.length === cards.length }] };
    });
}

/** Notes of several countries leave their lines and come back as one statement each. */
function hoistAcrossCountries(cards: FeeCountry[]): FeeGroupNote[] {
  const found = new Map<string, Array<{ country: string; unit: Unit }>>();

  for (const card of cards) {
    for (const block of card.blocks) {
      for (const unit of unitsOf(block.lines)) {
        const note = remarkOf(unit);
        if (note !== '') found.set(note, [...(found.get(note) ?? []), { country: card.country, unit }]);
      }
    }
  }

  const repeated = [...found].filter(([, places]) => new Set(places.map((place) => place.country)).size >= MIN_COUNTRIES);

  return repeated.map(([note, places]) => {
    places.forEach(({ unit }) => say(unit[unit.length - 1] as FeePriceLine));

    return { note, methods: reach(places, cards.map((card) => card.country)) };
  });
}

/** The line stops repeating its remark: it prints what is left of its note. */
function say(line: FeePriceLine): void {
  line.shown = line.rest ?? '';
}

/** Each method of the lines that carried the note, with its countries in the order of the cards. */
function reach(places: Array<{ country: string; unit: Unit }>, order: string[]): FeeReach[] {
  const byChip = new Map<string, { chip: FeeChip | null; countries: Set<string> }>();

  for (const { country, unit } of places) {
    const chips = unit.flatMap((line) => line.chips);

    for (const chip of chips.length === 0 ? [null] : chips) {
      const key = chip === null ? '' : chipKey(chip);
      const entry = byChip.get(key) ?? { chip, countries: new Set<string>() };
      byChip.set(key, entry);
      entry.countries.add(country);
    }
  }

  return [...byChip.values()].map(({ chip, countries }) => {
    const ordered = order.filter((code) => countries.has(code));

    return { chip, countries: ordered, everywhere: ordered.length === order.length };
  });
}

function chipKey(chip: FeeChip): string {
  return chip.kind === 'card' ? `card:${chip.label}` : methodKey(chip.method);
}

/** The lines cut after each one that closes a group; the note of a group sits on its last line. */
function unitsOf(lines: FeePriceLine[]): Unit[] {
  const units: Unit[] = [];
  let current: Unit = [];

  for (const line of lines) {
    current.push(line);

    if (!line.joined) {
      units.push(current);
      current = [];
    }
  }

  return current.length === 0 ? units : [...units, current];
}

/** The remark a group of lines still has to say: empty when it has none, or once it is said elsewhere. */
function remarkOf(unit: Unit): string {
  const last = unit[unit.length - 1];

  return last === undefined || last.shown !== undefined ? '' : (last.remark ?? '');
}

/** Units with the same note become one group, in the place of the first, and say it once above its first line. */
function gather(lines: FeePriceLine[]): FeePriceLine[] {
  const units = unitsOf(lines);
  const counts = new Map<string, number>();

  for (const unit of units) counts.set(remarkOf(unit), (counts.get(remarkOf(unit)) ?? 0) + 1);

  const repeated = (unit: Unit): boolean => remarkOf(unit) !== '' && (counts.get(remarkOf(unit)) ?? 0) > 1;

  if (!units.some(repeated)) {
    return lines;
  }

  const placed = new Set<string>();

  return units.flatMap((unit) => {
    if (!repeated(unit)) return unit;
    if (placed.has(remarkOf(unit))) return [];

    placed.add(remarkOf(unit));

    return join(units.filter((other) => remarkOf(other) === remarkOf(unit)));
  });
}

/** The lines of the units side by side, the note once at the head of the first. */
function join(units: Unit[]): FeePriceLine[] {
  const note = remarkOf(units[0] as Unit);

  return units.flat().map((line, index) => {
    const closing = units.some((unit) => unit[unit.length - 1] === line);

    return { ...line, grouped: true as const, ...(closing ? { shown: line.rest ?? '' } : {}), ...(index === 0 ? { groupNote: note } : {}) };
  });
}
