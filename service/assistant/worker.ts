import { isHuman } from '../challenge';
import { read } from './read';
import { receive } from './receive';
import { Store } from './store';
import type { AssistantEnvironment } from './types';

/** Entry of the assistant service: reads messages with a model, and erases its counts once a day. */
export default {
  async fetch(request: Request, env: AssistantEnvironment): Promise<Response> {
    try {
      return await receive(request, env, { now: () => new Date(), isHuman, read: (text) => read(env.AI, text) });
    } catch (error) {
      console.error('Request not answered', error instanceof Error ? error.name : 'unknown');

      return new Response(null, { status: 500, headers: { 'Cache-Control': 'no-store' } });
    }
  },

  async scheduled(_event: unknown, env: AssistantEnvironment): Promise<void> {
    await new Store(env.DB).erase(new Date());
  },
};
