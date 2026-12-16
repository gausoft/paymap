import { afterEach, describe, expect, it, vi } from 'vitest';

import { loadDataset } from '../src/lib/load-dataset';
import { createFactExtractor } from '../src/lib/watch-facts';
import { buildVocabulary } from '../src/lib/watch-vocabulary';

vi.mock('../src/lib/watch-dns', () => ({ resolvesToPublicAddress: async () => true, isPublicAddress: () => true }));

const { readPage } = await import('../src/lib/watch-fetch');

const extract = createFactExtractor(buildVocabulary(loadDataset(process.cwd()).dataset));

afterEach(() => vi.unstubAllGlobals());

describe('gap 1: a currency before the amount', () => {
  it('reads the CFA franc before an English-style amount, as in French after it', () => {
    expect(extract('Deposit: CFA 25,000')).toEqual(['25000 CFA']);
    expect(extract('Deposit: FCFA 25,000')).toEqual(['25000 CFA']);
    expect(extract('Deposit: F CFA 25 000')).toEqual(['25000 CFA']);
    expect(extract('Deposit: CFA francs 25,000')).toEqual(['25000 CFA']);
    expect(extract('Dépôt : 25 000 francs CFA')).toEqual(['25000 CFA']);
  });
});

describe('gap 2: usual alternative names of a country', () => {
  it('finds a country under the names people use, recorded under its canonical label', () => {
    const ivory = ["Côte d'Ivoire", "Cote d'Ivoire", 'Ivory Coast', 'COTE D’IVOIRE'];

    for (const name of ivory) expect(extract(`Available in ${name}`), name).toEqual(["country: Côte d'Ivoire"]);

    expect(extract('DR Congo, DRC, RDC, Congo-Kinshasa, République démocratique du Congo')).toEqual(['country: DR Congo']);
    expect(extract('Republic of the Congo, Congo-Brazzaville')).toEqual(['country: Congo']);
    expect(extract('Swaziland and Eswatini')).toEqual(['country: Eswatini']);
    expect(extract('Cape Verde, Cabo Verde, Cap Vert, Cap-Vert')).toEqual(['country: Cabo Verde']);
  });
});

describe('gap 3: generic methods and a brand under another name', () => {
  it('names the generic methods in both languages, under one label each', () => {
    expect(extract('Bank card, credit card and card payments')).toEqual(['method: card']);
    expect(extract('Carte bancaire et paiement par carte')).toEqual(['method: card']);
    expect(extract('Bank transfer and wire transfer')).toEqual(['method: bank_transfer']);
    expect(extract('Virement bancaire')).toEqual(['method: bank_transfer']);
    expect(extract('Mobile money, USSD, QR code, direct debit, cash payment')).toEqual(['method: cash', 'method: direct_debit', 'method: mobile_money', 'method: qr', 'method: ussd']);
    expect(extract('Espèces : paiement en espèces, prélèvement automatique, code QR')).toEqual(['method: cash', 'method: direct_debit', 'method: qr']);
  });

  it('reads "MTN Mobile Money" as the brand, not as a generic mobile money', () => {
    expect(extract('Pay with MTN Mobile Money')).toEqual(['method: MTN MoMo']);
    expect(extract('MTN MoMo et mobile money')).toEqual(['method: MTN MoMo', 'method: mobile_money']);
  });

  it('is not fooled by ordinary words, only whole expressions count', () => {
    expect(extract('The card game is free: an orange wave of transfer requests')).toEqual([]);
    expect(extract('Cash flow, a transfer of staff, free shipping, wave goodbye, orange juice')).toEqual([]);
    expect(extract('Un virement de personnel, une carte postale, des espèces animales, une orange')).toEqual([]);
  });
});

describe('gap 4: one language preference on every run', () => {
  it('asks for the same languages whoever reads the page', async () => {
    const seen: Array<Record<string, string>> = [];

    vi.stubGlobal('fetch', async (input: URL | string, init?: { headers?: Record<string, string> }) => {
      if (String(input).endsWith('/robots.txt')) return new Response('', { status: 404 });

      seen.push(init?.headers ?? {});

      return new Response('<p>Fees 3 %.</p>'.repeat(30), { headers: { 'content-type': 'text/html' } });
    });

    await readPage('https://lang.example.com/p');

    expect(seen[0]).toMatchObject({ 'accept-language': 'en;q=0.9, fr;q=0.8' });
  });
});

describe('French and English pages give the same facts', () => {
  const pages: Array<{ name: string; fr: string; en: string }> = [
    {
      name: 'pricing page',
      en: 'Card payments: 2.9% + 100 XOF per transaction.\nMobile money (MTN Mobile Money, Orange Money): 1.5%.\nBank transfer: free.\nAvailable in Ivory Coast and Senegal.',
      fr: "Paiements par carte : 2,9 % + 100 F CFA par transaction.\nMobile money (MTN MoMo, Orange Money) : 1,5 %.\nVirement bancaire : gratuit.\nDisponible en Côte d'Ivoire et au Sénégal.",
    },
    {
      name: 'coverage page',
      en: 'We cover Cameroon, Togo, DR Congo and Cape Verde through USSD and QR code.\nMinimum payment: 500 XAF.\nSettlement in Ivory Coast: CFA 1,000,000 per day.',
      fr: "Nous couvrons le Cameroun, le Togo, la RDC et le Cap-Vert via USSD et code QR.\nPaiement minimum : 500 F CFA.\nRèglement en Côte d'Ivoire : 1 000 000 francs CFA par jour.",
    },
    {
      name: 'account-opening page',
      en: 'Open an account in 24 hours.\nCompany accounts need a deposit of CFA 25,000; individuals pay 5,000 FCFA.\nCountries: Benin, Burkina Faso, Mali and Niger.\nPay by direct debit or cash payment.',
      fr: 'Ouvrez un compte en 24 heures.\nLes comptes entreprise exigent un dépôt de 25 000 francs CFA ; les particuliers paient 5 000 FCFA.\nPays : Bénin, Burkina Faso, Mali et Niger.\nPayez par prélèvement automatique ou paiement en espèces.',
    },
    {
      name: 'fees table',
      en: 'Bank card | 2.9 % | min 100 XOF\nMobile money | 1.5 % | max 5,000 XOF\nBank transfer | 0.8 % | 250 XOF\nQR code | 1 % | Ghana, Kenya, Egypt',
      fr: 'Carte bancaire | 2,9 % | min 100 F CFA\nMobile money | 1,5 % | max 5 000 F CFA\nVirement bancaire | 0,8 % | 250 F CFA\nCode QR | 1 % | Ghana, Kenya, Égypte',
    },
  ];

  for (const { name, fr, en } of pages) {
    it(`extracts identical facts from the ${name}`, () => {
      const french = extract(fr);

      expect(french.length).toBeGreaterThan(4);
      expect(extract(en)).toEqual(french);
    });
  }
});
