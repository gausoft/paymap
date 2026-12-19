import { describe, expect, it } from 'vitest';

import { findServices } from '../src/assistant/engine';
import { assistantPayload } from '../src/assistant/payload';
import { assistantServices } from '../src/assistant/prepare';
import type { Criteria, Findings } from '../src/assistant/types';
import type { RenderContext } from '../src/assistant/ui/chat-types';
import { answerHtml } from '../src/assistant/ui/render-answer';
import { assistantStrings } from '../src/i18n/assistant';
import { loadSite } from '../src/lib/site-data';

const site = loadSite(process.cwd());
const services = assistantServices(site.published);
const context = (locale: 'fr' | 'en'): RenderContext => ({
  t: assistantStrings(locale),
  payload: assistantPayload(site, locale),
  locale,
});

const text = (html: string): string => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

describe('answering with the services left out', () => {
  const criteria: Criteria = { country: 'CI', methods: [], amount: null, wanted: ['individuals'] };
  const findings = findServices(services, criteria);

  it('says how many services require a company, and keeps them out of the list', () => {
    const fr = answerHtml(context('fr'), criteria, findings);
    const en = answerHtml(context('en'), criteria, findings);

    expect(findings.companiesOnly).toBeGreaterThan(1);
    expect(text(fr.inner)).toContain(`${findings.companiesOnly} services écartés : ils demandent une entreprise.`);
    expect(text(en.inner)).toContain(`${findings.companiesOnly} services left out: they require a company.`);
    for (const name of ['PawaPay', 'FeexPay', 'JoonaPay', 'Monniz', 'PayDunya']) expect(fr.block).not.toContain(name);
  });

  it('says nothing was left out when every service is open to the visitor', () => {
    const open: Criteria = { country: 'CI', methods: [], amount: null, wanted: [] };
    const { inner } = answerHtml(context('fr'), open, findServices(services, open));

    expect(text(inner)).not.toContain('écarté');
  });

  it('says when every verified service requires a company, with or without methods', () => {
    const gambia: Criteria = { country: 'GM', methods: [], amount: null, wanted: ['individuals'] };
    const none = answerHtml(context('fr'), gambia, findServices(services, gambia));
    const askedMethods: Findings = { candidates: 0, methodsAsked: 2, methodsMet: 0, companiesOnly: 1, all: [], toConfirm: [], partial: [] };

    expect(text(none.inner)).toBe('Tous les services vérifiés en Gambie demandent une entreprise.');
    expect(none.block).toBe('');
    expect(text(answerHtml(context('fr'), criteria, askedMethods).inner)).toBe('Tout service vérifié qui prend au moins l’un de ces moyens de paiement en Côte d’Ivoire demande une entreprise.');
    expect(text(answerHtml(context('en'), criteria, askedMethods).inner)).toBe('Every verified service taking at least one of these payment methods in Côte d’Ivoire requires a company.');
  });
});
