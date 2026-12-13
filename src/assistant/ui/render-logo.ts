import type { HeroProvider } from '../../lib/hero-types';
import type { Placement } from '../types';
import type { RenderContext } from './chat-types';
import { escapeHtml } from './format';

/** The published sheet of a placed service, for its logo and its link. */
export function provider(context: RenderContext, placement: Placement): HeroProvider | undefined {
  return context.payload.display.providers.find((entry) => entry.slug === placement.service.slug);
}

/** The logo of a sheet, or its initial when it has none. */
export function logoHtml(sheet: HeroProvider | undefined): string {
  if (sheet?.mark !== undefined) return `<img src="${escapeHtml(sheet.mark)}" alt="">`;

  return `<span class="ini">${escapeHtml(sheet?.initial ?? '?')}</span>`;
}
