import type { APIRoute } from 'astro';
import { openData } from '../../lib/open-data';
import { currentSite } from '../../lib/site-data';

/** Every verified record, with its sources, for reuse by people, tools and assistants. */
export const GET: APIRoute = ({ site }) => {
  const body = JSON.stringify(openData(site!, currentSite().published), null, 2);

  return new Response(body, { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
