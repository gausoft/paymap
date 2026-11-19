import type { HeroMethod } from './hero-types';
import { methodIconSvg } from './method-icons';
import { initial } from './site-format';

const HTML_ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/**
 * What sits in the round badge of a payment method, as markup shared by the build and the
 * browser: the published logo (a logo with its name sits inset), the pictogram of its kind
 * for a kind without brand ("Mobile money"), the brand's initial otherwise.
 */
export function methodBadgeHtml(method: HeroMethod, size: number): string {
  if (method.logo !== undefined) {
    const inset = method.logo.wide ? ' class="is-wide"' : '';

    return `<img src="${escapeHtml(method.logo.src)}" alt=""${inset} width="${size}" height="${size}" decoding="async" />`;
  }

  if (method.key === method.kind) {
    return methodIconSvg(method.kind, Math.round(size * 0.6));
  }

  return escapeHtml(initial(method.name));
}

/** The badges of the pill, one per chosen method, overlapping from left to right. */
export function pillIconsHtml(methods: readonly HeroMethod[], size: number): string {
  return methods.map((method) => `<span class="hero-pill-icon">${methodBadgeHtml(method, size)}</span>`).join('');
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char] ?? char);
}
