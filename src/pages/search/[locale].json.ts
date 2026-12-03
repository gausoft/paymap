import type { APIRoute, GetStaticPaths } from 'astro';

import { LOCALES, type Locale } from '../../i18n/locales';
import { currentSite } from '../../lib/site-data';
import { buildSearchPayload } from '../../search/build-payload';

export const getStaticPaths = (() => LOCALES.map((locale) => ({ params: { locale }, props: { locale } }))) satisfies GetStaticPaths;

/** Search data of one language, loaded by the search window when it first opens. */
export const GET: APIRoute<{ locale: Locale }> = ({ props }) => Response.json(buildSearchPayload(currentSite(), props.locale));
