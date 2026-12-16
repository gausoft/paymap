import type { FeeChip, FeeCountry, FeeGroupNote, FeePriceLine, FeeReach, FeeSection } from './fee-sheet-types';
import { methodKey } from './offer-match';

/** Lines up to the one that closes a method group: the next line starts another one. */
type Unit = FeePriceLine[];

/** A note on the lines of at least this many countries is said once above the cards. */
const MIN_COUNTRIES = 2;

/**
 * Says each note once, wherever the lines that carry it are, in a single pass: a note is one
 * statement of the direction whether a country shares it across all its fees or only some of its
 * lines carry it. A note found in several countries moves above the cards with the methods and
 * countries it concerns; a note repeated inside one country is said once above the lines it
 * covers, which are brought together in the order of their first appearance. A line with its own
 * note keeps it. Only the sheet's own words are said once: the payer, the VAT and the card origin
 * stay on their lines, and so does a note that qualifies a precise rate (band, floor, cap,
 * "from", "about", restriction).
 */
export function sayNotesOnce(section: FeeSection): FeeSection {
  const groups = hoistAcrossCountries(section.cards);

  for (const card of section.cards) {
    for (const block of card.blocks) {
      block.lines = gather(block.lines);
    }
  }

  return { ...section, groups };
}

/** Where a note is found: on every fee of a country, or on one group of its lines. */
interface Place {
  country: string;
  card: FeeCountry;
  unit?: Unit;
}

/** Notes found in several countries leave their lines and cards and come back as one statement each. */
function hoistAcrossCountries(cards: FeeCountry[]): FeeGroupNote[] {
  const found = new Map<string, Place[]>();
  const add = (note: string, place: Place): void => void found.set(note, [...(found.get(note) ?? []), place]);

  for (const card of cards) {
    const precise = card.blocks.some((block) => block.lines.some((line) => line.precise === true));

    if (card.commonRemark !== undefined && !precise) add(card.commonRemark, { country: card.country, card });

    for (const block of card.blocks) {
      for (const unit of unitsOf(block.lines)) {
        if (remarkOf(unit) !== '') add(remarkOf(unit), { country: card.country, card, unit });
      }
    }
  }

  const repeated = [...found].filter(([, places]) => new Set(places.map((place) => place.country)).size >= MIN_COUNTRIES);

  return repeated.map(([note, places]) => {
    places.forEach((place) => (place.unit === undefined ? (place.card.commonShown = place.card.commonRest ?? '') : say(place.unit[place.unit.length - 1] as FeePriceLine)));

    return { note, methods: reach(places, cards.map((card) => card.country)) };
  });
}

/** The line stops repeating its remark: it prints what is left of its note. */
function say(line: FeePriceLine): void {
  line.shown = line.rest ?? '';
}

/** Each method of the lines that carried the note, with its countries in the order of the cards. */
function reach(places: Place[], order: string[]): FeeReach[] {
  const byChip = new Map<string, { chip: FeeChip | null; countries: Set<string> }>();

  for (const { country, unit } of places) {
    const chips = unit?.flatMap((line) => line.chips) ?? [];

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

/** The remark a group of lines still has to say: empty when it has none, when it qualifies a precise rate, or once it is said elsewhere. */
function remarkOf(unit: Unit): string {
  const last = unit[unit.length - 1];

  return last === undefined || last.shown !== undefined || unit.some((line) => line.precise === true) ? '' : (last.remark ?? '');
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
