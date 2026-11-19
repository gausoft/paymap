import type { Provider } from '../schema/provider';
import { TRANSPARENCY_POINTS } from './transparency-types';
import type { PointLevel, Transparency, TransparencyPoint } from './transparency-types';

type Integration = Provider['integration'];

const SANDBOX_LEVELS: Record<string, PointLevel> = { self_serve: 'yes', after_kyc: 'partial', none: 'no' };

const WEBHOOK_LEVELS: Record<string, PointLevel> = {
  hmac: 'yes',
  asymmetric: 'yes',
  shared_secret: 'partial',
  ip_allowlist: 'partial',
  none: 'no',
};

const POINT_VALUES: Record<PointLevel, number> = { yes: 1, partial: 0.5, no: 0 };

/** The transparency index of a provider, read from its sourced integration facts only. */
export function transparency(provider: Provider): Transparency {
  const points = pointLevels(provider.integration);
  const score = TRANSPARENCY_POINTS.reduce((sum, point) => sum + POINT_VALUES[points[point]], 0);

  return { points, score };
}

function pointLevels(integration: Integration): Record<TransparencyPoint, PointLevel> {
  return {
    docs: yesNo(integration.public_docs?.value),
    sandbox: SANDBOX_LEVELS[integration.sandbox?.value ?? 'none'] ?? 'no',
    webhooks: WEBHOOK_LEVELS[integration.webhook_signature?.value ?? 'none'] ?? 'no',
    sdks: yesNo((integration.official_sdks?.value.length ?? 0) > 0),
    pricing: yesNo(integration.public_pricing?.value),
    status: yesNo(typeof integration.status_page?.value === 'string'),
  };
}

function yesNo(value: boolean | undefined): PointLevel {
  return value === true ? 'yes' : 'no';
}
