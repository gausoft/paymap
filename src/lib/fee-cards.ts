import type { FeeCard, FeeCardLine, FeeColumn, FeeGridRow, FeeLine, FeeTab } from './site-types';

/**
 * The grid of a tab read country by country. Methods of a country whose fees match to the
 * footnote, and whose columns say the same payer, VAT and card origin, share one line; lines keep
 * the order of the columns, so the provider's own order of methods stays. The provider's own
 * fee, shown without a chip, never shares a line, so its price is not read as another method's.
 */
export function feeCards(tab: FeeTab): FeeCard[] {
  return tab.rows.map((row) => ({ country: row.country, marks: row.marks, lines: cardLines(row, tab.columns) }));
}

function cardLines(row: FeeGridRow, columns: FeeColumn[]): FeeCardLine[] {
  const lines = new Map<string, FeeCardLine>();

  row.cells.forEach((prices, c) => {
    const column = columns[c];

    if (column === undefined || prices.length === 0) {
      return;
    }

    const key = lineKey(prices, column);
    const line = lines.get(key);

    if (line === undefined) {
      lines.set(key, { columns: [column], prices });
    } else {
      line.columns.push(column);
    }
  });

  return [...lines.values()];
}

/** Same prices, same notes, same payer, VAT and card origin; the provider's own fee stays alone. */
function lineKey(prices: FeeLine[], column: FeeColumn): string {
  const origin = plainCard(column) ? '' : column.origin;

  return JSON.stringify([prices.map((price) => [price.text, price.detail, price.marks]), column.detail, column.marks, origin, column.own]);
}

/** A card without brand is named by its origin (`Local cards`): its column title says it all. */
export function plainCard(column: FeeColumn): boolean {
  return column.method.kind === 'card' && column.method.brand === undefined;
}
