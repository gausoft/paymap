import type { Provider } from '../schema/provider';
import type { Money } from '../schema/amount-types';
import type { ReferenceContext } from './dataset-types';
import { requireBrand, requireCountry, requireCurrency, requireProvider, requireRegulator } from './require-known';

/** Every identifier a provider record mentions exists in the reference data. */
export function checkReferences(provider: Provider, ctx: ReferenceContext): void {
  checkIdentityReferences(provider, ctx);
  checkCoverageReferences(provider, ctx);
  checkLicenceReferences(provider, ctx);
  checkAbsenceReferences(provider, ctx);
  checkFeeReferences(provider, ctx);
  checkSettlementReferences(provider, ctx);
  checkOperationsReferences(provider, ctx);
  checkIncidentReferences(provider, ctx);
}

function checkIdentityReferences(provider: Provider, ctx: ReferenceContext): void {
  requireCountry(ctx, provider.headquarters?.value, 'headquarters.value');
  requireProvider(ctx, provider.parent?.value, 'parent.value');

  if (provider.parent?.value === provider.slug) {
    ctx.report('parent.value', 'A provider cannot be its own parent');
  }
}

function checkCoverageReferences(provider: Provider, ctx: ReferenceContext): void {
  provider.coverage.forEach((entry, i) => {
    requireCountry(ctx, entry.country, `coverage.${i}.country`);

    entry.methods.forEach((method, j) => requireBrand(ctx, method.brand, `coverage.${i}.methods.${j}.brand`));
    entry.currencies.forEach((code, j) => requireCurrency(ctx, code, `coverage.${i}.currencies.${j}`));
  });
}

function checkLicenceReferences(provider: Provider, ctx: ReferenceContext): void {
  provider.licences.forEach((licence, i) => {
    requireCountry(ctx, licence.country, `licences.${i}.country`);
    requireRegulator(ctx, licence.regulator, `licences.${i}.regulator`);
  });
}

function checkAbsenceReferences(provider: Provider, ctx: ReferenceContext): void {
  provider.not_found_in.forEach((absence, i) => {
    requireCountry(ctx, absence.country, `not_found_in.${i}.country`);
    requireRegulator(ctx, absence.regulator, `not_found_in.${i}.regulator`);
  });
}

function checkFeeReferences(provider: Provider, ctx: ReferenceContext): void {
  provider.fees.forEach((fee, i) => {
    requireCountry(ctx, fee.country, `fees.${i}.country`);
    requireBrand(ctx, fee.method.brand, `fees.${i}.method.brand`);

    const amounts: Array<[string, Money | undefined]> = [
      ['fixed', fee.fixed],
      ['cap', fee.cap],
      ['minimum', fee.minimum],
      ['band.from', fee.band?.from],
      ['band.to', fee.band?.to],
    ];

    for (const [field, money] of amounts) {
      requireCurrency(ctx, money?.currency, `fees.${i}.${field}.currency`);
    }
  });
}

function checkSettlementReferences(provider: Provider, ctx: ReferenceContext): void {
  provider.settlements.forEach((delay, i) => requireCountry(ctx, delay.country, `settlements.${i}.country`));
}

function checkOperationsReferences(provider: Provider, ctx: ReferenceContext): void {
  provider.operations.transaction_limits?.value.forEach((limit, i) => {
    const path = `operations.transaction_limits.value.${i}`;

    requireCountry(ctx, limit.country, `${path}.country`);
    requireCurrency(ctx, limit.minimum?.currency, `${path}.minimum.currency`);
    requireCurrency(ctx, limit.maximum?.currency, `${path}.maximum.currency`);
  });
}

function checkIncidentReferences(provider: Provider, ctx: ReferenceContext): void {
  provider.incidents.forEach((incident, i) => {
    incident.countries.forEach((code, j) => requireCountry(ctx, code, `incidents.${i}.countries.${j}`));
  });
}
