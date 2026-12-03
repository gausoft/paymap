import { describe, expect, it } from 'vitest';

import { listedUnder, shortAddress, siteName } from '../src/contribute/listed';
import { reportPath } from '../src/contribute/links';
import type { Answers } from '../src/contribute/types';
import { firstOpenStep, stepErrors } from '../src/contribute/validate';
import { webAddress } from '../src/contribute/web-address';

const TODAY = '2026-12-03';

const REPORT: Answers = { service: ['some-provider'], topic: ['fees'], value: ['2 %'], source: ['https://example.com/pricing'], seen_on: ['2026-12-01'], linked: ['no'], licence: ['yes'] };

const SUGGEST: Answers = { name: ['Some Provider'], website: ['example.com'], family: ['unknown'], links: ['https://example.com/a\nexample.com/b'], linked: ['yes'], licence: ['yes'] };

const codes = (kind: 'report' | 'suggest', step: 1 | 2 | 3 | 4, answers: Answers): string[] => stepErrors(kind, step, answers, TODAY).map(({ code }) => code);

describe('stepErrors', () => {
  it('accepts a complete form', () => {
    expect(firstOpenStep('report', REPORT, TODAY)).toBeNull();
    expect(firstOpenStep('suggest', SUGGEST, TODAY)).toBeNull();
  });

  it('lists every answer missing from an empty form, in page order', () => {
    expect(codes('report', 1, {})).toEqual(['service', 'topic', 'value']);
    expect(codes('report', 2, {})).toEqual(['source']);
    expect(stepErrors('report', 2, { ...REPORT, source: ['not a link'] }, '2026-12-03')).toEqual([{ field: 'source', code: 'website' }]);
    expect(codes('suggest', 1, {})).toEqual(['name', 'website', 'family']);
    expect(codes('suggest', 2, {})).toEqual(['links']);
    expect(codes('suggest', 3, {})).toEqual(['linked']);
    expect(codes('suggest', 4, {})).toEqual(['licence']);
  });

  it('refuses answers that are not in the lists', () => {
    expect(codes('report', 1, { ...REPORT, topic: ['anything'] })).toEqual(['topic']);
    expect(codes('suggest', 1, { ...SUGGEST, family: ['anything'] })).toEqual(['family']);
  });

  it('refuses a day to come and a day that does not exist', () => {
    for (const day of ['2026-12-04', '2026-02-31', 'yesterday']) expect(codes('report', 2, { ...REPORT, seen_on: [day] })).toEqual(['seen_on']);
  });

  it('checks every official link of a suggestion', () => {
    expect(codes('suggest', 2, { links: ['https://example.com\nnot a link'] })).toEqual(['links']);
    expect(codes('suggest', 2, { links: [Array.from({ length: 11 }, (_, i) => `example.com/${i}`).join('\n')] })).toEqual(['links']);
  });

  it('leaves the email free but not incomplete, and asks for a name to credit', () => {
    expect(codes('report', 3, { linked: ['no'], email: ['someone@example'] })).toEqual(['email']);
    expect(codes('report', 3, { linked: ['no'], credit: ['yes'] })).toEqual(['credit_name']);
  });

  it('refuses an answer longer than its field, once', () => {
    expect(codes('report', 1, { ...REPORT, value: ['x'.repeat(501)] })).toEqual(['too_long']);
    expect(codes('report', 2, { ...REPORT, source: [`https://example.com/${'x'.repeat(500)}`] })).toEqual(['too_long']);
  });
});

describe('webAddress', () => {
  it('completes an address typed without its protocol', () => {
    expect(webAddress('example.com/pricing')).toBe('https://example.com/pricing');
    expect(webAddress('example.com:8080')).toBe('https://example.com:8080/');
  });

  it('refuses what is not a web address', () => {
    for (const text of ['', 'example', 'javascript:alert(1)', 'mailto:a@example.com', 'ftp://example.com', 'https://user:pass@example.com', 'two words.com', 'http://127.0.0.1']) expect(webAddress(text)).toBeNull();
  });
});

describe('listedUnder', () => {
  const listed = [{ name: 'Jèko' }, { name: 'MTN MoMo Open API' }];

  it('finds a name whatever its case, accents and spaces', () => {
    expect(listedUnder('jeko', listed)?.name).toBe('Jèko');
    expect(listedUnder('mtn-momo openapi', listed)?.name).toBe('MTN MoMo Open API');
  });

  it('never matches part of a name, or nothing', () => {
    expect(listedUnder('MTN', listed)).toBeUndefined();
    expect(listedUnder(' ', listed)).toBeUndefined();
  });

  it('shows a site by its name', () => {
    expect(siteName('https://www.example.com/a')).toBe('example.com');
    expect(shortAddress('www.example.com/pricing/')).toBe('example.com/pricing');
  });
});

describe('reportPath', () => {
  it('opens the form about a provider and a subject', () => {
    expect(reportPath('some-provider')).toBe('/contribute/report?provider=some-provider');
    expect(reportPath('some-provider', 'fees')).toBe('/contribute/report?provider=some-provider&topic=fees');
  });
});
