import { describe, expect, it } from 'vitest';

import { LOCALES } from '../src/i18n/locales';
import { checkGlossary } from '../src/lib/check-glossary';
import { reporter } from '../src/lib/check-reference-data';
import type { GlossaryFile, Issue } from '../src/lib/dataset-types';
import { glossaryEntries } from '../src/lib/glossary-entries';
import { glossaryLook } from '../src/lib/glossary-look';
import { searchGlossary } from '../src/lib/glossary-search';
import { loadSite } from '../src/lib/site-data';
import { lastmodByUrl } from '../src/lib/sitemap-lastmod';
import { glossaryData } from '../src/lib/structured-data';
import { glossaryGroupSchema, glossaryTermSchema } from '../src/schema/glossary';

const { glossary } = loadSite(process.cwd());
const terms = glossary.flatMap((group) => group.terms);
const search = (text: string, locale: 'en' | 'fr' = 'fr'): string[] => searchGlossary(glossaryEntries(glossary, locale), text);

const TERM = { id: 'refund', icon: 'undo', en: { name: 'Refund', definition: 'x' }, fr: { name: 'Remboursement', definition: 'x' }, updated_at: '2026-12-03' };
const GROUP = { id: 'money', order: 1, tone: 'money', name: { en: 'Money', fr: 'Argent' }, terms: [TERM] };

function issuesOf(files: Array<{ file: string; group: unknown }>): string[] {
  const issues: Issue[] = [];
  const parsed: GlossaryFile[] = files.map(({ file, group }) => ({ file, group: glossaryGroupSchema.parse(group) }));
  checkGlossary(parsed, (file) => reporter(issues, file));

  return issues.map((issue) => issue.message);
}

describe('glossary data', () => {
  it('keeps the technical section last', () => {
    expect(glossary.map((group) => group.id)).toEqual(['money', 'methods', 'actors', 'rules', 'technical']);
  });

  it('draws every term', () => {
    for (const group of glossary) {
      for (const term of group.terms) expect(glossaryLook(term, group.tone).icon).toMatch(/^<(path|rect|circle)/);
    }
  });

  it('asks for an icon or a family, never both', () => {
    expect(glossaryTermSchema.safeParse(TERM).success).toBe(true);
    expect(glossaryTermSchema.safeParse({ ...TERM, family: 'wallet' }).success).toBe(false);
    expect(glossaryTermSchema.safeParse({ ...TERM, icon: undefined }).success).toBe(false);
  });

  it('asks for both languages', () => {
    const { fr: _fr, ...english } = TERM;

    expect(glossaryTermSchema.safeParse(english).success).toBe(false);
  });

  it('rejects a repeated anchor, a repeated position and a misnamed file', () => {
    expect(issuesOf([{ file: 'data/glossary/money.json', group: GROUP }])).toEqual([]);
    expect(issuesOf([{ file: 'data/glossary/other.json', group: GROUP }])).toHaveLength(1);
    expect(issuesOf([{ file: 'data/glossary/money.json', group: GROUP }, { file: 'data/glossary/rules.json', group: { ...GROUP, id: 'rules' } }])).toEqual([
      'Position 1 is already taken',
      'Duplicate anchor "refund"',
    ]);
  });
});

describe('searchGlossary', () => {
  it('keeps every term for an empty text or spaces', () => {
    expect(search('')).toHaveLength(terms.length);
    expect(search('   ')).toHaveLength(terms.length);
  });

  it('finds every term by its name and alias in both languages', () => {
    for (const locale of LOCALES) {
      for (const term of terms) {
        for (const code of LOCALES) {
          expect(search(term[code].name, locale), term[code].name).toContain(term.id);
          if (term[code].alias) expect(search(term[code].alias, locale), term[code].alias).toContain(term.id);
        }
      }
    }
  });

  it('ignores case, accents and punctuation', () => {
    expect(search('AGREGATEUR')).toEqual(['aggregator']);
    expect(search('cle api')).toContain('api-key');
    expect(search('3-d secure')).toEqual(['3-d-secure']);
    expect(search("page d'état")).toContain('status-page');
  });

  it('understands a question', () => {
    expect(search("c'est quoi un webhook ?")).toEqual(['webhook', 'webhook-signature']);
    expect(search('que veut dire KYC')).toEqual(['kyc']);
    expect(search('what is a chargeback?', 'en')).toEqual(['chargeback']);
  });

  it('forgives one wrong letter when nothing else matches', () => {
    expect(search('agregatuer')).toEqual(['aggregator']);
    expect(search('rembourssement')).toEqual(['refund']);
    expect(search('weebhook')).toEqual(['webhook', 'webhook-signature']);
  });

  it('reads definitions when no name matches', () => {
    expect(search('livreurs')).toEqual(['bulk-payout']);
    expect(search('whatsapp', 'en')).toEqual(['payment-link']);
  });

  it('finds nothing for an unrelated word', () => {
    expect(search('xylophone')).toEqual([]);
  });
});

describe('glossary for search engines', () => {
  it('publishes each definition with its own address', () => {
    const data = glossaryData('Glossary', 'https://paymap.africa/en/glossary', 'en', [{ name: 'API', aliases: [], description: 'A door.', url: 'https://paymap.africa/en/glossary#api' }]);

    expect(data).toMatchObject({ '@type': 'DefinedTermSet', inLanguage: 'en' });
    expect(data['hasDefinedTerm']).toEqual([{ '@type': 'DefinedTerm', name: 'API', description: 'A door.', url: 'https://paymap.africa/en/glossary#api', inDefinedTermSet: 'https://paymap.africa/en/glossary#glossary' }]);
  });

  it('dates the page from its latest term', () => {
    const latest = terms.map((term) => term.updated_at).sort().at(-1);

    expect(lastmodByUrl('https://paymap.africa', ['fr'], [], glossary).get('https://paymap.africa/fr/glossary')).toBe(latest);
  });
});
