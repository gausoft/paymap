import { z } from 'zod';

import type { Directory } from './types';

const payload = z.object({ index: z.object({ entities: z.array(z.object({ id: z.string(), kind: z.string(), label: z.string() })) }) });

/** Names of the published providers, from the search data of the site. Empty when the site does not answer: slugs are shown instead. */
export async function readDirectory(load: (path: string) => Promise<Response>): Promise<Directory> {
  try {
    const { index } = payload.parse(await (await load('/search/fr.json')).json());

    return new Map(index.entities.filter(({ kind }) => kind === 'provider').map(({ id, label }) => [id.replace('provider:', ''), label]));
  } catch {
    return new Map();
  }
}
