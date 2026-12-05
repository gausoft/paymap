import type { APIRoute } from 'astro';
import { coverageCsv } from '../../lib/open-data';
import { currentSite } from '../../lib/site-data';

/** Where each verified provider works, one line per sourced entry, for spreadsheets. */
export const GET: APIRoute = ({ site }) => {
  const body = coverageCsv(site!, currentSite().published);

  return new Response(body, { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
};
