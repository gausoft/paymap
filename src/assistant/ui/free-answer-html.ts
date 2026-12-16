import type { HeroProvider } from '../../lib/hero-types';
import { methodKey } from '../../lib/offer-match';
import type { MethodChoice } from '../../lib/offer-types';
import { compact } from '../../search/parse-query';
import type { RenderContext } from './chat-types';
import { escapeHtml, listLabel } from './format';
import { inCountry } from './in-country';

export function paragraph(text: string): string {
  return `<p>${escapeHtml(text)}</p>`;
}

export function link(href: string, label: string): string {
  return `<a href="${escapeHtml(href)}">${escapeHtml(label)}</a>`;
}

export function sheetLink(context: RenderContext, service: HeroProvider): string {
  return `<p>${link(service.href, context.t.answer.openSheet(service.name))}</p>`;
}

export function countriesOf(provider: HeroProvider): string[] {
  return [...new Set(provider.offers.map((offer) => offer.split(':')[0] ?? ''))].filter((code) => code !== '');
}

export function countryName(context: RenderContext, code: string): string {
  return context.payload.display.countries.find((entry) => entry.code === code)?.name ?? code;
}

/** "au Togo" from `TG`. */
export function whereLabel(context: RenderContext, code: string): string {
  return inCountry(context.locale, code, countryName(context, code));
}

export function methodLabel(context: RenderContext, method: MethodChoice): string {
  return context.payload.display.methods.find((entry) => entry.key === methodKey(method))?.name ?? method.brand ?? method.kind;
}

export function methodList(context: RenderContext, methods: readonly MethodChoice[]): string {
  return listLabel(context.payload.numbers, [...new Set(methods.map((method) => methodLabel(context, method)))]);
}

/** A bare kind ("mobile money") is taken by any brand of that kind. */
export function includesMethod(methods: readonly MethodChoice[], asked: MethodChoice): boolean {
  return methods.some((method) => method.kind === asked.kind && (asked.brand === undefined || method.brand === asked.brand));
}

/** "Wave" asked about Wave is the service itself, not a way to pay it takes. */
export function otherThan(methods: readonly MethodChoice[], services: readonly HeroProvider[]): MethodChoice[] {
  return methods.filter((method) => method.brand === undefined || !services.some((service) => compact(service.name) === compact(method.brand ?? '')));
}
