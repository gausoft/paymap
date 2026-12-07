import { describe, expect, it } from 'vitest';

import { ui } from '../src/i18n/translate';
import { loadSite } from '../src/lib/site-data';
import { buildSearchPayload } from '../src/search/build-payload';
import { FIRST_ROWS, searchView } from '../src/search/view';
import type { SearchView } from '../src/search/view-types';

const site = loadSite(process.cwd());
const payload = buildSearchPayload(site, 'fr');
const strings = ui('fr').search;
const view = (text: string, unfolded = false): SearchView => searchView(payload, strings, text, unfolded);

describe('search view', () => {
  it('shortens a long list until it is unfolded', () => {
    const folded = view('sandbox');

    expect(folded.providers).toHaveLength(FIRST_ROWS);
    expect(view('sandbox', true).providers).toHaveLength(folded.total);
  });

  it('opens the section that answers, with its label', () => {
    expect(view('sandbox').providers[0]).toMatchObject({ href: expect.stringMatching(/^\/fr\/providers\/[a-z-]+#integration$/), section: 'Intégration' });
    expect(view('frais fedapay').providers[0]).toMatchObject({ href: '/fr/providers/fedapay#fees', section: 'Frais' });
    expect(view('togo').providers[0]).toMatchObject({ section: null });
  });

  it('offers the sections of the one provider named, and only then', () => {
    expect(view('fedapay').sections.map(({ href }) => href)).toContain('/fr/providers/fedapay#licences');
    expect(view('sandbox').sections).toEqual([]);
  });

  it.each([
    ['fedapai', 'Résultats pour FedaPay. Vous avez écrit « fedapai ».'],
    ['Abidjan', 'Résultats pour Côte d’Ivoire. Vous avez écrit « Abidjan ».'],
    ['flooz', 'Résultats pour Moov Money. Vous avez écrit « flooz ».'],
    ['togo xylophone', 'Mot non reconnu : xylophone. Les résultats portent sur le reste.'],
  ])('says how %s was understood', (text, note) => {
    expect(view(text).notes.map((shown) => shown.text)).toEqual([note]);
  });

  it('says nothing when the words are taken as written', () => {
    for (const text of ['fedapay', 'togo', 'Côte d’Ivoire', 'sandbox']) expect(view(text).notes, text).toEqual([]);
  });

  it('defines what the glossary knows, and only by its names', () => {
    expect(view('sandbox').terms[0]).toMatchObject({ name: 'Mode test', href: '/fr/glossary#sandbox' });
    expect(view('togo').terms).toEqual([]);
  });

  it.each([
    ['xylophone', 'Aucun résultat pour « xylophone »', true],
    ['sandbox wave gabon', 'Aucune fiche ne l’indique pour l’instant', false],
  ])('explains why %s finds nothing', (text, title, suggest) => {
    expect(view(text).empty).toMatchObject({ title, suggest });
  });

  it('answers in the language of the page, whatever the language typed', () => {
    const english = searchView(buildSearchPayload(site, 'en'), ui('en').search, 'carte bancaire bénin', false);

    expect(english.providers[0]?.reasons).toEqual(['Benin', 'Card']);
    expect(english.providers[0]?.href).toMatch(/^\/en\//);
  });

  it('never leaves the everyday searches empty', () => {
    const searches = 'togo|Côte d’Ivoire|orange money|wave|mtn|RDC|congo|pay|fedapai|kkia pay|agrégateur|carte|visa|carte bancaire|webhook|qr code|reversement|envoi en masse|bceao|sandbox|mobile money|mobile money togo|encaisser au Sénégal|payer par carte au Bénin|quel agrégateur au Togo|frais fedapay|tmoney|mixx|flooz|momo|cameroun mtn|abidjan|uemoa|cemac|XOF|sans société|burkina|cote ivoire|ivoire|BJ|notchpay|remboursement|lome|sdk flutter|php|hmac';

    for (const text of searches.split('|')) expect(view(text).empty, text).toBeNull();
  });
});
