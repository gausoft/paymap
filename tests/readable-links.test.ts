import { describe, expect, it } from 'vitest';

import { checkDataset } from '../src/lib/check-dataset';
import { technicalLinkReason } from '../src/lib/technical-link';
import { dataset, messages, paths, provider } from './fixtures/build';
import { SOURCE } from './fixtures/records';

describe('technicalLinkReason', () => {
  it.each([
    ['a markdown file', 'https://docs.example.com/guide.md'],
    ['a markdown file with the long extension', 'https://docs.example.com/guide.markdown'],
    ['a text file', 'https://example.com/llms.txt'],
    ['a JSON file', 'https://example.com/spec.json'],
    ['an XML file', 'https://example.com/feed.xml'],
    ['a YAML file', 'https://example.com/spec.yaml'],
    ['a short YAML file', 'https://example.com/spec.yml'],
    ['a CSV file', 'https://example.com/rates.csv'],
    ['an extension followed by a query', 'https://example.com/spec.json?download=1'],
    ['an extension followed by a fragment', 'https://example.com/guide.md#intro'],
    ['an upper-case extension', 'https://example.com/GUIDE.MD'],
    ['an llms path', 'https://example.com/llms/index'],
    ['an openapi path', 'https://example.com/docs/openapi/v1'],
    ['a swagger path', 'https://example.com/swagger-ui/'],
    ['an api. host', 'https://api.example.com/utils/countries'],
  ])('refuses %s', (_label, url) => {
    expect(technicalLinkReason(url)).not.toBeNull();
  });

  it.each([
    ['a page whose path holds "/api/" and ends in .html', 'https://docs.djamo.com/api/webhooks.html'],
    ['a docs page with "/api/" in the middle', 'https://developer.yoco.com/docs/api/online-payments'],
    ['a PDF', 'https://example.com/register.pdf'],
    ['a plain page', 'https://example.com/pricing'],
    ['a host that merely contains "api"', 'https://rapid.example.com/docs'],
    ['an extension only in the query', 'https://example.com/page?file=spec.json'],
    ['an extension only in the fragment', 'https://example.com/page#spec.md'],
    ['something that is not a link', 'not a link'],
  ])('accepts %s', (_label, url) => {
    expect(technicalLinkReason(url)).toBeNull();
  });
});

describe('readable links in a record', () => {
  const issuesFor = (overrides: Record<string, unknown>): ReturnType<typeof checkDataset> =>
    checkDataset(dataset(provider(overrides)));

  it('names the source and its link when a source is a machine file', () => {
    const sources = { listing: { ...SOURCE, url: 'https://api.example.com/utils/countries' } };
    const issues = issuesFor({ sources });

    expect(paths(issues)).toContain('sources.listing.url');
    expect(messages(issues).join('\n')).toContain('Source "listing" https://api.example.com/utils/countries');
    expect(messages(issues).join('\n')).toContain('readable page required, not a machine file');
  });

  it('refuses a machine file as documentation link', () => {
    const issues = issuesFor({ integration: { docs_url: 'https://example.com/llms.txt' } });

    expect(paths(issues)).toContain('integration.docs_url');
  });

  it('refuses a machine file as archived copy', () => {
    const sources = { page: { ...SOURCE, archived_url: 'https://web.archive.org/web/2026/https://example.com/spec.json' } };

    expect(paths(issuesFor({ sources }))).toContain('sources.page.archived_url');
  });

  it('does not flag a link text inside a longer sentence', () => {
    const sources = { page: { ...SOURCE, note: 'Also published at https://example.com/spec.json for tools.' } };

    expect(paths(issuesFor({ sources }))).not.toContain('sources.page.note');
  });

  it('accepts the two real pages that merely contain "/api/"', () => {
    const sources = {
      djamo: { ...SOURCE, url: 'https://docs.djamo.com/api/webhooks.html' },
      yoco: { ...SOURCE, url: 'https://developer.yoco.com/docs/api/online-payments' },
    };
    const found = paths(issuesFor({ sources })).filter((path) => path.endsWith('.url'));

    expect(found).toEqual([]);
  });
});
