import type { APIRoute } from 'astro';
import { DEFAULT_LOCALE } from '../i18n/locales';
import { homeStrings, localePath } from '../i18n/translate';
import { currentSite } from '../lib/site-data';

/**
 * Plain text index for AI assistants (llmstxt.org): what the site is and where each
 * provider sheet lives. Written from the same data as the pages, in English.
 */
export const GET: APIRoute = ({ site }) => {
  const home = homeStrings(DEFAULT_LOCALE);
  const data = currentSite();
  const url = (path: string): string => new URL(localePath(DEFAULT_LOCALE, path), site).href;

  const sheets = data.published.map((provider) => `- [${provider.name}](${url(`/providers/${provider.slug}`)})${provider.summary === undefined ? '' : `: ${provider.summary}`}`);

  const body = [
    '# Paymap',
    '',
    `> ${home.description}`,
    '',
    'Open directory of payment providers in Africa. Each value on a provider sheet links to the public page it was taken from, with the date it was observed. Only reviewed providers are published. Every page also exists in French under /fr.',
    '',
    '## Directory',
    '',
    `- [All providers](${url('/providers')}): the verified providers, with countries covered and payment methods`,
    `- [Glossary](${url('/glossary')}): the words of online payment in Africa, in plain language`,
    '',
    '## Provider sheets',
    '',
    ...sheets,
    '',
  ].join('\n');

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
