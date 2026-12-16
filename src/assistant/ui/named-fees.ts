import { quoteFee } from '../../lib/fee-quote';
import type { Money } from '../../lib/fee-quote-types';
import type { HeroProvider } from '../../lib/hero-types';
import { methodKey, parseMethodKey } from '../../lib/offer-match';
import type { MethodChoice } from '../../lib/offer-types';
import type { Placement } from '../types';
import type { RenderContext } from './chat-types';
import { feesHtml } from './render-fees';

/** What a price question is about. */
export interface PriceAsked {
  readonly country: string;
  readonly methods: readonly MethodChoice[];
  readonly money: Money;
}

/**
 * The fee cards of the answer, for the services named. Empty when none of them publishes a fee
 * for what is asked.
 */
export function namedFeesHtml(context: RenderContext, services: readonly HeroProvider[], asked: PriceAsked): string {
  const { country, methods, money } = asked;
  const placements = services.flatMap((provider): Placement[] => {
    const service = context.payload.services.find((entry) => entry.slug === provider.slug);
    if (service === undefined) return [];

    const taken = (method: MethodChoice): boolean => methodsIn(provider, country).some((own) => methodKey(own) === methodKey(method));

    return [
      {
        service,
        met: 0,
        total: 0,
        answers: [],
        missing: methods.filter((method) => !taken(method)),
        quotes: methods.map((method) => ({ method, quote: quoteFee(service.fees, country, method, money) })),
      },
    ];
  });

  return feesHtml(context, { country, methods, amount: money, wanted: [] }, placements);
}

/** The methods a service collects with in a country. A brand already says its kind. */
export function methodsIn(provider: HeroProvider, country: string): MethodChoice[] {
  const methods = provider.offers.flatMap((offer) => {
    const [code, key] = offer.split(':');
    const method = code === country && key !== undefined ? parseMethodKey(key) : null;

    return method === null ? [] : [method];
  });

  return methods.filter((method) => method.brand !== undefined || !methods.some((other) => other.kind === method.kind && other.brand !== undefined));
}
