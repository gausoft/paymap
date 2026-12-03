import { isHuman } from './challenge';
import { receive } from './receive';
import { admits } from './review/access';
import { readDirectory } from './review/directory';
import { openIssue } from './review/github';
import { review } from './review/review';
import { Store } from './store';
import type { Environment, ReviewEnvironment } from './types';

const SITE_URL = 'https://paymap.africa';

/** Entry of the private service: receives contributions, shows them to the maintainer, and erases old personal data once a day. */
export default {
  async fetch(request: Request, env: ReviewEnvironment): Promise<Response> {
    try {
      if (new URL(request.url).hostname === env.REVIEW_HOST) {
        return await review(request, env.DB, {
          now: () => new Date(),
          admits: (incoming) => admits(incoming, env, new Date()),
          directory: () => readDirectory((path) => fetch(`${SITE_URL}${path}`, { signal: AbortSignal.timeout(5000) })),
          openIssue: (issue, marker) => openIssue(issue, marker, env.GITHUB_REPO, env.GITHUB_TOKEN),
          asset: (incoming) => env.ASSETS.fetch(incoming),
          siteUrl: SITE_URL,
          repoUrl: `https://github.com/${env.GITHUB_REPO}`,
        });
      }

      return await receive(request, env, { now: () => new Date(), isHuman });
    } catch (error) {
      // The name only: a message could quote an answer.
      console.error('Request not answered', error instanceof Error ? error.name : 'unknown');

      return new Response(null, { status: 500, headers: { 'Cache-Control': 'no-store' } });
    }
  },

  async scheduled(_event: unknown, env: Environment): Promise<void> {
    await new Store(env.DB).erase(new Date());
  },
};
