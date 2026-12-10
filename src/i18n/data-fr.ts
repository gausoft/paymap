import { textPairs } from '../lib/data-translations';
import { layoutOfPath, wrapPart } from '../lib/provider-parts';

/**
 * French versions of the English free text in provider data (summaries, notes, plan names, documents), keyed by the English text.
 * They are read from the data files of the verified providers, where each text is written `{ "en": "...", "fr": "..." }`.
 */
const FILES = {
  ...import.meta.glob<unknown>('../../data/providers/*/*.json', { eager: true, import: 'default' }),
  ...import.meta.glob<unknown>('../../data/providers/*/fees/*.json', { eager: true, import: 'default' }),
};

/** The French versions of each provider, by slug, keyed by the English text. */
export const DATA_FR_BY_PROVIDER: Readonly<Record<string, Readonly<Record<string, string>>>> = tablesBySlug();

export const DATA_FR: Readonly<Record<string, string>> = Object.assign({}, ...Object.values(DATA_FR_BY_PROVIDER));

function tablesBySlug(): Record<string, Record<string, string>> {
  const tables: Record<string, Record<string, string>> = {};

  for (const [path, content] of Object.entries(FILES)) {
    const [slug, ...inFolder] = (path.split('/providers/')[1] ?? '').split('/');
    const layout = layoutOfPath(inFolder.join('/'));
    const wrapped = layout === undefined || slug === undefined ? undefined : wrapPart(layout, content);

    const pairs = wrapped === undefined ? [] : textPairs(wrapped);

    if (slug !== undefined && pairs.length > 0) {
      Object.assign((tables[slug] ??= {}), Object.fromEntries(pairs));
    }
  }

  return tables;
}
