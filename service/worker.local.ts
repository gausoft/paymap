import { isHuman } from './challenge';
import { receive } from './receive';
import { readDirectory } from './review/directory';
import { review } from './review/review';
import type { ReviewEnvironment } from './types';

/** Local only, never deployed: the review space opens without Access, and issues are invented. */
export default {
  async fetch(request: Request, env: ReviewEnvironment): Promise<Response> {
    const url = new URL(request.url);
    if (url.hostname === 'review.localhost') {
      const site = `http://localhost:${url.port}`;

      const answer = await review(request, env.DB, {
        now: () => new Date(),
        admits: async () => true,
        directory: () => readDirectory((path) => env.ASSETS.fetch(new Request(`${site}${path}`))),
        openIssue: async (issue) => {
          console.log(issue.title, issue.body);

          return issue.title.includes('GitHub down') ? null : 999;
        },
        asset: (incoming) => env.ASSETS.fetch(incoming),
        siteUrl: site,
        repoUrl: `https://github.com/${env.GITHUB_REPO}`,
      });
      const local = new Response(answer.body, answer);
      const policy = local.headers.get('Content-Security-Policy');
      if (policy !== null) local.headers.set('Content-Security-Policy', policy.replace('https://paymap.africa', site));

      return local;
    }
    if (url.pathname.startsWith('/api/')) return receive(request, env, { now: () => new Date(), isHuman });

    return env.ASSETS.fetch(request);
  },
};
