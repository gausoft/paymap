import { isHuman } from '../challenge';
import { read } from './read';
import { receive } from './receive';
import type { AssistantEnvironment } from './types';

interface LocalEnvironment extends AssistantEnvironment {
  readonly ASSETS: { fetch(request: Request): Promise<Response> };
}

/** Local only, never deployed: the built site and the assistant service on one address. */
export default {
  async fetch(request: Request, env: LocalEnvironment): Promise<Response> {
    if (new URL(request.url).pathname.startsWith('/api/')) return receive(request, env, { now: () => new Date(), isHuman, read: (text) => read(env.AI, text) });

    return env.ASSETS.fetch(request);
  },
};
