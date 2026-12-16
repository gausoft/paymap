import type { APIRoute } from 'astro';
import { DATA_LICENCE_URL, OPEN_DATA_CSV_PATH, OPEN_DATA_JSON_PATH } from '../../lib/open-data';

/** API catalogue (RFC 9727): the open data files, with where they are described and their licence. */
export const GET: APIRoute = ({ site }) => {
  const url = (path: string): string => new URL(path, site).href;
  const documentation = [{ href: url('/llms.txt'), type: 'text/plain' }];
  const licence = [{ href: DATA_LICENCE_URL }];

  const linkset = [
    { anchor: url(OPEN_DATA_JSON_PATH), 'service-doc': documentation, license: licence },
    { anchor: url(OPEN_DATA_CSV_PATH), 'service-doc': documentation, license: licence },
  ];

  return new Response(`${JSON.stringify({ linkset }, null, 2)}\n`, { headers: { 'Content-Type': 'application/linkset+json' } });
};
