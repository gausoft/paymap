import { assistantStrings } from '../../i18n/assistant';
import type { Locale } from '../../i18n/locales';
import { writtenIn } from '../language';
import type { AssistantPayload } from '../payload-types';
import type { RenderContext } from './chat-types';

/** Past this wait, the answer goes out in the current language. */
const LOAD_LIMIT = 4000;

/**
 * Makes the assistant answer in the language the visitor writes in, whatever the page is in. The
 * context every piece draws with is rewritten in place; the buttons of the page keep their language.
 */
export class ChatLanguage {
  private readonly page: RenderContext;
  private readonly loaded = new Map<Locale, RenderContext>();

  constructor(private readonly context: RenderContext) {
    this.page = { ...context };
    this.loaded.set(context.locale, this.page);
  }

  async follow(message: string): Promise<void> {
    const locale = writtenIn(message);

    if (locale === null || locale === this.context.locale) return;

    const context = this.loaded.get(locale) ?? (await load(locale));
    // The sheets of that language could not be fetched: go on in the current one.
    if (context === null) return;

    this.loaded.set(locale, context);
    Object.assign(this.context, context);
  }

  /** A new conversation starts in the language of the page. */
  reset(): void {
    Object.assign(this.context, this.page);
  }
}

/** The texts and sheets of a language, read from its panel page. */
async function load(locale: Locale): Promise<RenderContext | null> {
  try {
    const response = await fetch(`/${locale}/assistant-panel`, { signal: AbortSignal.timeout(LOAD_LIMIT) });
    if (!response.ok) return null;

    const data = new DOMParser().parseFromString(await response.text(), 'text/html').querySelector('[data-assistant-data]');

    return data === null ? null : { t: assistantStrings(locale), payload: JSON.parse(data.textContent) as AssistantPayload, locale };
  } catch {
    return null;
  }
}
