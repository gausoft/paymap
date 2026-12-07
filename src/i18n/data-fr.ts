/**
 * French versions of the English free text in provider data (summaries, notes, plan names, documents), keyed by the English text.
 * Each verified provider keeps its own versions in `data/providers/<slug>/fr.json`; the tests fail when one is missing or unused.
 */
const FILES = import.meta.glob<Record<string, string>>('../../data/providers/*/fr.json', { eager: true, import: 'default' });

export const DATA_FR: Readonly<Record<string, string>> = Object.assign({}, ...Object.values(FILES));

/** The French versions of each provider, by slug. */
export const DATA_FR_BY_PROVIDER: Readonly<Record<string, Readonly<Record<string, string>>>> = Object.fromEntries(
  Object.entries(FILES).map(([path, table]) => [path.split('/').slice(-2)[0] as string, table]),
);
