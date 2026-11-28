import { join } from 'node:path';
import type { APIRoute, InferGetStaticPropsType } from 'astro';
import { renderShareCard } from '../../lib/share-card-image';
import { shareCardPages } from '../../lib/share-cards';
import { currentSite, dataRoot } from '../../lib/site-data';

/** Link preview images, drawn at build time from the same texts as the pages. */
export const getStaticPaths = () => shareCardPages(currentSite()).map(({ path, card }) => ({ params: { path }, props: { card } }));

type Props = InferGetStaticPropsType<typeof getStaticPaths>;

export const GET: APIRoute<Props> = async ({ props }) => {
  const png = await renderShareCard(props.card, join(dataRoot(), 'public'));

  return new Response(png, { headers: { 'Content-Type': 'image/png' } });
};
